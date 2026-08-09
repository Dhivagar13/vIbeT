-- =====================================================
-- vIbeT College Platform
-- PART 9 - Helper Functions, RPCs & Triggers
-- Run AFTER Part 7 (schema extensions).
--
-- Contents:
--   1. Role Helpers
--   2. Discussion Functions
--   3. IAT & Grades Functions
--   4. Note Versioning
--   5. Attendance Functions
--   6. Mentoring Functions
--   7. Placement Functions
--   8. Lab Functions
--   8.5 Touch Updated_at Helper
--   9. updated_at Triggers
--  10. GRANTs
-- =====================================================

-- =====================================================
-- 1. ROLE HELPERS
-- =====================================================

-- checks if the current authenticated user has the given role
CREATE OR REPLACE FUNCTION public.has_role(role_name TEXT)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $function$
SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role = role_name
);
$function$;

-- returns the current user's role string
CREATE OR REPLACE FUNCTION public.get_user_role()
RETURNS TEXT
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $function$
SELECT role
FROM public.profiles
WHERE id = auth.uid();
$function$;

-- returns the current user's department_id (TEXT, e.g. 'CSE')
CREATE OR REPLACE FUNCTION public.get_user_department()
RETURNS TEXT
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $function$
SELECT department_id
FROM public.profiles
WHERE id = auth.uid();
$function$;

-- =====================================================
-- 2. DISCUSSION FUNCTIONS
-- =====================================================

