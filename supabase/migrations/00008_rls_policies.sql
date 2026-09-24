-- =====================================================
-- vIbeT College Platform
-- PART 8 - Row Level Security Policies
-- Run AFTER Part 7 (schema extensions).
--
-- Provides DROP POLICY IF EXISTS + CREATE POLICY for all
-- 20 new tables created in 00007_schema_extensions.sql.
--
-- Role Hierarchy: Admin > HOD > Asst HOD > Faculty > Student
-- Additional roles: exam_cell_coordinator, lab_coordinator,
--                   placement_coordinator
--
-- Helper functions (from 00001 only - 00009 runs AFTER this file):
--   is_admin()        - TRUE if caller is admin
--   is_faculty()      - TRUE if caller is faculty or admin
-- NOTE: Role-checking helpers are NOT available here.
-- Role checks are inlined via EXISTS queries where needed.
-- =====================================================

-- =====================================================
-- 1. discussion_threads
-- =====================================================

-- SELECT: everyone sees non-staff-only; faculty+ see staff-only
DROP POLICY IF EXISTS "discussion_threads_select" ON public.discussion_threads;
CREATE POLICY "discussion_threads_select"
ON public.discussion_threads
FOR SELECT
TO authenticated
USING (
    is_staff_only = FALSE
    OR public.is_faculty()
);

-- INSERT: any authenticated user
DROP POLICY IF EXISTS "discussion_threads_insert" ON public.discussion_threads;
CREATE POLICY "discussion_threads_insert"
ON public.discussion_threads
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- UPDATE: owner OR faculty+ (for pin/lock etc.)
DROP POLICY IF EXISTS "discussion_threads_update" ON public.discussion_threads;
CREATE POLICY "discussion_threads_update"
ON public.discussion_threads
FOR UPDATE
TO authenticated
USING (
    auth.uid() = user_id
    OR public.is_faculty()
);

-- DELETE: owner OR admin
DROP POLICY IF EXISTS "discussion_threads_delete" ON public.discussion_threads;
CREATE POLICY "discussion_threads_delete"
ON public.discussion_threads
FOR DELETE
TO authenticated
USING (
    auth.uid() = user_id
    OR public.is_admin()
);

-- =====================================================
-- 2. discussion_replies
-- =====================================================

-- SELECT: authenticated users can read all replies
DROP POLICY IF EXISTS "discussion_replies_select" ON public.discussion_replies;
CREATE POLICY "discussion_replies_select"
ON public.discussion_replies
FOR SELECT
TO authenticated
USING (TRUE);

-- INSERT: authenticated, only if parent thread is not locked
DROP POLICY IF EXISTS "discussion_replies_insert" ON public.discussion_replies;
CREATE POLICY "discussion_replies_insert"
ON public.discussion_replies
FOR INSERT
TO authenticated
WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (
        SELECT 1 FROM public.discussion_threads
        WHERE id = thread_id AND is_locked = FALSE
    )
);

-- UPDATE: owner OR faculty+
DROP POLICY IF EXISTS "discussion_replies_update" ON public.discussion_replies;
CREATE POLICY "discussion_replies_update"
ON public.discussion_replies
FOR UPDATE
TO authenticated
USING (
    auth.uid() = user_id
    OR public.is_faculty()
);

-- DELETE: owner OR admin
DROP POLICY IF EXISTS "discussion_replies_delete" ON public.discussion_replies;
CREATE POLICY "discussion_replies_delete"
ON public.discussion_replies
FOR DELETE
TO authenticated
USING (
    auth.uid() = user_id
    OR public.is_admin()
);

-- =====================================================
-- 3. iat_schedules
-- =====================================================

-- SELECT: published for students, all for faculty+
DROP POLICY IF EXISTS "iat_schedules_select" ON public.iat_schedules;
CREATE POLICY "iat_schedules_select"
ON public.iat_schedules
FOR SELECT
TO authenticated
USING (
    is_published = TRUE
    OR public.is_faculty()
);

