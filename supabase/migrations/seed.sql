-- =====================================================
-- vIbeT College Platform - SEED DATA
-- Run AFTER all 5 migrations (00001-00005).
-- Idempotent: safe to re-run.
-- =====================================================

-- =====================================================
-- DEPARTMENTS
-- =====================================================

INSERT INTO public.departments (name, code) VALUES
    ('Computer Science', 'CSE'),
    ('Information Technology', 'IT'),
    ('Electronics & Communication', 'ECE'),
    ('Electrical & Electronics', 'EEE'),
    ('Mechanical', 'MECH'),
    ('Civil', 'CIVIL')
ON CONFLICT (code) DO NOTHING;

-- =====================================================
-- SUBJECTS (3 per department)
-- WHERE NOT EXISTS keeps this idempotent even though
-- subjects has no natural unique constraint.
-- =====================================================

INSERT INTO public.subjects (name, code, department_id)
SELECT s.name, s.code, d.id
FROM (VALUES
    ('Data Structures', 'CS201', 'CSE'),
    ('Operating Systems', 'CS301', 'CSE'),
    ('Database Management Systems', 'CS302', 'CSE'),
    ('Web Technologies', 'IT201', 'IT'),
    ('Computer Networks', 'IT301', 'IT'),
    ('Software Engineering', 'IT302', 'IT'),
    ('Digital Electronics', 'EC201', 'ECE'),
    ('Signals and Systems', 'EC301', 'ECE'),
    ('Communication Systems', 'EC302', 'ECE'),
    ('Circuit Theory', 'EE201', 'EEE'),
    ('Power Systems', 'EE301', 'EEE'),
    ('Control Systems', 'EE302', 'EEE'),
    ('Engineering Mechanics', 'ME201', 'MECH'),
    ('Thermodynamics', 'ME301', 'MECH'),
    ('Manufacturing Processes', 'ME302', 'MECH'),
    ('Surveying', 'CV201', 'CIVIL'),
    ('Structural Analysis', 'CV301', 'CIVIL'),
    ('Geotechnical Engineering', 'CV302', 'CIVIL')
) AS s(name, code, dept_code)
JOIN public.departments d ON d.code = s.dept_code
WHERE NOT EXISTS (
    SELECT 1 FROM public.subjects
    WHERE subjects.code = s.code
      AND subjects.department_id = d.id
)
ON CONFLICT DO NOTHING;

-- =====================================================
-- ADMIN USER (auth.users)
-- Password: admin123 (bcrypt hash verified in project history)
-- NOTE: the on_auth_user_created trigger fires on this INSERT
-- and creates the profile row automatically.
-- =====================================================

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
    '00000000-0000-0000-0000-000000000001',
    'admin@vibet.com',
    '$2b$12$ZGJwA/JTxDjpBOYLd/x2GedpU0tMMvF5yIr1990t.IBod3ateuxry',
    now(),
    'authenticated',
    'authenticated',
    '{"role":"admin"}',
    now(),
    now(),
    '00000000-0000-0000-0000-000000000000'
)
ON CONFLICT (id) DO NOTHING;

-- =====================================================
-- ADMIN PROFILE
-- INSERT covers the case where the trigger did not fire or
-- profiles was recreated; the UPDATE normalizes the row in
-- every scenario (including when the auth user pre-existed).
-- =====================================================

INSERT INTO public.profiles (id, username, full_name, role, is_admin)
VALUES (
    '00000000-0000-0000-0000-000000000001',
    'admin',
    'Admin User',
    'admin',
    TRUE
)
ON CONFLICT (id) DO NOTHING;

UPDATE public.profiles
SET role = 'admin',
    is_admin = TRUE,
    username = 'admin',
    full_name = 'Admin User'
WHERE id = '00000000-0000-0000-0000-000000000001';

-- =====================================================
-- END OF SEED
-- =====================================================