-- creates a new discussion thread
CREATE OR REPLACE FUNCTION public.create_discussion_thread(
    p_title TEXT,
    p_body TEXT DEFAULT NULL,
    p_subject_id UUID DEFAULT NULL,
    p_department_id UUID DEFAULT NULL,
    p_category TEXT DEFAULT 'general',
    p_is_staff_only BOOLEAN DEFAULT FALSE
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
    new_id UUID;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Authentication required'
            USING ERRCODE = 'P0001';
    END IF;

    INSERT INTO public.discussion_threads (
        title, body, subject_id, department_id,
        user_id, category, is_staff_only
    ) VALUES (
        p_title, p_body, p_subject_id, p_department_id,
        auth.uid(), p_category, p_is_staff_only
    )
    RETURNING id INTO new_id;

    RETURN new_id;
END;
$function$;

-- replies to a thread (checks if locked first)
CREATE OR REPLACE FUNCTION public.reply_to_thread(
    p_thread_id UUID,
    p_body TEXT,
    p_parent_reply_id UUID DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
    new_id UUID;
    thread_locked BOOLEAN;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Authentication required'
            USING ERRCODE = 'P0001';
    END IF;

    -- check if thread is locked
    SELECT is_locked INTO thread_locked
    FROM public.discussion_threads
    WHERE id = p_thread_id;

    IF thread_locked IS NULL THEN
        RAISE EXCEPTION 'Thread not found'
            USING ERRCODE = 'P0002';
    END IF;

    IF thread_locked THEN
        RAISE EXCEPTION 'This thread is locked and cannot receive new replies'
            USING ERRCODE = 'P0001';
    END IF;

    INSERT INTO public.discussion_replies (
        thread_id, user_id, parent_reply_id, body
    ) VALUES (
        p_thread_id, auth.uid(), p_parent_reply_id, p_body
    )
    RETURNING id INTO new_id;

    RETURN new_id;
END;
$function$;

-- marks or unmarks a reply as the staff answer
CREATE OR REPLACE FUNCTION public.mark_staff_answer(
    p_reply_id UUID,
    p_is_staff_answer BOOLEAN DEFAULT TRUE
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
BEGIN
    IF NOT public.is_faculty() THEN
        RAISE EXCEPTION 'Only faculty can mark staff answers'
            USING ERRCODE = 'P0001';
    END IF;

    UPDATE public.discussion_replies
    SET is_staff_answer = p_is_staff_answer
    WHERE id = p_reply_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Reply not found'
            USING ERRCODE = 'P0002';
    END IF;
END;
$function$;

-- pins or unpins a thread (faculty/admin only)
CREATE OR REPLACE FUNCTION public.pin_thread(
    p_thread_id UUID,
    p_is_pinned BOOLEAN DEFAULT TRUE
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
BEGIN
    IF NOT public.is_faculty() THEN
        RAISE EXCEPTION 'Only faculty can pin threads'
            USING ERRCODE = 'P0001';
    END IF;

    UPDATE public.discussion_threads
    SET is_pinned = p_is_pinned
    WHERE id = p_thread_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Thread not found'
            USING ERRCODE = 'P0002';
    END IF;
END;
$function$;

-- locks or unlocks a thread (faculty/admin only)
CREATE OR REPLACE FUNCTION public.lock_thread(
    p_thread_id UUID,
    p_is_locked BOOLEAN DEFAULT TRUE
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
BEGIN
    IF NOT public.is_faculty() THEN
        RAISE EXCEPTION 'Only faculty can lock threads'
            USING ERRCODE = 'P0001';
    END IF;

    UPDATE public.discussion_threads
    SET is_locked = p_is_locked
    WHERE id = p_thread_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Thread not found'
            USING ERRCODE = 'P0002';
    END IF;
END;
$function$;

-- =====================================================
-- 3. IAT & GRADES FUNCTIONS
-- =====================================================

-- creates an IAT exam schedule (faculty/admin only)
CREATE OR REPLACE FUNCTION public.create_iat_schedule(
    p_department_id UUID,
    p_semester INTEGER,
    p_iat_number INTEGER,
    p_subject_id UUID,
    p_exam_date DATE,
    p_start_time TIME,
    p_end_time TIME,
    p_room_number TEXT DEFAULT NULL,
    p_invigilator_id UUID DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
    new_id UUID;
BEGIN
    IF NOT public.is_faculty() THEN
        RAISE EXCEPTION 'Only faculty can create IAT schedules'
            USING ERRCODE = 'P0001';
    END IF;

    IF p_iat_number NOT BETWEEN 1 AND 3 THEN
        RAISE EXCEPTION 'IAT number must be 1, 2, or 3'
            USING ERRCODE = 'P0002';
    END IF;

    IF p_start_time >= p_end_time THEN
        RAISE EXCEPTION 'End time must be after start time'
            USING ERRCODE = 'P0002';
    END IF;

    INSERT INTO public.iat_schedules (
        department_id, semester, iat_number, subject_id,
        exam_date, start_time, end_time,
        room_number, invigilator_id, created_by
    ) VALUES (
        p_department_id, p_semester, p_iat_number, p_subject_id,
        p_exam_date, p_start_time, p_end_time,
        p_room_number, p_invigilator_id, auth.uid()
    )
    RETURNING id INTO new_id;

    RETURN new_id;
END;
$function$;

-- posts IAT marks for a single student (upsert on conflict)
CREATE OR REPLACE FUNCTION public.post_iat_marks(
    p_student_id UUID,
    p_subject_id UUID,
    p_iat_number INTEGER,
    p_marks_obtained NUMERIC(5,2),
    p_max_marks NUMERIC(5,2) DEFAULT 100
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
    result_id UUID;
BEGIN
    IF NOT public.is_faculty() THEN
        RAISE EXCEPTION 'Only faculty can post marks'
            USING ERRCODE = 'P0001';
    END IF;

    IF p_iat_number NOT BETWEEN 1 AND 3 THEN
        RAISE EXCEPTION 'IAT number must be 1, 2, or 3'
            USING ERRCODE = 'P0002';
    END IF;

    IF p_marks_obtained < 0 OR p_marks_obtained > p_max_marks THEN
        RAISE EXCEPTION 'Marks must be between 0 and %', p_max_marks
            USING ERRCODE = 'P0002';
    END IF;

    INSERT INTO public.iat_marks (
        student_id, subject_id, iat_number,
        marks_obtained, max_marks, posted_by
    ) VALUES (
        p_student_id, p_subject_id, p_iat_number,
        p_marks_obtained, p_max_marks, auth.uid()
    )
    ON CONFLICT (student_id, subject_id, iat_number)
    DO UPDATE SET
        marks_obtained = EXCLUDED.marks_obtained,
        max_marks = EXCLUDED.max_marks,
        posted_by = EXCLUDED.posted_by,
        posted_at = now()
    RETURNING id INTO result_id;

    RETURN result_id;
END;
$function$;

-- batch upsert IAT marks for multiple students
-- marks is a JSONB array of objects: [{student_id, marks_obtained, max_marks}, ...]
CREATE OR REPLACE FUNCTION public.bulk_post_iat_marks(
    p_subject_id UUID,
    p_iat_number INTEGER,
    p_marks JSONB
)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
    mark JSONB;
    inserted_count INTEGER := 0;
BEGIN
    IF NOT public.is_faculty() THEN
        RAISE EXCEPTION 'Only faculty can post marks'
            USING ERRCODE = 'P0001';
    END IF;

    IF p_iat_number NOT BETWEEN 1 AND 3 THEN
        RAISE EXCEPTION 'IAT number must be 1, 2, or 3'
            USING ERRCODE = 'P0002';
    END IF;

    FOR mark IN SELECT * FROM jsonb_array_elements(p_marks)
    LOOP
        INSERT INTO public.iat_marks (
            student_id, subject_id, iat_number,
            marks_obtained, max_marks, posted_by
        ) VALUES (
            (mark->>'student_id')::UUID,
            p_subject_id,
            p_iat_number,
            (mark->>'marks_obtained')::NUMERIC(5,2),
            COALESCE((mark->>'max_marks')::NUMERIC(5,2), 100),
            auth.uid()
        )
        ON CONFLICT (student_id, subject_id, iat_number)
        DO UPDATE SET
            marks_obtained = EXCLUDED.marks_obtained,
            max_marks = EXCLUDED.max_marks,
            posted_by = EXCLUDED.posted_by,
            posted_at = now();

        inserted_count := inserted_count + 1;
    END LOOP;

    RETURN inserted_count;
END;
$function$;

-- publishes semester grades for a subject (faculty/admin only)
CREATE OR REPLACE FUNCTION public.publish_grades(
    p_subject_id UUID,
    p_semester INTEGER
)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
    updated_count INTEGER;
BEGIN
    IF NOT public.is_faculty() THEN
        RAISE EXCEPTION 'Only faculty can publish grades'
            USING ERRCODE = 'P0001';
    END IF;

    UPDATE public.semester_grades
    SET is_published = TRUE,
        published_by = auth.uid(),
        published_at = now()
    WHERE subject_id = p_subject_id
      AND semester = p_semester
      AND is_published = FALSE;

    GET DIAGNOSTICS updated_count = ROW_COUNT;
    RETURN updated_count;
END;
$function$;

-- calculates and stores SGPA/CGPA for a student
CREATE OR REPLACE FUNCTION public.calculate_cgpa(p_student_id UUID)
RETURNS TABLE(
    semester INTEGER,
    sgpa NUMERIC(3,2),
    cgpa NUMERIC(3,2),
    total_credits INTEGER
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
    sem_rec RECORD;
    cumulative_credits INTEGER := 0;
    cumulative_points NUMERIC(8,2) := 0;
    sgpa_val NUMERIC(3,2);
    cgpa_val NUMERIC(3,2);
    sem_credits INTEGER;
    sem_points NUMERIC(8,2);
BEGIN
    FOR sem_rec IN
        SELECT DISTINCT sg.semester
        FROM public.semester_grades sg
        WHERE sg.student_id = p_student_id
          AND sg.is_published = TRUE
          AND sg.grade_points IS NOT NULL
        ORDER BY sg.semester
    LOOP
        SELECT
            count(*),
            COALESCE(sum(grade_points), 0)
        INTO sem_credits, sem_points
        FROM public.semester_grades
        WHERE student_id = p_student_id
          AND semester = sem_rec.semester
          AND is_published = TRUE
          AND grade_points IS NOT NULL;

        IF sem_credits > 0 THEN
            sgpa_val := sem_points / sem_credits;
        ELSE
            sgpa_val := 0;
        END IF;

        cumulative_credits := cumulative_credits + sem_credits;
        cumulative_points := cumulative_points + sem_points;

        IF cumulative_credits > 0 THEN
            cgpa_val := cumulative_points / cumulative_credits;
        ELSE
            cgpa_val := 0;
        END IF;

        -- upsert cgpa_records
        INSERT INTO public.cgpa_records (
            student_id, semester, sgpa, cgpa, total_credits
        ) VALUES (
            p_student_id, sem_rec.semester, sgpa_val, cgpa_val, cumulative_credits
        )
        ON CONFLICT (student_id, semester)
        DO UPDATE SET
            sgpa = EXCLUDED.sgpa,
            cgpa = EXCLUDED.cgpa,
            total_credits = EXCLUDED.total_credits,
            calculated_at = now();

        -- return the row
        semester := sem_rec.semester;
        sgpa := sgpa_val;
        cgpa := cgpa_val;
        total_credits := cumulative_credits;
        RETURN NEXT;
    END LOOP;
END;
$function$;

-- =====================================================
-- 4. NOTE VERSIONING
-- =====================================================

-- creates a new version of a note (auto-increments version number)
CREATE OR REPLACE FUNCTION public.create_note_version(
    p_note_id UUID,
    p_title TEXT DEFAULT NULL,
    p_description TEXT DEFAULT NULL,
    p_file_url TEXT DEFAULT NULL,
    p_file_type TEXT DEFAULT NULL,
    p_file_size BIGINT DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
    new_version INTEGER;
    new_id UUID;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Authentication required'
            USING ERRCODE = 'P0001';
    END IF;

    -- get the next version number
    SELECT COALESCE(max(version), 0) + 1
    INTO new_version
    FROM public.note_versions
    WHERE note_id = p_note_id;

    INSERT INTO public.note_versions (
        note_id, version, title, description,
        file_url, file_type, file_size, uploaded_by
    ) VALUES (
        p_note_id, new_version, p_title, p_description,
        p_file_url, p_file_type, p_file_size, auth.uid()
    )
    RETURNING id INTO new_id;

    -- update the parent note's version pointer and metadata
    UPDATE public.notes
    SET version = new_version,
        file_url = COALESCE(p_file_url, file_url),
        file_type = COALESCE(p_file_type, file_type),
        file_size = COALESCE(p_file_size, file_size)
    WHERE id = p_note_id;

    RETURN new_id;
END;
$function$;

-- =====================================================
-- 5. ATTENDANCE FUNCTIONS
-- =====================================================

-- submits attendance with GPS selfie; calculates geofence distance
CREATE OR REPLACE FUNCTION public.submit_attendance(
    p_session_id UUID,
    p_latitude DECIMAL(10,8),
    p_longitude DECIMAL(11,8),
    p_selfie_url TEXT,
    p_selfie_timestamp TIMESTAMPTZ
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
    v_id UUID;
    v_location_lat DECIMAL(10,8);
    v_location_lon DECIMAL(11,8);
    v_radius INTEGER;
    v_distance NUMERIC;
    v_is_within BOOLEAN;
    v_subject_id UUID;
    v_department_id UUID;
    v_session_active BOOLEAN;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Authentication required'
            USING ERRCODE = 'P0001';
    END IF;

    -- verify session exists and is active
    SELECT subject_id, department_id, is_active
    INTO v_subject_id, v_department_id, v_session_active
    FROM public.attendance_sessions
    WHERE id = p_session_id;

    IF v_subject_id IS NULL THEN
        RAISE EXCEPTION 'Attendance session not found'
            USING ERRCODE = 'P0002';
    END IF;

    IF NOT v_session_active THEN
        RAISE EXCEPTION 'This attendance session is no longer active'
            USING ERRCODE = 'P0001';
    END IF;

    -- get the location geofence if the session has one
    SELECT al.latitude, al.longitude, al.radius_meters
    INTO v_location_lat, v_location_lon, v_radius
    FROM public.attendance_sessions s
    JOIN public.attendance_locations al ON al.id = s.location_id
    WHERE s.id = p_session_id;

    -- calculate Haversine distance if location is set
    IF v_location_lat IS NOT NULL AND v_location_lon IS NOT NULL THEN
        v_distance := (
            6371000 * acos(
                cos(radians(v_location_lat))
                * cos(radians(p_latitude))
                * cos(radians(p_longitude) - radians(v_location_lon))
                + sin(radians(v_location_lat))
                * sin(radians(p_latitude))
            )
        )::INTEGER;

        v_is_within := v_distance <= COALESCE(v_radius, 50);
    ELSE
        v_distance := NULL;
        v_is_within := TRUE;
    END IF;

    INSERT INTO public.attendance_records (
        student_id, subject_id, department_id, session_id,
        latitude, longitude, selfie_url, selfie_timestamp,
        distance_meters, is_within_geofence, status
    ) VALUES (
        auth.uid(), v_subject_id, v_department_id, p_session_id,
        p_latitude, p_longitude, p_selfie_url, p_selfie_timestamp,
        v_distance::INTEGER, v_is_within,
        CASE WHEN v_is_within THEN 'verified' ELSE 'rejected' END
    )
    RETURNING id INTO v_id;

    RETURN v_id;
END;
$function$;

-- returns attendance stats for a student in a subject
CREATE OR REPLACE FUNCTION public.get_attendance_stats(
    p_student_id UUID,
    p_subject_id UUID,
    p_department_id UUID DEFAULT NULL
)
RETURNS TABLE(
    total_sessions BIGINT,
    present_count BIGINT,
    absent_count BIGINT,
    late_count BIGINT,
    percentage NUMERIC(5,2)
)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $function$
SELECT
    count(DISTINCT s.id) AS total_sessions,
    count(DISTINCT CASE WHEN ar.status IN ('verified','pending') THEN ar.id END) AS present_count,
    count(DISTINCT CASE WHEN ar.id IS NULL THEN s.id END) AS absent_count,
    count(DISTINCT CASE WHEN ar.status = 'late' THEN ar.id END) AS late_count,
    CASE
        WHEN count(DISTINCT s.id) = 0 THEN 0
        ELSE round(
            count(DISTINCT CASE WHEN ar.status IN ('verified','pending') THEN ar.id END)::NUMERIC
            / count(DISTINCT s.id) * 100,
            2
        )
    END AS percentage
FROM public.attendance_sessions s
LEFT JOIN public.attendance_records ar
    ON ar.session_id = s.id
    AND ar.student_id = p_student_id
    AND ar.subject_id = p_subject_id
WHERE s.subject_id = p_subject_id
  AND (p_department_id IS NULL OR s.department_id = p_department_id);
$function$;

-- =====================================================
-- 6. MENTORING FUNCTIONS
-- =====================================================

-- creates a mentoring request from a student to a mentor
CREATE OR REPLACE FUNCTION public.request_mentoring(
    p_mentor_id UUID,
    p_topic TEXT,
    p_subject_id UUID DEFAULT NULL,
    p_description TEXT DEFAULT NULL,
    p_preferred_date TIMESTAMPTZ DEFAULT NULL,
    p_duration_mins INTEGER DEFAULT 30
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
    new_id UUID;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Authentication required'
            USING ERRCODE = 'P0001';
    END IF;

    -- students cannot mentor themselves
    IF p_mentor_id = auth.uid() THEN
        RAISE EXCEPTION 'Cannot request mentoring from yourself'
            USING ERRCODE = 'P0002';
    END IF;

    INSERT INTO public.mentoring_requests (
        student_id, mentor_id, subject_id, topic,
        description, preferred_date, duration_mins
    ) VALUES (
        auth.uid(), p_mentor_id, p_subject_id, p_topic,
        p_description, p_preferred_date, p_duration_mins
    )
    RETURNING id INTO new_id;

    RETURN new_id;
END;
$function$;

-- updates a mentoring request's status (mentor or admin only)
CREATE OR REPLACE FUNCTION public.update_mentoring_status(
    p_request_id UUID,
    p_new_status TEXT
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
    v_mentor_id UUID;
    v_student_id UUID;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Authentication required'
            USING ERRCODE = 'P0001';
    END IF;

    IF p_new_status NOT IN ('pending','accepted','rejected','completed','cancelled') THEN
        RAISE EXCEPTION 'Invalid status: %', p_new_status
            USING ERRCODE = 'P0002';
    END IF;

    SELECT mentor_id, student_id INTO v_mentor_id, v_student_id
    FROM public.mentoring_requests
    WHERE id = p_request_id;

    IF v_mentor_id IS NULL THEN
        RAISE EXCEPTION 'Mentoring request not found'
            USING ERRCODE = 'P0002';
    END IF;

    -- only the mentor, the student (for cancel), or an admin can update
    IF auth.uid() <> v_mentor_id
       AND auth.uid() <> v_student_id
       AND NOT public.is_admin()
    THEN
        RAISE EXCEPTION 'Only the mentor, student, or admin can update this request'
            USING ERRCODE = 'P0001';
    END IF;

    -- students can only cancel
    IF auth.uid() <> v_mentor_id
       AND NOT public.is_admin()
       AND p_new_status <> 'cancelled'
    THEN
        RAISE EXCEPTION 'Students can only cancel mentoring requests'
            USING ERRCODE = 'P0001';
    END IF;

    UPDATE public.mentoring_requests
    SET status = p_new_status
    WHERE id = p_request_id;
END;
$function$;

-- =====================================================
-- 7. PLACEMENT FUNCTIONS
-- =====================================================

-- applies to a placement drive
CREATE OR REPLACE FUNCTION public.apply_to_drive(
    p_drive_id UUID,
    p_resume_url TEXT DEFAULT NULL,
    p_cover_letter TEXT DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
    new_id UUID;
    v_deadline TIMESTAMPTZ;
    v_max_students INTEGER;
    v_current_count INTEGER;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Authentication required'
            USING ERRCODE = 'P0001';
    END IF;

    -- check registration deadline
    SELECT registration_deadline, max_students
    INTO v_deadline, v_max_students
    FROM public.placement_drives
    WHERE id = p_drive_id;

    IF v_deadline IS NULL THEN
        RAISE EXCEPTION 'Placement drive not found'
            USING ERRCODE = 'P0002';
    END IF;

    IF v_deadline < now() THEN
        RAISE EXCEPTION 'Registration deadline has passed'
            USING ERRCODE = 'P0001';
    END IF;

    -- check max students cap
    IF v_max_students IS NOT NULL THEN
        SELECT count(*) INTO v_current_count
        FROM public.placement_applications
        WHERE drive_id = p_drive_id;

        IF v_current_count >= v_max_students THEN
            RAISE EXCEPTION 'This drive has reached maximum student capacity'
                USING ERRCODE = 'P0001';
        END IF;
    END IF;

    INSERT INTO public.placement_applications (
        student_id, drive_id, resume_url, cover_letter
    ) VALUES (
        auth.uid(), p_drive_id, p_resume_url, p_cover_letter
    )
    RETURNING id INTO new_id;

    RETURN new_id;
END;
$function$;

-- updates a placement application's status (faculty/admin only)
CREATE OR REPLACE FUNCTION public.update_application_status(
    p_application_id UUID,
    p_new_status TEXT
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
BEGIN
    IF NOT public.is_faculty() THEN
        RAISE EXCEPTION 'Only faculty can update application status'
            USING ERRCODE = 'P0001';
    END IF;

    IF p_new_status NOT IN ('applied','shortlisted','interviewed','selected','rejected','withdrawn') THEN
        RAISE EXCEPTION 'Invalid status: %', p_new_status
            USING ERRCODE = 'P0002';
    END IF;

    UPDATE public.placement_applications
    SET status = p_new_status
    WHERE id = p_application_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Application not found'
            USING ERRCODE = 'P0002';
    END IF;
END;
$function$;

-- records a placement result
CREATE OR REPLACE FUNCTION public.record_placement_result(
    p_application_id UUID,
    p_student_id UUID,
    p_company_id UUID,
    p_role_offered TEXT DEFAULT NULL,
    p_ctc_offered NUMERIC(10,2) DEFAULT NULL,
    p_joining_date DATE DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
    new_id UUID;
BEGIN
    IF NOT public.is_faculty() THEN
        RAISE EXCEPTION 'Only faculty can record placement results'
            USING ERRCODE = 'P0001';
    END IF;

    INSERT INTO public.placement_results (
        application_id, student_id, company_id,
        role_offered, ctc_offered, joining_date
    ) VALUES (
        p_application_id, p_student_id, p_company_id,
        p_role_offered, p_ctc_offered, p_joining_date
    )
    RETURNING id INTO new_id;

    RETURN new_id;
END;
$function$;

-- =====================================================
-- 8. LAB FUNCTIONS
-- =====================================================

-- creates a lab session (lab coordinator or faculty only)
CREATE OR REPLACE FUNCTION public.create_lab_session(
    p_subject_id UUID,
    p_lab_number TEXT,
    p_session_date DATE,
    p_start_time TIME,
    p_end_time TIME,
    p_experiment_name TEXT DEFAULT NULL,
    p_experiment_description TEXT DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
    new_id UUID;
BEGIN
    IF NOT public.is_faculty() THEN
        RAISE EXCEPTION 'Only faculty can create lab sessions'
            USING ERRCODE = 'P0001';
    END IF;

    IF p_start_time >= p_end_time THEN
        RAISE EXCEPTION 'End time must be after start time'
            USING ERRCODE = 'P0002';
    END IF;

    INSERT INTO public.lab_sessions (
        subject_id, lab_coordinator_id, lab_number,
        session_date, start_time, end_time,
        experiment_name, experiment_description
    ) VALUES (
        p_subject_id, auth.uid(), p_lab_number,
        p_session_date, p_start_time, p_end_time,
        p_experiment_name, p_experiment_description
    )
    RETURNING id INTO new_id;

    RETURN new_id;
END;
$function$;

-- marks or updates a student's lab attendance (upsert)
CREATE OR REPLACE FUNCTION public.mark_lab_attendance(
    p_lab_session_id UUID,
    p_student_id UUID,
    p_is_present BOOLEAN DEFAULT TRUE,
    p_submission_url TEXT DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
    result_id UUID;
BEGIN
    IF NOT public.is_faculty() THEN
        RAISE EXCEPTION 'Only faculty can mark lab attendance'
            USING ERRCODE = 'P0001';
    END IF;

    INSERT INTO public.lab_attendance (
        lab_session_id, student_id, is_present,
        submission_url, submitted_at
    ) VALUES (
        p_lab_session_id, p_student_id, p_is_present,
        p_submission_url,
        CASE WHEN p_is_present THEN now() ELSE NULL END
    )
    ON CONFLICT (lab_session_id, student_id)
    DO UPDATE SET
        is_present = EXCLUDED.is_present,
        submission_url = COALESCE(EXCLUDED.submission_url, lab_attendance.submission_url),
        submitted_at = CASE
            WHEN EXCLUDED.is_present THEN now()
            ELSE lab_attendance.submitted_at
        END
    RETURNING id INTO result_id;

    RETURN result_id;
END;
$function$;

-- grades a lab submission
CREATE OR REPLACE FUNCTION public.grade_lab_submission(
    p_lab_attendance_id UUID,
    p_grade TEXT
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
BEGIN
    IF NOT public.is_faculty() THEN
        RAISE EXCEPTION 'Only faculty can grade lab submissions'
            USING ERRCODE = 'P0001';
    END IF;

    UPDATE public.lab_attendance
    SET grade = p_grade,
        graded_by = auth.uid()
    WHERE id = p_lab_attendance_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Lab attendance record not found'
            USING ERRCODE = 'P0002';
    END IF;
END;
$function$;

-- =====================================================
-- 8.5 TOUCH UPDATED_AT HELPER
-- =====================================================

-- updates the updated_at column to the current timestamp
CREATE OR REPLACE FUNCTION public.touch_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $function$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$function$;

-- =====================================================
-- 9. updated_at TRIGGERS
-- Apply touch_updated_at() to all new tables that have
-- an updated_at column.
-- =====================================================

DROP TRIGGER IF EXISTS discussion_threads_touch_updated_at ON public.discussion_threads;
CREATE TRIGGER discussion_threads_touch_updated_at
BEFORE UPDATE ON public.discussion_threads
FOR EACH ROW
EXECUTE FUNCTION public.touch_updated_at();

DROP TRIGGER IF EXISTS discussion_replies_touch_updated_at ON public.discussion_replies;
CREATE TRIGGER discussion_replies_touch_updated_at
BEFORE UPDATE ON public.discussion_replies
FOR EACH ROW
EXECUTE FUNCTION public.touch_updated_at();

DROP TRIGGER IF EXISTS ai_chat_sessions_touch_updated_at ON public.ai_chat_sessions;
CREATE TRIGGER ai_chat_sessions_touch_updated_at
BEFORE UPDATE ON public.ai_chat_sessions
FOR EACH ROW
EXECUTE FUNCTION public.touch_updated_at();

DROP TRIGGER IF EXISTS mentoring_requests_touch_updated_at ON public.mentoring_requests;
CREATE TRIGGER mentoring_requests_touch_updated_at
BEFORE UPDATE ON public.mentoring_requests
FOR EACH ROW
EXECUTE FUNCTION public.touch_updated_at();

DROP TRIGGER IF EXISTS placement_applications_touch_updated_at ON public.placement_applications;
CREATE TRIGGER placement_applications_touch_updated_at
BEFORE UPDATE ON public.placement_applications
FOR EACH ROW
EXECUTE FUNCTION public.touch_updated_at();

-- =====================================================
-- 10. GRANTs
-- Grant EXECUTE on all new functions to authenticated role.
-- =====================================================

-- Role helpers
GRANT EXECUTE ON FUNCTION public.has_role(TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_user_role() TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_user_department() TO authenticated;

-- Discussion functions
GRANT EXECUTE ON FUNCTION public.create_discussion_thread(TEXT, TEXT, UUID, UUID, TEXT, BOOLEAN) TO authenticated;
GRANT EXECUTE ON FUNCTION public.reply_to_thread(UUID, TEXT, UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.mark_staff_answer(UUID, BOOLEAN) TO authenticated;
GRANT EXECUTE ON FUNCTION public.pin_thread(UUID, BOOLEAN) TO authenticated;
GRANT EXECUTE ON FUNCTION public.lock_thread(UUID, BOOLEAN) TO authenticated;

-- IAT & Grades functions
GRANT EXECUTE ON FUNCTION public.create_iat_schedule(UUID, INTEGER, INTEGER, UUID, DATE, TIME, TIME, TEXT, UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.post_iat_marks(UUID, UUID, INTEGER, NUMERIC, NUMERIC) TO authenticated;
GRANT EXECUTE ON FUNCTION public.bulk_post_iat_marks(UUID, INTEGER, JSONB) TO authenticated;
GRANT EXECUTE ON FUNCTION public.publish_grades(UUID, INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION public.calculate_cgpa(UUID) TO authenticated;

-- Note versioning
GRANT EXECUTE ON FUNCTION public.create_note_version(UUID, TEXT, TEXT, TEXT, TEXT, BIGINT) TO authenticated;

-- Attendance functions
GRANT EXECUTE ON FUNCTION public.submit_attendance(UUID, DECIMAL, DECIMAL, TEXT, TIMESTAMPTZ) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_attendance_stats(UUID, UUID, UUID) TO authenticated;

-- Mentoring functions
GRANT EXECUTE ON FUNCTION public.request_mentoring(UUID, TEXT, UUID, TEXT, TIMESTAMPTZ, INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION public.update_mentoring_status(UUID, TEXT) TO authenticated;

-- Placement functions
GRANT EXECUTE ON FUNCTION public.apply_to_drive(UUID, TEXT, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.update_application_status(UUID, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.record_placement_result(UUID, UUID, UUID, TEXT, NUMERIC, DATE) TO authenticated;

-- Lab functions
GRANT EXECUTE ON FUNCTION public.create_lab_session(UUID, TEXT, DATE, TIME, TIME, TEXT, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.mark_lab_attendance(UUID, UUID, BOOLEAN, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.grade_lab_submission(UUID, TEXT) TO authenticated;

-- =====================================================
-- END OF PART 9
-- =====================================================
