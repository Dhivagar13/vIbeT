-- =====================================================
-- vIbeT College Platform
-- FIX SCRIPT: Restore Admin Account & Schema
--
-- Run this in the Supabase SQL Editor on the LIVE database.
-- Idempotent: safe to run multiple times. Does NOT delete data.
--
-- Covers:
--   1. Schema inspection (informational)
--   2. Add missing is_admin column (idempotent)
--   3. Ensure admin auth user exists + admin profile is correct
--   4. Ensure admin email is confirmed
--   5. Recreate is_admin() function (checks role = 'admin')
--   6. Recreate admin_list_users() with email::text fix (42804 bug)
--   7. Recreate faculty_list_attempts() with email::text fix (42804 bug)
--   8. Re-grant execute permissions
--   9. Verification query: show all profiles
--
-- Admin login credentials after running:
--   Email: admin@vibet.com
--   Password: admin123
-- =====================================================

-- =====================================================
-- PART 1 - Schema Inspection (Informational)
-- Shows current state before applying fixes
-- =====================================================

-- Show profiles columns
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns
WHERE table_name = 'profiles'
ORDER BY ordinal_position;

-- Show current admin auth user (if any)
SELECT id, email, email_confirmed_at, created_at
FROM auth.users
WHERE email = 'admin@vibet.com'
ORDER BY created_at DESC;

-- Show current admin profile (if any)
SELECT p.id, p.username, p.full_name, p.role, p.is_admin, p.is_faculty,
       u.email, u.email_confirmed_at
FROM public.profiles p
LEFT JOIN auth.users u ON u.id = p.id
WHERE p.role = 'admin' OR u.email = 'admin@vibet.com';

-- =====================================================
-- PART 2 - Ensure pgcrypto extension
-- Required for crypt() password hashing used in this script
-- =====================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- =====================================================
-- PART 3 - Add missing columns (idempotent)
-- Adds is_admin and is_faculty if they don't exist
-- =====================================================

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'is_admin'
  ) THEN
    ALTER TABLE public.profiles ADD COLUMN is_admin BOOLEAN NOT NULL DEFAULT FALSE;
    RAISE NOTICE 'Added is_admin column to profiles table';
  ELSE
    RAISE NOTICE 'is_admin column already exists on profiles table';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'is_faculty'
  ) THEN
    ALTER TABLE public.profiles ADD COLUMN is_faculty BOOLEAN NOT NULL DEFAULT FALSE;
    RAISE NOTICE 'Added is_faculty column to profiles table';
  ELSE
    RAISE NOTICE 'is_faculty column already exists on profiles table';
  END IF;
END $$;

-- =====================================================
-- PART 4 - Ensure Admin Auth User + Profile
--
-- This block:
--   1. Looks up the admin by email in auth.users
--   2. If not found, creates the auth user with a known UUID
--      and confirmed email, password = 'admin123'
--   3. Upserts the admin profile with role='admin' and is_admin=TRUE
--   4. Ensures the admin email is confirmed
--
-- Handles the case where the admin UUID is NOT
-- 00000000-0000-0000-0000-000000000001 (e.g. signed up via
-- the mobile app and got a different UUID).
-- =====================================================

DO $$
DECLARE
    admin_uuid UUID;
    admin_email TEXT := 'admin@vibet.com';
    admin_password_hash TEXT;
BEGIN
    -- Step 1: Look up existing admin auth user by email
    SELECT id INTO admin_uuid
    FROM auth.users
    WHERE email = admin_email
    LIMIT 1;

    -- Step 2: If not found, create the admin auth user
    IF admin_uuid IS NULL THEN
        admin_uuid := '00000000-0000-0000-0000-000000000001';
        admin_password_hash := crypt('admin123', gen_salt('bf'));

        INSERT INTO auth.users (
            id,
            email,
            encrypted_password,
            email_confirmed_at,
            aud,
            role,
            raw_user_meta_data,
            created_at,
            updated_at,
            instance_id
        )
        VALUES (
            admin_uuid,
            admin_email,
            admin_password_hash,
            now(),
            'authenticated',
            'authenticated',
            '{"role":"admin"}',
            now(),
            now(),
            '00000000-0000-0000-0000-000000000000'
        )
        ON CONFLICT (id) DO NOTHING;

        RAISE NOTICE 'Created admin auth user with UUID: %', admin_uuid;
    ELSE
        RAISE NOTICE 'Found existing admin auth user with UUID: %', admin_uuid;
    END IF;

    -- Step 3: Upsert admin profile (idempotent)
    -- ON CONFLICT DO UPDATE ensures the profile is always correct,
    -- even if it already exists with a wrong role, username, or name.
    -- The protect_profile_role trigger allows this because auth.uid()
    -- is NULL when running as a database admin (not an HTTP authenticated user).
    INSERT INTO public.profiles (
        id,
        username,
        full_name,
        role,
        is_admin,
        is_faculty,
        skills,
        created_at,
        updated_at
    )
    VALUES (
        admin_uuid,
        'admin',
        'Admin User',
        'admin',
        TRUE,
        FALSE,
        '[]'::jsonb,
        now(),
        now()
    )
    ON CONFLICT (id) DO UPDATE SET
        role     = 'admin',
        is_admin = TRUE,
        username = 'admin',
        full_name = 'Admin User';

    RAISE NOTICE 'Admin profile upserted for UUID: %', admin_uuid;

    -- Step 4: Ensure admin email is confirmed
    UPDATE auth.users
    SET email_confirmed_at = COALESCE(email_confirmed_at, now())
    WHERE id = admin_uuid
      AND email_confirmed_at IS NULL;

    RAISE NOTICE 'Admin email confirmation ensured for UUID: %', admin_uuid;
