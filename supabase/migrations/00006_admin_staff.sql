-- =====================================================
-- vIbeT College Platform
-- PART 6 - Admin Staff Management + Faculty RPCs
-- Run AFTER Part 5
-- =====================================================

-- =====================================================
-- 1. POLICY FIXES
-- =====================================================

-- Departments: add public read (students need to browse in Create screen)
DROP POLICY IF EXISTS departments_select_all ON public.departments;
CREATE POLICY departments_select_all
ON public.departments
FOR SELECT
TO anon, authenticated
USING (TRUE);

-- Subjects: add public read (students need to browse in Create screen)
DROP POLICY IF EXISTS subjects_select_all ON public.subjects;
CREATE POLICY subjects_select_all
ON public.subjects
FOR SELECT
TO anon, authenticated
USING (TRUE);

-- Doubts: faculty manage all (mark resolved, mark best answer)
DROP POLICY IF EXISTS doubts_manage_faculty ON public.doubts;
CREATE POLICY doubts_manage_faculty
ON public.doubts
FOR ALL
TO authenticated
USING (public.is_faculty())
WITH CHECK (public.is_faculty());

-- Answers: faculty manage all (mark best answer)
DROP POLICY IF EXISTS answers_manage_faculty ON public.answers;
CREATE POLICY answers_manage_faculty
ON public.answers
FOR ALL
TO authenticated
USING (public.is_faculty())
WITH CHECK (public.is_faculty());

-- =====================================================
-- 2. SIGNUP HARDENING
-- Honor role from meta for 'student' ONLY (block faculty self-signup)
-- =====================================================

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
            WHEN NEW.raw_user_meta_data->>'role' = 'student'
            THEN 'student'
            ELSE 'student'
        END,
        NULLIF(NEW.raw_user_meta_data->>'department_id', '')
    )
    ON CONFLICT (id) DO NOTHING;
    RETURN NEW;
END;
$$;

-- =====================================================
-- 3. ADMIN RPCs
-- =====================================================

-- ADMIN: CREATE STAFF ACCOUNT
-- Creates confirmed auth user + faculty profile
DROP FUNCTION IF EXISTS public.admin_create_staff(TEXT, TEXT, TEXT, TEXT, TEXT);

CREATE OR REPLACE FUNCTION public.admin_create_staff(
    p_email TEXT,
    p_password TEXT,
    p_full_name TEXT,
    p_username TEXT DEFAULT NULL,
    p_department_id TEXT DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    new_user_id UUID;
BEGIN
    IF NOT public.is_admin() THEN
        RAISE EXCEPTION 'Only admins can create staff accounts'
            USING ERRCODE = 'P0001';
    END IF;

    IF p_email IS NULL OR p_email = '' THEN
        RAISE EXCEPTION 'Email is required'
            USING ERRCODE = 'P0002';
    END IF;

    IF p_password IS NULL OR length(p_password) < 6 THEN
        RAISE EXCEPTION 'Password must be at least 6 characters'
            USING ERRCODE = 'P0002';
    END IF;

    -- Insert into auth.users with confirmed email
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
    ) VALUES (
        gen_random_uuid(),
        p_email,
        crypt(p_password, gen_salt('bf')),
        now(),
        'authenticated',
        'authenticated',
        jsonb_build_object(
            'role', 'faculty',
            'full_name', p_full_name,
            'username', COALESCE(p_username, split_part(p_email, '@', 1)),
            'department_id', COALESCE(p_department_id, '')
        ),
        now(),
        now(),
        '00000000-0000-0000-0000-000000000000'
    )
    RETURNING id INTO new_user_id;

    -- Insert profile (handle_new_user trigger fires too, so use ON CONFLICT)
    INSERT INTO public.profiles (
        id, username, full_name, role, department_id
    ) VALUES (
        new_user_id,
        COALESCE(p_username, split_part(p_email, '@', 1)),
        p_full_name,
        'faculty',
        NULLIF(p_department_id, '')
    )
    ON CONFLICT (id) DO UPDATE SET
        role = 'faculty',
        full_name = EXCLUDED.full_name,
        department_id = EXCLUDED.department_id;

    RETURN new_user_id;
