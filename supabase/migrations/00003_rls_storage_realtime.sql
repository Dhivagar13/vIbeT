-- =====================================================
-- vIbeT College Platform
-- PART 3 - RLS Policies + Storage + Realtime
-- Run AFTER Part 2. Assumes tables from Parts 1-2 exist.
-- =====================================================

-- =====================================================
-- RLS POLICIES
-- Pattern: owner CRUD on own rows; faculty/admin manage for
-- content tables; admin manage for everything; public read
-- for announcements/doubts/skills/companies.
-- =====================================================

-- ---------- DEPARTMENTS / SUBJECTS (admin manage) ----------

DROP POLICY IF EXISTS departments_manage_admin ON public.departments;
CREATE POLICY departments_manage_admin
ON public.departments
FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS subjects_manage_admin ON public.subjects;
CREATE POLICY subjects_manage_admin
ON public.subjects
FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- ---------- PROFILES (admin manage) ----------

DROP POLICY IF EXISTS profiles_manage_admin ON public.profiles;
CREATE POLICY profiles_manage_admin
ON public.profiles
FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- ---------- NOTES ----------

DROP POLICY IF EXISTS notes_select_own ON public.notes;
CREATE POLICY notes_select_own
ON public.notes
FOR SELECT
TO authenticated
USING (user_id = auth.uid());

DROP POLICY IF EXISTS notes_insert_own ON public.notes;
CREATE POLICY notes_insert_own
ON public.notes
FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS notes_update_own ON public.notes;
CREATE POLICY notes_update_own
ON public.notes
FOR UPDATE
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS notes_delete_own ON public.notes;
CREATE POLICY notes_delete_own
ON public.notes
FOR DELETE
TO authenticated
USING (user_id = auth.uid());

DROP POLICY IF EXISTS notes_manage_faculty ON public.notes;
CREATE POLICY notes_manage_faculty
ON public.notes
FOR ALL
TO authenticated
USING (public.is_faculty())
WITH CHECK (public.is_faculty());

DROP POLICY IF EXISTS notes_manage_admin ON public.notes;
CREATE POLICY notes_manage_admin
ON public.notes
FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- ---------- QUESTION PAPERS ----------

DROP POLICY IF EXISTS question_papers_select_own ON public.question_papers;
CREATE POLICY question_papers_select_own
ON public.question_papers
FOR SELECT
TO authenticated
USING (user_id = auth.uid());

DROP POLICY IF EXISTS question_papers_insert_own ON public.question_papers;
CREATE POLICY question_papers_insert_own
ON public.question_papers
FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS question_papers_update_own ON public.question_papers;
CREATE POLICY question_papers_update_own
ON public.question_papers
FOR UPDATE
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS question_papers_delete_own ON public.question_papers;
CREATE POLICY question_papers_delete_own
ON public.question_papers
FOR DELETE
TO authenticated
USING (user_id = auth.uid());

DROP POLICY IF EXISTS question_papers_manage_faculty ON public.question_papers;
CREATE POLICY question_papers_manage_faculty
ON public.question_papers
FOR ALL
TO authenticated
USING (public.is_faculty())
WITH CHECK (public.is_faculty());

DROP POLICY IF EXISTS question_papers_manage_admin ON public.question_papers;
CREATE POLICY question_papers_manage_admin
ON public.question_papers
FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- ---------- ANNOUNCEMENTS (public read + own + faculty + admin) ----------

DROP POLICY IF EXISTS announcements_select_all ON public.announcements;
CREATE POLICY announcements_select_all
ON public.announcements
FOR SELECT
TO anon, authenticated
USING (TRUE);

DROP POLICY IF EXISTS announcements_insert_own ON public.announcements;
CREATE POLICY announcements_insert_own
ON public.announcements
FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS announcements_update_own ON public.announcements;
CREATE POLICY announcements_update_own
ON public.announcements
FOR UPDATE
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS announcements_delete_own ON public.announcements;
CREATE POLICY announcements_delete_own
ON public.announcements
FOR DELETE
TO authenticated
USING (user_id = auth.uid());

DROP POLICY IF EXISTS announcements_manage_faculty ON public.announcements;
CREATE POLICY announcements_manage_faculty
ON public.announcements
FOR ALL
TO authenticated
USING (public.is_faculty())
WITH CHECK (public.is_faculty());