-- INSERT: faculty+
DROP POLICY IF EXISTS "iat_schedules_insert" ON public.iat_schedules;
CREATE POLICY "iat_schedules_insert"
ON public.iat_schedules
FOR INSERT
TO authenticated
WITH CHECK (public.is_faculty());

-- UPDATE: faculty+
DROP POLICY IF EXISTS "iat_schedules_update" ON public.iat_schedules;
CREATE POLICY "iat_schedules_update"
ON public.iat_schedules
FOR UPDATE
TO authenticated
USING (public.is_faculty());

-- DELETE: admin only
DROP POLICY IF EXISTS "iat_schedules_delete" ON public.iat_schedules;
CREATE POLICY "iat_schedules_delete"
ON public.iat_schedules
FOR DELETE
TO authenticated
USING (public.is_admin());

-- =====================================================
-- 4. iat_marks
-- =====================================================

-- SELECT: own marks for students, all dept marks for faculty+
DROP POLICY IF EXISTS "iat_marks_select" ON public.iat_marks;
CREATE POLICY "iat_marks_select"
ON public.iat_marks
FOR SELECT
TO authenticated
USING (
    auth.uid() = student_id
    OR public.is_faculty()
);

-- INSERT: faculty+
DROP POLICY IF EXISTS "iat_marks_insert" ON public.iat_marks;
CREATE POLICY "iat_marks_insert"
ON public.iat_marks
FOR INSERT
TO authenticated
WITH CHECK (public.is_faculty());

-- UPDATE: faculty+
DROP POLICY IF EXISTS "iat_marks_update" ON public.iat_marks;
CREATE POLICY "iat_marks_update"
ON public.iat_marks
FOR UPDATE
TO authenticated
USING (public.is_faculty());

-- DELETE: admin only
DROP POLICY IF EXISTS "iat_marks_delete" ON public.iat_marks;
CREATE POLICY "iat_marks_delete"
ON public.iat_marks
FOR DELETE
TO authenticated
USING (public.is_admin());

-- =====================================================
-- 5. semester_grades
-- =====================================================

-- SELECT: published own for students, all for faculty+
DROP POLICY IF EXISTS "semester_grades_select" ON public.semester_grades;
CREATE POLICY "semester_grades_select"
ON public.semester_grades
FOR SELECT
TO authenticated
USING (
    (auth.uid() = student_id AND is_published = TRUE)
    OR public.is_faculty()
);

-- INSERT: faculty+
DROP POLICY IF EXISTS "semester_grades_insert" ON public.semester_grades;
CREATE POLICY "semester_grades_insert"
ON public.semester_grades
FOR INSERT
TO authenticated
WITH CHECK (public.is_faculty());

-- UPDATE: faculty+
DROP POLICY IF EXISTS "semester_grades_update" ON public.semester_grades;
CREATE POLICY "semester_grades_update"
ON public.semester_grades
FOR UPDATE
TO authenticated
USING (public.is_faculty());

-- DELETE: admin only
DROP POLICY IF EXISTS "semester_grades_delete" ON public.semester_grades;
CREATE POLICY "semester_grades_delete"
ON public.semester_grades
FOR DELETE
TO authenticated
USING (public.is_admin());

-- =====================================================
-- 6. cgpa_records
-- =====================================================

-- SELECT: own for students, dept for faculty+
DROP POLICY IF EXISTS "cgpa_records_select" ON public.cgpa_records;
CREATE POLICY "cgpa_records_select"
ON public.cgpa_records
FOR SELECT
TO authenticated
USING (
    auth.uid() = student_id
    OR public.is_faculty()
);

-- INSERT: system (via service_role or SECURITY DEFINER function)
--   Faculty+ can also insert during manual recalculation
DROP POLICY IF EXISTS "cgpa_records_insert" ON public.cgpa_records;
CREATE POLICY "cgpa_records_insert"
ON public.cgpa_records
FOR INSERT
TO authenticated
WITH CHECK (
    public.is_faculty()
    OR auth.uid() = student_id
);

