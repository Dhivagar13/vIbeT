-- =====================================================
-- vIbeT College Platform
-- PART 5 - Fixes: restore items table + protect_profile_role trigger
-- Run AFTER Part 4
-- =====================================================

-- =====================================================
-- ITEMS TABLE (was dropped in Part 1 cleanup, never recreated)
-- =====================================================

CREATE TABLE IF NOT EXISTS public.items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL
        REFERENCES public.profiles(id)
        ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    type TEXT NOT NULL DEFAULT 'note',
    category TEXT,
    subject_id UUID
        REFERENCES public.subjects(id)
        ON DELETE SET NULL,
    department_id TEXT,
    file_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- =====================================================
-- ITEMS RLS (own-only, matches harness security test)
-- =====================================================

ALTER TABLE public.items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS items_select_own ON public.items;

CREATE POLICY "items_select_own"
ON public.items
FOR SELECT
TO authenticated
USING (
    auth.uid() = user_id
);

DROP POLICY IF EXISTS items_insert_own ON public.items;

CREATE POLICY "items_insert_own"
ON public.items
FOR INSERT
TO authenticated
WITH CHECK (
    auth.uid() = user_id
);

DROP POLICY IF EXISTS items_update_own ON public.items;

CREATE POLICY "items_update_own"
ON public.items
FOR UPDATE
TO authenticated
USING (
    auth.uid() = user_id
);

DROP POLICY IF EXISTS items_delete_own ON public.items;

CREATE POLICY "items_delete_own"
ON public.items
FOR DELETE
TO authenticated
USING (
    auth.uid() = user_id
);

-- =====================================================
-- ITEMS GRANT (missing from Part 4 since table didn't exist then)
-- =====================================================

GRANT ALL
ON public.items
TO authenticated, service_role;

-- =====================================================
-- PROTECT PROFILE ROLE TRIGGER
-- Blocks self role-escalation (students changing their own role).
-- Allows: server-side scripts (auth.uid() IS NULL) and admins.
-- =====================================================

CREATE OR REPLACE FUNCTION public.protect_profile_role()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    IF NEW.role IS DISTINCT FROM OLD.role
       AND auth.uid() IS NOT NULL
       AND NOT public.is_admin()
    THEN
        RAISE EXCEPTION 'Only admins can change roles'
            USING ERRCODE = 'P0001';
    END IF;
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS protect_profile_role ON public.profiles;

CREATE TRIGGER protect_profile_role
BEFORE UPDATE ON public.profiles
FOR EACH ROW
WHEN (OLD.role IS DISTINCT FROM NEW.role)
EXECUTE FUNCTION public.protect_profile_role();

-- =====================================================
-- END OF PART 5
-- =====================================================
