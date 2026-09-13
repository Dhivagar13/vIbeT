-- =====================================================
-- vIbeT College Platform
-- PART 12 - Assignments Module
-- =====================================================

DROP TABLE IF EXISTS public.assignment_submissions CASCADE;
DROP TABLE IF EXISTS public.assignments CASCADE;

CREATE TABLE public.assignments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT,
    subject_id UUID REFERENCES public.subjects(id) ON DELETE SET NULL,
    due_date TIMESTAMPTZ,
    max_marks INTEGER NOT NULL DEFAULT 100,
    created_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    attachment_url TEXT
);

CREATE TABLE public.assignment_submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    assignment_id UUID NOT NULL REFERENCES public.assignments(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    submitted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    content TEXT,
    file_url TEXT,
    marks INTEGER,
    feedback TEXT,
    UNIQUE(assignment_id, student_id)
);

CREATE INDEX idx_assignments_subject_id ON public.assignments(subject_id);
CREATE INDEX idx_assignments_created_by ON public.assignments(created_by);
CREATE INDEX idx_assignments_due_date ON public.assignments(due_date);
CREATE INDEX idx_assignment_submissions_assignment_id ON public.assignment_submissions(assignment_id);
CREATE INDEX idx_assignment_submissions_student_id ON public.assignment_submissions(student_id);

ALTER TABLE public.assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assignment_submissions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "assignments_select" ON public.assignments;
CREATE POLICY "assignments_select"
ON public.assignments FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "assignments_insert" ON public.assignments;
CREATE POLICY "assignments_insert"
ON public.assignments FOR INSERT TO authenticated WITH CHECK (public.is_faculty() AND auth.uid() = created_by);

DROP POLICY IF EXISTS "assignments_update" ON public.assignments;
CREATE POLICY "assignments_update"
ON public.assignments FOR UPDATE TO authenticated USING (public.is_faculty());

DROP POLICY IF EXISTS "assignments_delete" ON public.assignments;
CREATE POLICY "assignments_delete"
ON public.assignments FOR DELETE TO authenticated USING (public.is_admin() OR auth.uid() = created_by);

DROP POLICY IF EXISTS "assignment_submissions_select" ON public.assignment_submissions;
CREATE POLICY "assignment_submissions_select"
ON public.assignment_submissions FOR SELECT TO authenticated USING (
    auth.uid() = student_id OR public.is_faculty()
);

DROP POLICY IF EXISTS "assignment_submissions_insert" ON public.assignment_submissions;
CREATE POLICY "assignment_submissions_insert"
ON public.assignment_submissions FOR INSERT TO authenticated WITH CHECK (auth.uid() = student_id);

DROP POLICY IF EXISTS "assignment_submissions_update" ON public.assignment_submissions;
CREATE POLICY "assignment_submissions_update"
ON public.assignment_submissions FOR UPDATE TO authenticated USING (
    auth.uid() = student_id OR public.is_faculty()
);

DROP POLICY IF EXISTS "assignment_submissions_delete" ON public.assignment_submissions;
CREATE POLICY "assignment_submissions_delete"
ON public.assignment_submissions FOR DELETE TO authenticated USING (
    auth.uid() = student_id OR public.is_admin()
);