-- UPDATE: system / faculty+
DROP POLICY IF EXISTS "cgpa_records_update" ON public.cgpa_records;
CREATE POLICY "cgpa_records_update"
ON public.cgpa_records
FOR UPDATE
TO authenticated
USING (public.is_faculty());

-- DELETE: admin only
DROP POLICY IF EXISTS "cgpa_records_delete" ON public.cgpa_records;
CREATE POLICY "cgpa_records_delete"
ON public.cgpa_records
FOR DELETE
TO authenticated
USING (public.is_admin());

-- =====================================================
-- 7. note_versions
-- =====================================================

-- SELECT: own notes for students, all for faculty+
DROP POLICY IF EXISTS "note_versions_select" ON public.note_versions;
CREATE POLICY "note_versions_select"
ON public.note_versions
FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.notes
        WHERE notes.id = note_versions.note_id
          AND (notes.user_id = auth.uid() OR public.is_faculty())
    )
);

-- INSERT: authenticated
DROP POLICY IF EXISTS "note_versions_insert" ON public.note_versions;
CREATE POLICY "note_versions_insert"
ON public.note_versions
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = uploaded_by);

-- UPDATE: owner (of the parent note)
DROP POLICY IF EXISTS "note_versions_update" ON public.note_versions;
CREATE POLICY "note_versions_update"
ON public.note_versions
FOR UPDATE
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.notes
        WHERE notes.id = note_versions.note_id
          AND notes.user_id = auth.uid()
    )
);

-- DELETE: owner OR admin
DROP POLICY IF EXISTS "note_versions_delete" ON public.note_versions;
CREATE POLICY "note_versions_delete"
ON public.note_versions
FOR DELETE
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.notes
        WHERE notes.id = note_versions.note_id
          AND (notes.user_id = auth.uid() OR public.is_admin())
    )
);

-- =====================================================
-- 8. ai_chat_sessions
-- =====================================================

-- SELECT: own sessions only
DROP POLICY IF EXISTS "ai_chat_sessions_select" ON public.ai_chat_sessions;
CREATE POLICY "ai_chat_sessions_select"
ON public.ai_chat_sessions
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- INSERT: own sessions
DROP POLICY IF EXISTS "ai_chat_sessions_insert" ON public.ai_chat_sessions;
CREATE POLICY "ai_chat_sessions_insert"
ON public.ai_chat_sessions
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- UPDATE: own sessions
DROP POLICY IF EXISTS "ai_chat_sessions_update" ON public.ai_chat_sessions;
CREATE POLICY "ai_chat_sessions_update"
ON public.ai_chat_sessions
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id);

-- DELETE: own sessions
DROP POLICY IF EXISTS "ai_chat_sessions_delete" ON public.ai_chat_sessions;
CREATE POLICY "ai_chat_sessions_delete"
ON public.ai_chat_sessions
FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

-- =====================================================
-- 9. ai_chat_messages
-- =====================================================

-- SELECT: messages in own sessions
DROP POLICY IF EXISTS "ai_chat_messages_select" ON public.ai_chat_messages;
CREATE POLICY "ai_chat_messages_select"
ON public.ai_chat_messages
FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.ai_chat_sessions
        WHERE ai_chat_sessions.id = ai_chat_messages.session_id
          AND ai_chat_sessions.user_id = auth.uid()
    )
);

-- INSERT: messages in own sessions
DROP POLICY IF EXISTS "ai_chat_messages_insert" ON public.ai_chat_messages;
CREATE POLICY "ai_chat_messages_insert"
ON public.ai_chat_messages
FOR INSERT
TO authenticated
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.ai_chat_sessions
        WHERE ai_chat_sessions.id = ai_chat_messages.session_id
          AND ai_chat_sessions.user_id = auth.uid()
    )
);

-- UPDATE: own messages
DROP POLICY IF EXISTS "ai_chat_messages_update" ON public.ai_chat_messages;
CREATE POLICY "ai_chat_messages_update"
ON public.ai_chat_messages
FOR UPDATE
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.ai_chat_sessions
        WHERE ai_chat_sessions.id = ai_chat_messages.session_id
          AND ai_chat_sessions.user_id = auth.uid()
    )
);

