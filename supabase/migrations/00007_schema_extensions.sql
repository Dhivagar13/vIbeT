-- =====================================================
-- vIbeT College Platform
-- PART 7 - Schema Extensions
-- Run AFTER Part 6
-- Adds: role expansion, profile enhancements, discussion
-- forum, IAT/grades/CGPA, notes versioning, AI chat,
-- mentoring, attendance with GPS, placement module, lab module.
-- =====================================================

-- =====================================================
-- 1. ROLE EXPANSION
-- =====================================================

ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_role_check;

ALTER TABLE public.profiles ADD CONSTRAINT profiles_role_check
    CHECK (role IN (
        'student','faculty','admin','hod','assistant_hod',
        'exam_cell_coordinator','lab_coordinator','placement_coordinator'
    ));

-- =====================================================
-- 2. PROFILE ENHANCEMENTS
-- =====================================================

ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS domain TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS interests TEXT[];
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS core_programming_language TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS github_url TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS linkedin_url TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS roll_number TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS parent_contact TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS specialization TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS employee_id TEXT;

-- Unique constraints (skip if they already exist)
DO $block$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'profiles_roll_number_unique'
          AND conrelid = 'public.profiles'::regclass
    ) THEN
        ALTER TABLE public.profiles
            ADD CONSTRAINT profiles_roll_number_unique UNIQUE (roll_number);
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'profiles_employee_id_unique'
          AND conrelid = 'public.profiles'::regclass
    ) THEN
        ALTER TABLE public.profiles
            ADD CONSTRAINT profiles_employee_id_unique UNIQUE (employee_id);
    END IF;
END $block$;

-- =====================================================
-- 3. DISCUSSION FORUM
-- =====================================================

CREATE TABLE IF NOT EXISTS public.discussion_threads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    subject_id UUID REFERENCES public.subjects(id) ON DELETE SET NULL,
    department_id UUID REFERENCES public.departments(id) ON DELETE SET NULL,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    body TEXT,
    category TEXT NOT NULL DEFAULT 'general',
    is_pinned BOOLEAN DEFAULT FALSE,
    is_locked BOOLEAN DEFAULT FALSE,
    is_staff_only BOOLEAN DEFAULT FALSE,
    view_count INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.discussion_replies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    thread_id UUID REFERENCES public.discussion_threads(id) ON DELETE CASCADE,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    parent_reply_id UUID REFERENCES public.discussion_replies(id) ON DELETE CASCADE,
    body TEXT NOT NULL,
    is_staff_answer BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- =====================================================
-- 4. IAT SCHEDULE, MARKS, GRADES & CGPA
-- =====================================================

CREATE TABLE IF NOT EXISTS public.iat_schedules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    department_id UUID REFERENCES public.departments(id) ON DELETE CASCADE,
    semester INTEGER NOT NULL,
    iat_number INTEGER CHECK (iat_number BETWEEN 1 AND 3),
    subject_id UUID REFERENCES public.subjects(id) ON DELETE CASCADE,
    exam_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    room_number TEXT,
    invigilator_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_by UUID REFERENCES public.profiles(id),
    is_published BOOLEAN DEFAULT FALSE,
    published_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(department_id, semester, iat_number, subject_id)
);

CREATE TABLE IF NOT EXISTS public.iat_marks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    subject_id UUID REFERENCES public.subjects(id) ON DELETE CASCADE,
    iat_number INTEGER CHECK (iat_number BETWEEN 1 AND 3),
    marks_obtained NUMERIC(5,2),
    max_marks NUMERIC(5,2) DEFAULT 100,
    iat_schedule_id UUID REFERENCES public.iat_schedules(id) ON DELETE SET NULL,
    posted_by UUID REFERENCES public.profiles(id),
    posted_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(student_id, subject_id, iat_number)
);