DROP POLICY IF EXISTS announcements_manage_admin ON public.announcements;
CREATE POLICY announcements_manage_admin
ON public.announcements
FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- ---------- DOUBTS (public read + own + admin) ----------

DROP POLICY IF EXISTS doubts_select_all ON public.doubts;
CREATE POLICY doubts_select_all
ON public.doubts
FOR SELECT
TO anon, authenticated
USING (TRUE);

DROP POLICY IF EXISTS doubts_insert_own ON public.doubts;
CREATE POLICY doubts_insert_own
ON public.doubts
FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS doubts_update_own ON public.doubts;
CREATE POLICY doubts_update_own
ON public.doubts
FOR UPDATE
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS doubts_delete_own ON public.doubts;
CREATE POLICY doubts_delete_own
ON public.doubts
FOR DELETE
TO authenticated
USING (user_id = auth.uid());

DROP POLICY IF EXISTS doubts_manage_admin ON public.doubts;
CREATE POLICY doubts_manage_admin
ON public.doubts
FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- ---------- ANSWERS (own + admin) ----------

DROP POLICY IF EXISTS answers_select_own ON public.answers;
CREATE POLICY answers_select_own
ON public.answers
FOR SELECT
TO authenticated
USING (user_id = auth.uid());

DROP POLICY IF EXISTS answers_insert_own ON public.answers;
CREATE POLICY answers_insert_own
ON public.answers
FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS answers_update_own ON public.answers;
CREATE POLICY answers_update_own
ON public.answers
FOR UPDATE
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS answers_delete_own ON public.answers;
CREATE POLICY answers_delete_own
ON public.answers
FOR DELETE
TO authenticated
USING (user_id = auth.uid());

DROP POLICY IF EXISTS answers_manage_admin ON public.answers;
CREATE POLICY answers_manage_admin
ON public.answers
FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- ---------- QUIZZES (own + faculty + admin) ----------

DROP POLICY IF EXISTS quizzes_select_own ON public.quizzes;
CREATE POLICY quizzes_select_own
ON public.quizzes
FOR SELECT
TO authenticated
USING (user_id = auth.uid());

DROP POLICY IF EXISTS quizzes_insert_own ON public.quizzes;
CREATE POLICY quizzes_insert_own
ON public.quizzes
FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS quizzes_update_own ON public.quizzes;
CREATE POLICY quizzes_update_own
ON public.quizzes
FOR UPDATE
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS quizzes_delete_own ON public.quizzes;
CREATE POLICY quizzes_delete_own
ON public.quizzes
FOR DELETE
TO authenticated
USING (user_id = auth.uid());

DROP POLICY IF EXISTS quizzes_manage_faculty ON public.quizzes;
CREATE POLICY quizzes_manage_faculty
ON public.quizzes
FOR ALL
TO authenticated
USING (public.is_faculty())
WITH CHECK (public.is_faculty());

DROP POLICY IF EXISTS quizzes_manage_admin ON public.quizzes;
CREATE POLICY quizzes_manage_admin
ON public.quizzes
FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- ---------- QUIZ ATTEMPTS (own + admin) ----------

DROP POLICY IF EXISTS quiz_attempts_select_own ON public.quiz_attempts;
CREATE POLICY quiz_attempts_select_own
ON public.quiz_attempts
FOR SELECT
TO authenticated
USING (user_id = auth.uid());

DROP POLICY IF EXISTS quiz_attempts_insert_own ON public.quiz_attempts;
CREATE POLICY quiz_attempts_insert_own
ON public.quiz_attempts
FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS quiz_attempts_update_own ON public.quiz_attempts;
CREATE POLICY quiz_attempts_update_own
ON public.quiz_attempts
FOR UPDATE
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS quiz_attempts_delete_own ON public.quiz_attempts;
CREATE POLICY quiz_attempts_delete_own
ON public.quiz_attempts
FOR DELETE
TO authenticated
USING (user_id = auth.uid());