-- DELETE: own messages
DROP POLICY IF EXISTS "ai_chat_messages_delete" ON public.ai_chat_messages;
CREATE POLICY "ai_chat_messages_delete"
ON public.ai_chat_messages
FOR DELETE
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.ai_chat_sessions
        WHERE ai_chat_sessions.id = ai_chat_messages.session_id
          AND ai_chat_sessions.user_id = auth.uid()
    )
);

-- =====================================================
-- 10. ai_models
-- =====================================================

-- SELECT: active models for all authenticated users
DROP POLICY IF EXISTS "ai_models_select" ON public.ai_models;
CREATE POLICY "ai_models_select"
ON public.ai_models
FOR SELECT
TO authenticated
USING (is_active = TRUE);

-- INSERT: admin only
DROP POLICY IF EXISTS "ai_models_insert" ON public.ai_models;
CREATE POLICY "ai_models_insert"
ON public.ai_models
FOR INSERT
TO authenticated
WITH CHECK (public.is_admin());

-- UPDATE: admin only
DROP POLICY IF EXISTS "ai_models_update" ON public.ai_models;
CREATE POLICY "ai_models_update"
ON public.ai_models
FOR UPDATE
TO authenticated
USING (public.is_admin());

-- DELETE: admin only
DROP POLICY IF EXISTS "ai_models_delete" ON public.ai_models;
CREATE POLICY "ai_models_delete"
ON public.ai_models
FOR DELETE
TO authenticated
USING (public.is_admin());

-- =====================================================
-- 11. mentoring_requests
-- =====================================================

-- SELECT: own requests (as student or mentor)
DROP POLICY IF EXISTS "mentoring_requests_select" ON public.mentoring_requests;
CREATE POLICY "mentoring_requests_select"
ON public.mentoring_requests
FOR SELECT
TO authenticated
USING (
    auth.uid() = student_id
    OR auth.uid() = mentor_id
);

-- INSERT: students only
DROP POLICY IF EXISTS "mentoring_requests_insert" ON public.mentoring_requests;
CREATE POLICY "mentoring_requests_insert"
ON public.mentoring_requests
FOR INSERT
TO authenticated
WITH CHECK (
    auth.uid() = student_id
    AND EXISTS (
        SELECT 1 FROM public.profiles
        WHERE profiles.id = auth.uid()
          AND profiles.role = 'student'
    )
);

-- UPDATE: mentor, student (cancel), or admin
DROP POLICY IF EXISTS "mentoring_requests_update" ON public.mentoring_requests;
CREATE POLICY "mentoring_requests_update"
ON public.mentoring_requests
FOR UPDATE
TO authenticated
USING (
    auth.uid() = mentor_id
    OR (auth.uid() = student_id AND status = 'cancelled')
    OR public.is_admin()
);

-- DELETE: admin only
DROP POLICY IF EXISTS "mentoring_requests_delete" ON public.mentoring_requests;
CREATE POLICY "mentoring_requests_delete"
ON public.mentoring_requests
FOR DELETE
TO authenticated
USING (public.is_admin());

-- =====================================================
-- 12. mentoring_sessions
-- =====================================================

-- SELECT: involved parties (mentor or student via request)
DROP POLICY IF EXISTS "mentoring_sessions_select" ON public.mentoring_sessions;
CREATE POLICY "mentoring_sessions_select"
ON public.mentoring_sessions
FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.mentoring_requests
        WHERE mentoring_requests.id = mentoring_sessions.request_id
          AND (mentoring_requests.mentor_id = auth.uid()
               OR mentoring_requests.student_id = auth.uid())
    )
);

-- INSERT: mentor only
DROP POLICY IF EXISTS "mentoring_sessions_insert" ON public.mentoring_sessions;
CREATE POLICY "mentoring_sessions_insert"
ON public.mentoring_sessions
FOR INSERT
TO authenticated
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.mentoring_requests
        WHERE mentoring_requests.id = request_id
          AND mentoring_requests.mentor_id = auth.uid()
    )
);

