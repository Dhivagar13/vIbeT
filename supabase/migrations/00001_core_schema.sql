-- =====================================================
-- vIbeT College Platform
-- PART 1 - Core Schema
-- Run FIRST on a fresh Supabase project.
-- Idempotent: safe to re-run (no destructive table drops).
-- =====================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- =====================================================
-- DEPARTMENTS
-- =====================================================

CREATE TABLE IF NOT EXISTS public.departments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    code TEXT UNIQUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- =====================================================
-- PROFILES
-- NOTE: department_id is TEXT (stores the department CODE like 'CSE')
-- because the mobile app writes the code directly (see app/profile/edit.tsx).
-- =====================================================

CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    username TEXT UNIQUE,
    full_name TEXT,
    role TEXT NOT NULL DEFAULT 'student'
        CHECK (role IN ('student','faculty','admin')),
    is_admin BOOLEAN NOT NULL DEFAULT FALSE,
    is_faculty BOOLEAN NOT NULL DEFAULT FALSE,
    department_id TEXT,
    avatar_url TEXT,
    year INTEGER
        CHECK (year BETWEEN 1 AND 8),
    semester INTEGER
        CHECK (semester BETWEEN 1 AND 8),
    batch TEXT,
    contact TEXT,
    bio TEXT,
    skills JSONB NOT NULL DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- =====================================================
-- SUBJECTS
-- =====================================================

CREATE TABLE IF NOT EXISTS public.subjects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    department_id UUID
        REFERENCES public.departments(id)
        ON DELETE CASCADE,
    name TEXT NOT NULL,
    code TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- =====================================================
-- HELPER FUNCTIONS
-- SECURITY DEFINER + fixed search_path.
-- NOTE: these read auth.uid(), which reflects the CALLER
-- even when the function body executes as the definer.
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

CREATE OR REPLACE FUNCTION public.is_faculty()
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
      AND role IN ('faculty','admin')
);
$$;

-- =====================================================
-- SIGNUP TRIGGER
-- Creates a profile row when a new auth.users row is inserted.
-- Role from meta is honored ONLY for 'student'/'faculty'
-- (never 'admin' - prevents self-escalation via signup meta).
-- =====================================================

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    INSERT INTO public.profiles (
        id,
        username,
        full_name,
        role,
        department_id
    )
    VALUES (
        NEW.id,
        COALESCE(
            NULLIF(NEW.raw_user_meta_data->>'username', ''),
            NULLIF(split_part(COALESCE(NEW.email, ''), '@', 1), '')
        ),
        COALESCE(
            NULLIF(NEW.raw_user_meta_data->>'full_name', ''),
            NULLIF(split_part(COALESCE(NEW.email, ''), '@', 1), '')
        ),
        CASE
            WHEN NEW.raw_user_meta_data->>'role' IN ('student','faculty')
            THEN NEW.raw_user_meta_data->>'role'
            ELSE 'student'
        END,
        NULLIF(NEW.raw_user_meta_data->>'department_id', '')
    )
    ON CONFLICT (id) DO NOTHING;
    RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
AFTER INSERT
ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.handle_new_user();

-- =====================================================
-- updated_at BUMP (used by profiles and content tables)
-- =====================================================

CREATE OR REPLACE FUNCTION public.touch_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at := now();
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS profiles_touch_updated_at ON public.profiles;

CREATE TRIGGER profiles_touch_updated_at
BEFORE UPDATE ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.touch_updated_at();

-- =====================================================
-- ENABLE RLS
-- =====================================================

ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subjects ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- RLS POLICIES (core tables)
-- departments/subjects: read by everyone (public reference data)
-- profiles: select own or admin; update own (USING only - the
--           role-escalation guard is the protect_profile_role
--           trigger applied in 00005_fixes.sql)
-- =====================================================

DROP POLICY IF EXISTS departments_read_all ON public.departments;

CREATE POLICY departments_read_all
ON public.departments
FOR SELECT
TO anon, authenticated
USING (TRUE);

DROP POLICY IF EXISTS subjects_read_all ON public.subjects;

CREATE POLICY subjects_read_all
ON public.subjects
FOR SELECT
TO anon, authenticated
USING (TRUE);

DROP POLICY IF EXISTS profiles_select_own_or_admin ON public.profiles;

CREATE POLICY profiles_select_own_or_admin
ON public.profiles
FOR SELECT
TO authenticated
USING (
    auth.uid() = id
    OR public.is_admin()
);

DROP POLICY IF EXISTS profiles_update_own ON public.profiles;

CREATE POLICY profiles_update_own
ON public.profiles
FOR UPDATE
TO authenticated
USING (
    auth.uid() = id
);

-- =====================================================
-- END OF PART 1
-- =====================================================
