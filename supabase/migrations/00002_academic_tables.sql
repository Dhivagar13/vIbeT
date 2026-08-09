-- =====================================================
-- vIbeT College Platform
-- PART 2 - Academic & Placement Tables
-- Run AFTER Part 1.
-- Content tables: id uuid pk, user_id -> profiles(id) (owner),
-- created_at default now(). skills/companies are reference tables
-- (no user_id). RLS is enabled here; policies are added in Part 3.
-- =====================================================

-- =====================================================
-- CLEANUP: drop old helper if it exists from a previous run
-- =====================================================

DROP FUNCTION IF EXISTS public.touch_updated_at() CASCADE;

-- =====================================================
-- NOTES
-- =====================================================

DROP TABLE IF EXISTS public.notes CASCADE;
CREATE TABLE public.notes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    subject_id UUID
        REFERENCES public.subjects(id)
        ON DELETE SET NULL,
    user_id UUID NOT NULL
        REFERENCES public.profiles(id)
        ON DELETE CASCADE,
    title TEXT NOT NULL,
    category TEXT,
    description TEXT,
    file_url TEXT,
    semester INTEGER,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- =====================================================
-- QUESTION PAPERS
-- =====================================================

DROP TABLE IF EXISTS public.question_papers CASCADE;
CREATE TABLE public.question_papers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    subject_id UUID
        REFERENCES public.subjects(id)
        ON DELETE SET NULL,
    user_id UUID NOT NULL
        REFERENCES public.profiles(id)
        ON DELETE CASCADE,
    year INTEGER NOT NULL,
    exam_type TEXT NOT NULL DEFAULT 'University',
    university TEXT,
    file_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- =====================================================
-- ANNOUNCEMENTS
-- =====================================================

DROP TABLE IF EXISTS public.announcements CASCADE;
CREATE TABLE public.announcements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    department_id UUID
        REFERENCES public.departments(id)
        ON DELETE SET NULL,
    user_id UUID NOT NULL
        REFERENCES public.profiles(id)
        ON DELETE CASCADE,
    title TEXT NOT NULL,
    body TEXT,
    category TEXT,
    priority TEXT NOT NULL DEFAULT 'normal'
        CHECK (priority IN ('low','normal','high','urgent')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- =====================================================
-- DOUBTS
-- =====================================================

DROP TABLE IF EXISTS public.doubts CASCADE;
CREATE TABLE public.doubts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    subject_id UUID
        REFERENCES public.subjects(id)
        ON DELETE SET NULL,
    user_id UUID NOT NULL
        REFERENCES public.profiles(id)
        ON DELETE CASCADE,
    question TEXT NOT NULL,
    difficulty TEXT DEFAULT 'medium'
        CHECK (difficulty IN ('easy','medium','hard')),
    resolved BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- =====================================================
-- ANSWERS
-- =====================================================

DROP TABLE IF EXISTS public.answers CASCADE;
CREATE TABLE public.answers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    doubt_id UUID NOT NULL
        REFERENCES public.doubts(id)
        ON DELETE CASCADE,
    user_id UUID NOT NULL
        REFERENCES public.profiles(id)
        ON DELETE CASCADE,
    body TEXT NOT NULL,
    is_best BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- =====================================================
-- QUIZZES
-- =====================================================

DROP TABLE IF EXISTS public.quizzes CASCADE;
CREATE TABLE public.quizzes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    subject_id UUID
        REFERENCES public.subjects(id)
        ON DELETE SET NULL,
    user_id UUID NOT NULL
        REFERENCES public.profiles(id)
        ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    duration_mins INTEGER,
    questions JSONB NOT NULL DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- =====================================================
-- QUIZ ATTEMPTS
-- =====================================================

DROP TABLE IF EXISTS public.quiz_attempts CASCADE;
CREATE TABLE public.quiz_attempts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL
        REFERENCES public.profiles(id)
        ON DELETE CASCADE,
    quiz_id UUID NOT NULL
        REFERENCES public.quizzes(id)
        ON DELETE CASCADE,
    score NUMERIC,
    answers JSONB NOT NULL DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- =====================================================
-- SKILLS
-- Reference/catalog table (no user_id owner column).
-- =====================================================

DROP TABLE IF EXISTS public.skills CASCADE;
CREATE TABLE public.skills (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    category TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- =====================================================
-- COMPANIES
-- Reference/catalog table (no user_id owner column).
-- =====================================================

DROP TABLE IF EXISTS public.companies CASCADE;
CREATE TABLE public.companies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    description TEXT,
    eligibility TEXT,
    drive_date DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- =====================================================
-- NOTIFICATIONS
-- =====================================================

DROP TABLE IF EXISTS public.notifications CASCADE;
CREATE TABLE public.notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL
        REFERENCES public.profiles(id)
        ON DELETE CASCADE,
    title TEXT NOT NULL,
    content TEXT,
    read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- =====================================================
-- ENABLE ROW LEVEL SECURITY
-- =====================================================

ALTER TABLE public.notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.question_papers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.doubts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- END OF PART 2
-- =====================================================