-- UPDATE: mentor only
DROP POLICY IF EXISTS "mentoring_sessions_update" ON public.mentoring_sessions;
CREATE POLICY "mentoring_sessions_update"
ON public.mentoring_sessions
FOR UPDATE
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.mentoring_requests
        WHERE mentoring_requests.id = request_id
          AND mentoring_requests.mentor_id = auth.uid()
    )
);

-- DELETE: admin only
DROP POLICY IF EXISTS "mentoring_sessions_delete" ON public.mentoring_sessions;
CREATE POLICY "mentoring_sessions_delete"
ON public.mentoring_sessions
FOR DELETE
TO authenticated
USING (public.is_admin());

-- =====================================================
-- 13. attendance_locations
-- =====================================================

-- SELECT: faculty+ in same department
DROP POLICY IF EXISTS "attendance_locations_select" ON public.attendance_locations;
CREATE POLICY "attendance_locations_select"
ON public.attendance_locations
FOR SELECT
TO authenticated
USING (
    public.is_faculty()
    AND EXISTS (
        SELECT 1 FROM public.profiles
        WHERE profiles.id = auth.uid()
          AND profiles.department_id::UUID = attendance_locations.department_id
    )
);

-- INSERT: faculty+
DROP POLICY IF EXISTS "attendance_locations_insert" ON public.attendance_locations;
CREATE POLICY "attendance_locations_insert"
ON public.attendance_locations
FOR INSERT
TO authenticated
WITH CHECK (public.is_faculty());

-- UPDATE: faculty+
DROP POLICY IF EXISTS "attendance_locations_update" ON public.attendance_locations;
CREATE POLICY "attendance_locations_update"
ON public.attendance_locations
FOR UPDATE
TO authenticated
USING (public.is_faculty());

-- DELETE: admin only
DROP POLICY IF EXISTS "attendance_locations_delete" ON public.attendance_locations;
CREATE POLICY "attendance_locations_delete"
ON public.attendance_locations
FOR DELETE
TO authenticated
USING (public.is_admin());

-- =====================================================
-- 14. attendance_sessions
-- =====================================================

-- SELECT: authenticated users in same department
DROP POLICY IF EXISTS "attendance_sessions_select" ON public.attendance_sessions;
CREATE POLICY "attendance_sessions_select"
ON public.attendance_sessions
FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.profiles
        WHERE profiles.id = auth.uid()
          AND profiles.department_id::UUID = attendance_sessions.department_id
    )
);

-- INSERT: faculty+
DROP POLICY IF EXISTS "attendance_sessions_insert" ON public.attendance_sessions;
CREATE POLICY "attendance_sessions_insert"
ON public.attendance_sessions
FOR INSERT
TO authenticated
WITH CHECK (public.is_faculty());

-- UPDATE: faculty+
DROP POLICY IF EXISTS "attendance_sessions_update" ON public.attendance_sessions;
CREATE POLICY "attendance_sessions_update"
ON public.attendance_sessions
FOR UPDATE
TO authenticated
USING (public.is_faculty());

-- DELETE: admin only
DROP POLICY IF EXISTS "attendance_sessions_delete" ON public.attendance_sessions;
CREATE POLICY "attendance_sessions_delete"
ON public.attendance_sessions
FOR DELETE
TO authenticated
USING (public.is_admin());

-- =====================================================
-- 15. attendance_records
-- =====================================================

-- SELECT: own records for students, session records for faculty+
DROP POLICY IF EXISTS "attendance_records_select" ON public.attendance_records;
CREATE POLICY "attendance_records_select"
ON public.attendance_records
FOR SELECT
TO authenticated
USING (
    auth.uid() = student_id
    OR public.is_faculty()
);

-- INSERT: students submitting own attendance
DROP POLICY IF EXISTS "attendance_records_insert" ON public.attendance_records;
CREATE POLICY "attendance_records_insert"
ON public.attendance_records
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = student_id);