DROP POLICY IF EXISTS quiz_attempts_manage_admin ON public.quiz_attempts;
CREATE POLICY quiz_attempts_manage_admin
ON public.quiz_attempts
FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- ---------- SKILLS (public read + admin manage) ----------
-- Reference/catalog table: no user_id owner column, so no per-user policies.
-- Stale own-policies from earlier file versions are dropped, not recreated.

DROP POLICY IF EXISTS skills_select_all ON public.skills;
CREATE POLICY skills_select_all
ON public.skills
FOR SELECT
TO anon, authenticated
USING (TRUE);

DROP POLICY IF EXISTS skills_insert_own ON public.skills;
DROP POLICY IF EXISTS skills_update_own ON public.skills;
DROP POLICY IF EXISTS skills_delete_own ON public.skills;

DROP POLICY IF EXISTS skills_manage_admin ON public.skills;
CREATE POLICY skills_manage_admin
ON public.skills
FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- ---------- COMPANIES (public read + admin manage) ----------
-- Reference/catalog table: no user_id owner column, so no per-user policies.
-- Stale own-policies from earlier file versions are dropped, not recreated.

DROP POLICY IF EXISTS companies_select_all ON public.companies;
CREATE POLICY companies_select_all
ON public.companies
FOR SELECT
TO anon, authenticated
USING (TRUE);

DROP POLICY IF EXISTS companies_insert_own ON public.companies;
DROP POLICY IF EXISTS companies_update_own ON public.companies;
DROP POLICY IF EXISTS companies_delete_own ON public.companies;

DROP POLICY IF EXISTS companies_manage_admin ON public.companies;
CREATE POLICY companies_manage_admin
ON public.companies
FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- ---------- NOTIFICATIONS (read own / update own / admin) ----------

DROP POLICY IF EXISTS notifications_select_own ON public.notifications;
CREATE POLICY notifications_select_own
ON public.notifications
FOR SELECT
TO authenticated
USING (user_id = auth.uid());

DROP POLICY IF EXISTS notifications_update_own ON public.notifications;
CREATE POLICY notifications_update_own
ON public.notifications
FOR UPDATE
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS notifications_manage_admin ON public.notifications;
CREATE POLICY notifications_manage_admin
ON public.notifications
FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- =====================================================
-- STORAGE: uploads bucket (public, 50 MB)
-- Avatar path: uploads/{userId}/avatar.jpg
-- =====================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit)
VALUES ('uploads', 'uploads', TRUE, 52428800)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS uploads_read_all ON storage.objects;
CREATE POLICY uploads_read_all
ON storage.objects
FOR SELECT
TO anon, authenticated
USING (bucket_id = 'uploads');

DROP POLICY IF EXISTS uploads_insert_own ON storage.objects;
CREATE POLICY uploads_insert_own
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
    bucket_id = 'uploads'
    AND (storage.foldername(name))[1] = auth.uid()::text
);

DROP POLICY IF EXISTS uploads_update_own ON storage.objects;
CREATE POLICY uploads_update_own
ON storage.objects
FOR UPDATE
TO authenticated
USING (
    bucket_id = 'uploads'
    AND (storage.foldername(name))[1] = auth.uid()::text
)
WITH CHECK (
    bucket_id = 'uploads'
    AND (storage.foldername(name))[1] = auth.uid()::text
);

DROP POLICY IF EXISTS uploads_delete_own ON storage.objects;
CREATE POLICY uploads_delete_own
ON storage.objects
FOR DELETE
TO authenticated
USING (
    bucket_id = 'uploads'
    AND (storage.foldername(name))[1] = auth.uid()::text
);

-- =====================================================
-- REALTIME: publish announcements, doubts, answers, notifications
-- =====================================================

DO $$
DECLARE
    t TEXT;
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime'
    ) THEN
        CREATE PUBLICATION supabase_realtime;
    END IF;

    FOREACH t IN ARRAY ARRAY['announcements','doubts','answers','notifications']
    LOOP
        IF NOT EXISTS (
            SELECT 1
            FROM pg_publication_tables
            WHERE pubname = 'supabase_realtime'
              AND schemaname = 'public'
              AND tablename = t
        ) THEN
            EXECUTE format('ALTER PUBLICATION supabase_realtime ADD TABLE public.%I', t);
        END IF;
    END LOOP;
END
$$;

-- =====================================================
-- END OF PART 3
-- =====================================================
