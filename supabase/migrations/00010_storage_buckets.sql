-- =====================================================
-- vIbeT College Platform
-- PART 10 - Storage Buckets for Platform Expansion
-- Run AFTER Part 9. Assumes auth/storage infrastructure exists.
-- =====================================================

-- =====================================================
-- STORAGE BUCKETS
-- New buckets for: selfies (attendance), lab submissions,
-- placement docs, note versions, company logos.
-- All use ON CONFLICT DO NOTHING for idempotency.
-- =====================================================

-- Selfies for attendance verification (public, 10 MB)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('selfies', 'selfies', TRUE, 10485760, ARRAY['image/jpeg', 'image/png', 'image/webp'])
ON CONFLICT (id) DO NOTHING;

-- Lab record submissions (private, 50 MB)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('lab-submissions', 'lab-submissions', FALSE, 52428800, ARRAY['image/jpeg', 'image/png', 'application/pdf'])
ON CONFLICT (id) DO NOTHING;

-- Placement documents - resumes, offer letters (private, 10 MB)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('placement-docs', 'placement-docs', FALSE, 10485760, ARRAY['application/pdf', 'image/jpeg', 'image/png'])
ON CONFLICT (id) DO NOTHING;

-- Note version files - versions of uploaded notes (private, 100 MB)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('note-versions', 'note-versions', FALSE, 104857600, ARRAY[
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'image/jpeg',
    'image/png',
    'video/mp4'
])
ON CONFLICT (id) DO NOTHING;

-- Company logos (public, 5 MB)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('company-logos', 'company-logos', TRUE, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp'])
ON CONFLICT (id) DO NOTHING;

-- =====================================================
-- RLS POLICIES FOR STORAGE OBJECTS
-- Uses DROP POLICY IF EXISTS for idempotent policy creation.
-- Pattern: DROP POLICY IF EXISTS then CREATE POLICY.
-- =====================================================

-- ---------- SELFIES (any authenticated user can upload, public read) ----------

DROP POLICY IF EXISTS selfies_insert ON storage.objects;
CREATE POLICY selfies_insert
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'selfies' AND auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS selfies_select ON storage.objects;
CREATE POLICY selfies_select
ON storage.objects
FOR SELECT
TO anon, authenticated
USING (bucket_id = 'selfies');

-- ---------- LAB SUBMISSIONS (authenticated upload, authenticated read) ----------

DROP POLICY IF EXISTS lab_submissions_insert ON storage.objects;
CREATE POLICY lab_submissions_insert
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'lab-submissions' AND auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS lab_submissions_select ON storage.objects;
CREATE POLICY lab_submissions_select
ON storage.objects
FOR SELECT
TO authenticated
USING (bucket_id = 'lab-submissions');

-- ---------- PLACEMENT DOCS (authenticated upload, authenticated read) ----------

DROP POLICY IF EXISTS placement_docs_insert ON storage.objects;
CREATE POLICY placement_docs_insert
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'placement-docs' AND auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS placement_docs_select ON storage.objects;
CREATE POLICY placement_docs_select
ON storage.objects
FOR SELECT
TO authenticated
USING (bucket_id = 'placement-docs');

-- ---------- NOTE VERSIONS (authenticated upload, authenticated read) ----------

DROP POLICY IF EXISTS note_versions_insert ON storage.objects;
CREATE POLICY note_versions_insert
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'note-versions' AND auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS note_versions_select ON storage.objects;
CREATE POLICY note_versions_select
ON storage.objects
FOR SELECT
TO authenticated
USING (bucket_id = 'note-versions');

-- ---------- COMPANY LOGOS (authenticated upload, public read) ----------

DROP POLICY IF EXISTS company_logos_insert ON storage.objects;
CREATE POLICY company_logos_insert
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'company-logos' AND auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS company_logos_select ON storage.objects;
CREATE POLICY company_logos_select
ON storage.objects
FOR SELECT
TO anon, authenticated
USING (bucket_id = 'company-logos');

-- =====================================================
-- END OF PART 10
-- =====================================================