-- UPDATE: faculty+ (verification)
DROP POLICY IF EXISTS "attendance_records_update" ON public.attendance_records;
CREATE POLICY "attendance_records_update"
ON public.attendance_records
FOR UPDATE
TO authenticated
USING (public.is_faculty());

-- DELETE: admin only
DROP POLICY IF EXISTS "attendance_records_delete" ON public.attendance_records;
CREATE POLICY "attendance_records_delete"
ON public.attendance_records
FOR DELETE
TO authenticated
USING (public.is_admin());

-- =====================================================
-- 16. placement_drives
-- =====================================================

-- SELECT: all authenticated users
DROP POLICY IF EXISTS "placement_drives_select" ON public.placement_drives;
CREATE POLICY "placement_drives_select"
ON public.placement_drives
FOR SELECT
TO authenticated
USING (TRUE);

-- INSERT: placement_coordinator+
DROP POLICY IF EXISTS "placement_drives_insert" ON public.placement_drives;
CREATE POLICY "placement_drives_insert"
ON public.placement_drives
FOR INSERT
TO authenticated
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.profiles
        WHERE profiles.id = auth.uid()
          AND profiles.role = 'placement_coordinator'
    )
    OR public.is_admin()
);

-- UPDATE: placement_coordinator+
DROP POLICY IF EXISTS "placement_drives_update" ON public.placement_drives;
CREATE POLICY "placement_drives_update"
ON public.placement_drives
FOR UPDATE
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.profiles
        WHERE profiles.id = auth.uid()
          AND profiles.role = 'placement_coordinator'
    )
    OR public.is_admin()
);

-- DELETE: admin only
DROP POLICY IF EXISTS "placement_drives_delete" ON public.placement_drives;
CREATE POLICY "placement_drives_delete"
ON public.placement_drives
FOR DELETE
TO authenticated
USING (public.is_admin());

-- =====================================================
-- 17. placement_applications
-- =====================================================

-- SELECT: own for students, all for placement_coord+
DROP POLICY IF EXISTS "placement_applications_select" ON public.placement_applications;
CREATE POLICY "placement_applications_select"
ON public.placement_applications
FOR SELECT
TO authenticated
USING (
    auth.uid() = student_id
    OR EXISTS (
        SELECT 1 FROM public.profiles
        WHERE profiles.id = auth.uid()
          AND profiles.role = 'placement_coordinator'
    )
    OR public.is_admin()
);

-- INSERT: students applying
DROP POLICY IF EXISTS "placement_applications_insert" ON public.placement_applications;
CREATE POLICY "placement_applications_insert"
ON public.placement_applications
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = student_id);

-- UPDATE: placement_coord+
DROP POLICY IF EXISTS "placement_applications_update" ON public.placement_applications;
CREATE POLICY "placement_applications_update"
ON public.placement_applications
FOR UPDATE
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.profiles
        WHERE profiles.id = auth.uid()
          AND profiles.role = 'placement_coordinator'
    )
    OR public.is_admin()
);

-- DELETE: admin only
DROP POLICY IF EXISTS "placement_applications_delete" ON public.placement_applications;
CREATE POLICY "placement_applications_delete"
ON public.placement_applications
FOR DELETE
TO authenticated
USING (public.is_admin());

-- =====================================================
-- 18. placement_results
-- =====================================================

-- SELECT: own for students, all for placement_coord+
DROP POLICY IF EXISTS "placement_results_select" ON public.placement_results;
CREATE POLICY "placement_results_select"
ON public.placement_results
FOR SELECT
TO authenticated
USING (
    auth.uid() = student_id
    OR EXISTS (
        SELECT 1 FROM public.profiles
        WHERE profiles.id = auth.uid()
          AND profiles.role = 'placement_coordinator'
    )
    OR public.is_admin()
);

-- INSERT: placement_coord+
DROP POLICY IF EXISTS "placement_results_insert" ON public.placement_results;
CREATE POLICY "placement_results_insert"
ON public.placement_results
FOR INSERT
TO authenticated
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.profiles
        WHERE profiles.id = auth.uid()
          AND profiles.role = 'placement_coordinator'
    )
    OR public.is_admin()
);