CREATE TABLE IF NOT EXISTS public.semester_grades (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    subject_id UUID REFERENCES public.subjects(id) ON DELETE CASCADE,
    semester INTEGER NOT NULL,
    iat1_marks NUMERIC(5,2),
    iat2_marks NUMERIC(5,2),
    iat3_marks NUMERIC(5,2),
    internal_avg NUMERIC(5,2) GENERATED ALWAYS AS (
        (COALESCE(iat1_marks,0) + COALESCE(iat2_marks,0) + COALESCE(iat3_marks,0)) / 3
    ) STORED,
    external_marks NUMERIC(5,2),
    total_marks NUMERIC(5,2),
    grade TEXT CHECK (grade IN ('S','A','B','C','D','E','F')),
    grade_points NUMERIC(3,2),
    is_published BOOLEAN DEFAULT FALSE,
    published_by UUID REFERENCES public.profiles(id),
    published_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(student_id, subject_id, semester)
);

CREATE TABLE IF NOT EXISTS public.cgpa_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    semester INTEGER NOT NULL,
    sgpa NUMERIC(3,2),
    cgpa NUMERIC(3,2),
    total_credits INTEGER,
    calculated_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(student_id, semester)
);
-- =====================================================
-- 5. NOTES VERSIONING
-- =====================================================

ALTER TABLE public.notes ADD COLUMN IF NOT EXISTS file_type TEXT;
ALTER TABLE public.notes ADD COLUMN IF NOT EXISTS file_size BIGINT;
ALTER TABLE public.notes ADD COLUMN IF NOT EXISTS version INTEGER DEFAULT 1;
ALTER TABLE public.notes ADD COLUMN IF NOT EXISTS is_public BOOLEAN DEFAULT FALSE;

CREATE TABLE IF NOT EXISTS public.note_versions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    note_id UUID REFERENCES public.notes(id) ON DELETE CASCADE,
    version INTEGER NOT NULL,
    title TEXT,
    description TEXT,
    file_url TEXT,
    file_type TEXT,
    file_size BIGINT,
    uploaded_by UUID REFERENCES public.profiles(id),
    created_at TIMESTAMPTZ DEFAULT now()
);

-- =====================================================
-- 6. AI CHAT (OpenRouter)
-- =====================================================

CREATE TABLE IF NOT EXISTS public.ai_chat_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    subject_id UUID REFERENCES public.subjects(id) ON DELETE SET NULL,
    title TEXT,
    model_used TEXT DEFAULT 'openrouter/gpt-4o-mini',
    system_prompt TEXT,
    total_tokens INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.ai_chat_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID REFERENCES public.ai_chat_sessions(id) ON DELETE CASCADE,
    role TEXT CHECK (role IN ('user','assistant','system')),
    content TEXT NOT NULL,
    tokens_used INTEGER,
    model_used TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.ai_models (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    model_id TEXT UNIQUE NOT NULL,
    display_name TEXT NOT NULL,
    description TEXT,
    max_tokens INTEGER,
    cost_per_1k_tokens NUMERIC(10,6),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- =====================================================
-- 7. MENTORING
-- =====================================================

CREATE TABLE IF NOT EXISTS public.mentoring_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    mentor_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    subject_id UUID REFERENCES public.subjects(id) ON DELETE SET NULL,
    topic TEXT NOT NULL,
    description TEXT,
    preferred_date TIMESTAMPTZ,
    duration_mins INTEGER DEFAULT 30,
    status TEXT DEFAULT 'pending'
        CHECK (status IN ('pending','accepted','rejected','completed','cancelled')),
    chat_room_id UUID,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.mentoring_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    request_id UUID REFERENCES public.mentoring_requests(id) ON DELETE CASCADE,
    scheduled_at TIMESTAMPTZ NOT NULL,
    duration_mins INTEGER,
    status TEXT DEFAULT 'scheduled'
        CHECK (status IN ('scheduled','in_progress','completed','cancelled')),
    mentor_notes TEXT,
    student_feedback TEXT,
    rating INTEGER CHECK (rating BETWEEN 1 AND 5),
    created_at TIMESTAMPTZ DEFAULT now()
);
-- =====================================================
-- 8. ATTENDANCE WITH GPS SELFIE
-- =====================================================