END $$;

-- =====================================================
-- PART 5 - Ensure is_admin() function
-- Checks the role column on profiles table
-- =====================================================

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'admin'
);
$$;

-- =====================================================
-- PART 6 - Ensure admin_list_users() function
-- FIX: casts auth.users.email to ::text to match RETURNS TABLE
--      (fixes SQLSTATE 42804 type mismatch on hosted GoTrue)
-- =====================================================

CREATE OR REPLACE FUNCTION public.admin_list_users()
RETURNS TABLE (
    id UUID,
    email TEXT,
    email_confirmed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ,
    last_sign_in_at TIMESTAMPTZ,
    username TEXT,
    full_name TEXT,
    role TEXT,
    avatar_url TEXT,
    department_id TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    IF NOT public.is_admin() THEN
        RAISE EXCEPTION 'Only admins can list users'
            USING ERRCODE = 'P0001';
    END IF;

    RETURN QUERY
    SELECT
        u.id,
        u.email::text,
        u.email_confirmed_at,
        u.created_at,
        u.last_sign_in_at,
        p.username,
        p.full_name,
        p.role,
        p.avatar_url,
        p.department_id
    FROM auth.users u
    LEFT JOIN public.profiles p ON p.id = u.id
    ORDER BY u.created_at DESC;
END;
$$;

-- =====================================================
-- PART 7 - Ensure faculty_list_attempts() function
-- Same email::text fix as admin_list_users
-- =====================================================

CREATE OR REPLACE FUNCTION public.faculty_list_attempts(
    p_quiz_id UUID DEFAULT NULL
)
RETURNS TABLE (
    id UUID,
    quiz_id UUID,
    quiz_title TEXT,
    user_id UUID,
    user_name TEXT,
    user_email TEXT,
    score NUMERIC,
    created_at TIMESTAMPTZ
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    IF NOT public.is_faculty() AND NOT public.is_admin() THEN
        RAISE EXCEPTION 'Only faculty can list quiz attempts'
            USING ERRCODE = 'P0001';
    END IF;

    RETURN QUERY
    SELECT
        qa.id,
        qa.quiz_id,
        q.title AS quiz_title,
        qa.user_id,
        COALESCE(p.full_name, p.username, 'Unknown') AS user_name,
        u.email::text AS user_email,
        qa.score,
        qa.created_at
    FROM public.quiz_attempts qa
    JOIN public.quizzes q ON q.id = qa.quiz_id
    LEFT JOIN public.profiles p ON p.id = qa.user_id
    LEFT JOIN auth.users u ON u.id = qa.user_id
    WHERE (public.is_admin() OR q.user_id = auth.uid())
      AND (p_quiz_id IS NULL OR qa.quiz_id = p_quiz_id)
    ORDER BY qa.created_at DESC;
END;
$$;

-- =====================================================
-- PART 8 - Re-grant execute permissions
-- Ensures authenticated users can call these RPCs
-- =====================================================

GRANT EXECUTE ON FUNCTION public.admin_list_users() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.faculty_list_attempts(UUID) TO authenticated, service_role;

-- =====================================================
-- PART 9 - Verification: Show all profiles
-- Run this after the fixes to confirm the admin exists
-- =====================================================

SELECT
    p.id,
    p.username,
    p.full_name,
    p.role,
    p.is_admin,
    p.is_faculty,
    u.email,
    u.email_confirmed_at IS NOT NULL AS email_confirmed
FROM public.profiles p
LEFT JOIN auth.users u ON u.id = p.id
ORDER BY p.role DESC, p.created_at DESC;