-- UPDATE: placement_coord+
DROP POLICY IF EXISTS "placement_results_update" ON public.placement_results;
CREATE POLICY "placement_results_update"
ON public.placement_results
FOR UPDATE
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.profiles
        WHERE profiles.id = auth.uid()
          AND profiles.role = 'placement_coordinator'
    )
    OR public.is_admin()
);

-- DELETE: admin only
DROP POLICY IF EXISTS "placement_results_delete" ON public.placement_results;
CREATE POLICY "placement_results_delete"
ON public.placement_results
FOR DELETE
TO authenticated
USING (public.is_admin());

-- =====================================================
-- 19. lab_sessions
-- =====================================================

-- SELECT: authenticated users in same department
DROP POLICY IF EXISTS "lab_sessions_select" ON public.lab_sessions;
CREATE POLICY "lab_sessions_select"
ON public.lab_sessions
FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.profiles
        WHERE profiles.id = auth.uid()
          AND (
              profiles.department_id::UUID = (SELECT s.department_id FROM public.subjects s WHERE s.id = lab_sessions.subject_id)
              OR public.is_admin()
          )
    )
);

-- INSERT: lab_coordinator+ or faculty+
DROP POLICY IF EXISTS "lab_sessions_insert" ON public.lab_sessions;
CREATE POLICY "lab_sessions_insert"
ON public.lab_sessions
FOR INSERT
TO authenticated
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.profiles
        WHERE profiles.id = auth.uid()
          AND profiles.role = 'lab_coordinator'
    )
    OR public.is_faculty()
);

-- UPDATE: lab_coordinator+ or faculty+
DROP POLICY IF EXISTS "lab_sessions_update" ON public.lab_sessions;
CREATE POLICY "lab_sessions_update"
ON public.lab_sessions
FOR UPDATE
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.profiles
        WHERE profiles.id = auth.uid()
          AND profiles.role = 'lab_coordinator'
    )
    OR public.is_faculty()
);

-- DELETE: admin only
DROP POLICY IF EXISTS "lab_sessions_delete" ON public.lab_sessions;
CREATE POLICY "lab_sessions_delete"
ON public.lab_sessions
FOR DELETE
TO authenticated
USING (public.is_admin());

-- =====================================================
-- 20. lab_attendance
-- =====================================================

-- SELECT: own for students, session records for lab_coord+
DROP POLICY IF EXISTS "lab_attendance_select" ON public.lab_attendance;
CREATE POLICY "lab_attendance_select"
ON public.lab_attendance
FOR SELECT
TO authenticated
USING (
    auth.uid() = student_id
    OR EXISTS (
        SELECT 1 FROM public.profiles
        WHERE profiles.id = auth.uid()
          AND profiles.role = 'lab_coordinator'
    )
    OR public.is_faculty()
);

-- INSERT: lab_coordinator+ or faculty+
DROP POLICY IF EXISTS "lab_attendance_insert" ON public.lab_attendance;
CREATE POLICY "lab_attendance_insert"
ON public.lab_attendance
FOR INSERT
TO authenticated
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.profiles
        WHERE profiles.id = auth.uid()
          AND profiles.role = 'lab_coordinator'
    )
    OR public.is_faculty()
);

-- UPDATE: lab_coordinator+ or faculty+
DROP POLICY IF EXISTS "lab_attendance_update" ON public.lab_attendance;
CREATE POLICY "lab_attendance_update"
ON public.lab_attendance
FOR UPDATE
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.profiles
        WHERE profiles.id = auth.uid()
          AND profiles.role = 'lab_coordinator'
    )
    OR public.is_faculty()
);

-- DELETE: admin only
DROP POLICY IF EXISTS "lab_attendance_delete" ON public.lab_attendance;
CREATE POLICY "lab_attendance_delete"
ON public.lab_attendance
FOR DELETE
TO authenticated
USING (public.is_admin());

-- =====================================================
-- END OF PART 8
-- =====================================================