CREATE TABLE IF NOT EXISTS public.attendance_locations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    department_id UUID REFERENCES public.departments(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    latitude DECIMAL(10,8) NOT NULL,
    longitude DECIMAL(11,8) NOT NULL,
    radius_meters INTEGER DEFAULT 50,
    is_active BOOLEAN DEFAULT TRUE,
    created_by UUID REFERENCES public.profiles(id),
    created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.attendance_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    subject_id UUID REFERENCES public.subjects(id) ON DELETE CASCADE,
    department_id UUID REFERENCES public.departments(id) ON DELETE CASCADE,
    faculty_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    session_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    location_id UUID REFERENCES public.attendance_locations(id) ON DELETE SET NULL,
    is_lab_session BOOLEAN DEFAULT FALSE,
    lab_number TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    qr_code TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.attendance_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    subject_id UUID REFERENCES public.subjects(id) ON DELETE CASCADE,
    department_id UUID REFERENCES public.departments(id) ON DELETE CASCADE,
    session_id UUID REFERENCES public.attendance_sessions(id) ON DELETE CASCADE,
    location_id UUID REFERENCES public.attendance_locations(id) ON DELETE SET NULL,
    latitude DECIMAL(10,8),
    longitude DECIMAL(11,8),
    selfie_url TEXT NOT NULL,
    selfie_timestamp TIMESTAMPTZ NOT NULL,
    distance_meters INTEGER,
    is_within_geofence BOOLEAN,
    verified_by UUID REFERENCES public.profiles(id),
    verified_at TIMESTAMPTZ,
    status TEXT DEFAULT 'pending'
        CHECK (status IN ('pending','verified','rejected','late')),
    created_at TIMESTAMPTZ DEFAULT now()
);

-- =====================================================
-- 9. PLACEMENT MODULE
-- =====================================================

-- Enhance existing companies table
ALTER TABLE public.companies ADD COLUMN IF NOT EXISTS logo_url TEXT;
ALTER TABLE public.companies ADD COLUMN IF NOT EXISTS website TEXT;
ALTER TABLE public.companies ADD COLUMN IF NOT EXISTS contact_email TEXT;
ALTER TABLE public.companies ADD COLUMN IF NOT EXISTS contact_phone TEXT;
ALTER TABLE public.companies ADD COLUMN IF NOT EXISTS hiring_process TEXT;
ALTER TABLE public.companies ADD COLUMN IF NOT EXISTS ctc_min NUMERIC(10,2);
ALTER TABLE public.companies ADD COLUMN IF NOT EXISTS ctc_max NUMERIC(10,2);
ALTER TABLE public.companies ADD COLUMN IF NOT EXISTS job_roles TEXT[];
ALTER TABLE public.companies ADD COLUMN IF NOT EXISTS eligibility_criteria TEXT;
ALTER TABLE public.companies ADD COLUMN IF NOT EXISTS drive_date DATE;
ALTER TABLE public.companies ADD COLUMN IF NOT EXISTS drive_mode TEXT
    CHECK (drive_mode IN ('on_campus','off_campus','virtual'));
ALTER TABLE public.companies ADD COLUMN IF NOT EXISTS registration_deadline TIMESTAMPTZ;
ALTER TABLE public.companies ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT TRUE;
ALTER TABLE public.companies ADD COLUMN IF NOT EXISTS created_by UUID REFERENCES public.profiles(id);

CREATE TABLE IF NOT EXISTS public.placement_drives (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID REFERENCES public.companies(id) ON DELETE CASCADE,
    department_id UUID REFERENCES public.departments(id) ON DELETE CASCADE,
    drive_date DATE NOT NULL,
    start_time TIME,
    end_time TIME,
    venue TEXT,
    registration_deadline TIMESTAMPTZ,
    eligibility_criteria TEXT,
    max_students INTEGER,
    status TEXT DEFAULT 'scheduled'
        CHECK (status IN ('scheduled','ongoing','completed','cancelled')),
    created_by UUID REFERENCES public.profiles(id),
    created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.placement_applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    drive_id UUID REFERENCES public.placement_drives(id) ON DELETE CASCADE,
    resume_url TEXT,
    cover_letter TEXT,
    status TEXT DEFAULT 'applied'
        CHECK (status IN ('applied','shortlisted','interviewed','selected','rejected','withdrawn')),
    round_status JSONB DEFAULT '{}',
    applied_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(student_id, drive_id)
);