END;
$$;

-- ADMIN: DELETE USER
DROP FUNCTION IF EXISTS public.admin_delete_user(UUID);

CREATE OR REPLACE FUNCTION public.admin_delete_user(
    p_user_id UUID
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    IF NOT public.is_admin() THEN
        RAISE EXCEPTION 'Only admins can delete users'
            USING ERRCODE = 'P0001';
    END IF;

    -- Prevent self-deletion
    IF p_user_id = auth.uid() THEN
        RAISE EXCEPTION 'Cannot delete your own account'
            USING ERRCODE = 'P0001';
    END IF;

    -- Delete from auth.users (cascades profiles via FK)
    DELETE FROM auth.users WHERE id = p_user_id;
END;
$$;

-- ADMIN: RESET PASSWORD
DROP FUNCTION IF EXISTS public.admin_reset_password(UUID, TEXT);

CREATE OR REPLACE FUNCTION public.admin_reset_password(
    p_user_id UUID,
    p_new_password TEXT
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    IF NOT public.is_admin() THEN
        RAISE EXCEPTION 'Only admins can reset passwords'
            USING ERRCODE = 'P0001';
    END IF;

    IF p_new_password IS NULL OR length(p_new_password) < 6 THEN
        RAISE EXCEPTION 'Password must be at least 6 characters'
            USING ERRCODE = 'P0002';
    END IF;

    UPDATE auth.users
    SET encrypted_password = crypt(p_new_password, gen_salt('bf')),
        updated_at = now()
    WHERE id = p_user_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'User not found'
            USING ERRCODE = 'P0002';
    END IF;
END;
$$;

-- ADMIN: GET STATS
DROP FUNCTION IF EXISTS public.admin_get_stats();

CREATE OR REPLACE FUNCTION public.admin_get_stats()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    result JSONB;
BEGIN
    IF NOT public.is_admin() THEN
        RAISE EXCEPTION 'Only admins can view stats'
            USING ERRCODE = 'P0001';
    END IF;

    SELECT jsonb_build_object(
        'total_users', (SELECT count(*) FROM auth.users),
        'total_students', (SELECT count(*) FROM public.profiles WHERE role = 'student'),
        'total_faculty', (SELECT count(*) FROM public.profiles WHERE role = 'faculty'),
        'total_admins', (SELECT count(*) FROM public.profiles WHERE role = 'admin'),
        'total_notes', (SELECT count(*) FROM public.notes),
        'total_papers', (SELECT count(*) FROM public.question_papers),
        'total_announcements', (SELECT count(*) FROM public.announcements),
        'total_quizzes', (SELECT count(*) FROM public.quizzes),
        'total_doubts', (SELECT count(*) FROM public.doubts),
        'pending_doubts', (SELECT count(*) FROM public.doubts WHERE resolved = FALSE),
        'total_answers', (SELECT count(*) FROM public.answers),
        'total_attempts', (SELECT count(*) FROM public.quiz_attempts)
    ) INTO result;

    RETURN result;
END;
$$;

-- =====================================================
-- 4. FACULTY RPCs
-- =====================================================

-- FACULTY: LIST QUIZ ATTEMPTS
-- Returns attempts for quizzes created by the faculty member (or admin)
DROP FUNCTION IF EXISTS public.faculty_list_attempts(UUID);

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
-- 5. GRANTS
-- =====================================================

GRANT EXECUTE ON FUNCTION public.admin_create_staff(TEXT, TEXT, TEXT, TEXT, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_delete_user(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_reset_password(UUID, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_get_stats() TO authenticated;
GRANT EXECUTE ON FUNCTION public.faculty_list_attempts(UUID) TO authenticated;

-- =====================================================
-- END OF PART 6
-- =====================================================
