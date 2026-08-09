-- =====================================================
-- vIbeT College Platform
-- PART 4 - Admin RPCs + Table GRANTs
-- Run AFTER Part 3.
--
-- CRITICAL: RLS policies are enforced IN ADDITION to table
-- privileges. Without these GRANTs, authenticated users get
-- "permission denied for table" even with valid policies.
-- =====================================================

-- =====================================================
-- ADMIN: LIST USERS (auth.users joined with profiles)
-- SECURITY DEFINER: runs as the definer, but auth.uid()
-- inside reflects the CALLER, so the admin check is safe.
-- =====================================================

DROP FUNCTION IF EXISTS public.admin_list_users();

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
-- ADMIN: UPDATE USER ROLE
-- Parameter is named `target_user` to match the mobile app:
-- supabase.rpc('admin_update_role', { target_user, new_role })
-- =====================================================

DROP FUNCTION IF EXISTS public.admin_update_role(UUID, TEXT);

CREATE OR REPLACE FUNCTION public.admin_update_role(
    target_user UUID,
    new_role TEXT
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    IF new_role NOT IN ('student','faculty','admin') THEN
        RAISE EXCEPTION 'Invalid role: %', new_role
            USING ERRCODE = 'P0001';
    END IF;

    IF NOT public.is_admin() THEN
        RAISE EXCEPTION 'Only admins can change roles'
            USING ERRCODE = 'P0001';
    END IF;

    UPDATE public.profiles
    SET role = new_role
    WHERE id = target_user;
END;
$$;

-- =====================================================
-- GRANTS (table privileges - required for RLS to work)
-- =====================================================

GRANT SELECT, INSERT, UPDATE, DELETE
ON ALL TABLES IN SCHEMA public
TO authenticated;

GRANT SELECT
ON ALL TABLES IN SCHEMA public
TO anon;

GRANT ALL
ON ALL TABLES IN SCHEMA public
TO service_role;

GRANT USAGE, SELECT
ON ALL SEQUENCES IN SCHEMA public
TO authenticated, anon, service_role;

-- =====================================================
-- GRANTS (function execution)
-- =====================================================

GRANT EXECUTE ON FUNCTION public.admin_list_users() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.admin_update_role(uuid, text) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.is_faculty() TO authenticated, service_role;

-- =====================================================
-- DEFAULT PRIVILEGES (mirror grants for future tables)
-- =====================================================

ALTER DEFAULT PRIVILEGES IN SCHEMA public
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO authenticated;

ALTER DEFAULT PRIVILEGES IN SCHEMA public
GRANT SELECT ON TABLES TO anon;

ALTER DEFAULT PRIVILEGES IN SCHEMA public
GRANT ALL ON TABLES TO service_role;

ALTER DEFAULT PRIVILEGES IN SCHEMA public
GRANT USAGE, SELECT ON SEQUENCES TO authenticated, anon, service_role;

ALTER DEFAULT PRIVILEGES IN SCHEMA public
GRANT EXECUTE ON FUNCTIONS TO authenticated, service_role;

-- =====================================================
-- END OF PART 4
-- =====================================================