CREATE TABLE IF NOT EXISTS public.placement_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    application_id UUID REFERENCES public.placement_applications(id) ON DELETE CASCADE,
    student_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    company_id UUID REFERENCES public.companies(id) ON DELETE CASCADE,
    role_offered TEXT,
    ctc_offered NUMERIC(10,2),
    joining_date DATE,
    offer_letter_url TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);
-- =====================================================
-- 10. LAB MODULE
-- =====================================================

CREATE TABLE IF NOT EXISTS public.lab_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    subject_id UUID REFERENCES public.subjects(id) ON DELETE CASCADE,
    lab_coordinator_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    lab_number TEXT NOT NULL,
    session_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    experiment_name TEXT,
    experiment_description TEXT,
    required_equipment TEXT[],
    max_students INTEGER,
    status TEXT DEFAULT 'scheduled'
        CHECK (status IN ('scheduled','ongoing','completed','cancelled')),
    created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.lab_attendance (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    lab_session_id UUID REFERENCES public.lab_sessions(id) ON DELETE CASCADE,
    student_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    is_present BOOLEAN DEFAULT FALSE,
    submission_url TEXT,
    graded_by UUID REFERENCES public.profiles(id),
    grade TEXT,
    submitted_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(lab_session_id, student_id)
);

-- =====================================================
-- 11. ENABLE ROW LEVEL SECURITY ON ALL NEW TABLES
-- =====================================================

ALTER TABLE public.discussion_threads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.discussion_replies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.iat_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.iat_marks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.semester_grades ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cgpa_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.note_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_chat_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_models ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mentoring_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mentoring_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.placement_drives ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.placement_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.placement_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lab_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lab_attendance ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- 12. INDEXES FOR PERFORMANCE
-- =====================================================

-- Discussion forum
CREATE INDEX IF NOT EXISTS idx_discussion_threads_department
    ON public.discussion_threads(department_id);
CREATE INDEX IF NOT EXISTS idx_discussion_threads_subject
    ON public.discussion_threads(subject_id);
CREATE INDEX IF NOT EXISTS idx_discussion_threads_user
    ON public.discussion_threads(user_id);
CREATE INDEX IF NOT EXISTS idx_discussion_replies_thread
    ON public.discussion_replies(thread_id);

-- IAT
CREATE INDEX IF NOT EXISTS idx_iat_schedules_department_semester
    ON public.iat_schedules(department_id, semester);
CREATE INDEX IF NOT EXISTS idx_iat_marks_student
    ON public.iat_marks(student_id);
CREATE INDEX IF NOT EXISTS idx_iat_marks_subject
    ON public.iat_marks(subject_id);

-- Grades / CGPA
CREATE INDEX IF NOT EXISTS idx_semester_grades_student
    ON public.semester_grades(student_id);
CREATE INDEX IF NOT EXISTS idx_semester_grades_subject
    ON public.semester_grades(subject_id);
CREATE INDEX IF NOT EXISTS idx_cgpa_records_student
    ON public.cgpa_records(student_id);

-- AI Chat
CREATE INDEX IF NOT EXISTS idx_ai_chat_sessions_user
    ON public.ai_chat_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_ai_chat_messages_session
    ON public.ai_chat_messages(session_id);

-- Mentoring
CREATE INDEX IF NOT EXISTS idx_mentoring_requests_student
    ON public.mentoring_requests(student_id);
CREATE INDEX IF NOT EXISTS idx_mentoring_requests_mentor
    ON public.mentoring_requests(mentor_id);

-- Attendance
CREATE INDEX IF NOT EXISTS idx_attendance_records_student
    ON public.attendance_records(student_id);
CREATE INDEX IF NOT EXISTS idx_attendance_records_session
    ON public.attendance_records(session_id);

-- Placement
CREATE INDEX IF NOT EXISTS idx_placement_applications_student
    ON public.placement_applications(student_id);
CREATE INDEX IF NOT EXISTS idx_placement_applications_drive
    ON public.placement_applications(drive_id);

-- Lab
CREATE INDEX IF NOT EXISTS idx_lab_sessions_coordinator
    ON public.lab_sessions(lab_coordinator_id);
CREATE INDEX IF NOT EXISTS idx_lab_attendance_session
    ON public.lab_attendance(lab_session_id);

-- =====================================================
-- END OF PART 7
-- =====================================================
