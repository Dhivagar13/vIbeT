# vIbeT - Project Status & Process Log

Last updated: 2026-08-02

> NOTE: This file was written while the project folder was being rearranged by
> another agent. It is the single source of truth for what exists, what was
> done, and what still needs doing. Move it into the project root
> (`vIbeT/PROJECT_STATUS.md`) once the rearrangement finishes.

---

## 1. Project Goal

College department platform ("vIbeT"):

- **Mobile app** (Expo React Native + TypeScript) for students and faculty:
  - Browse department notes, question papers, announcements, doubts, quizzes, skills, companies
  - Profile editing with avatar upload
  - Faculty/admin can post notes, papers, announcements, quizzes
  - Admin role: manage users and roles
- **Backend** (FastAPI, Python): currently minimal (health + placeholder routes),
  planned for admin analytics and AI features. Not required by the mobile app.
- **Database**: Supabase (PostgreSQL) - this is the source of truth and is LIVE
  and intact. The repo source files were deleted/rearranged; the DB was never touched.

---

## 2. Tech Stack

| Layer | Technology |
|---|---|
| Mobile | Expo SDK, React Native, TypeScript, React Navigation (expo-router), Zustand |
| Backend | FastAPI + uvicorn (Python 3.11), venv at `backend/venv` |
| Database | Supabase (hosted Postgres) + GoTrue auth |
| Storage | Supabase Storage bucket `uploads` |
| Realtime | Supabase Realtime (announcements, doubts, answers, notifications) |
| Validation | Docker harness with `postgres:15.6` for migration testing |

---

## 3. Database Schema (LIVE on Supabase)

The schema was **hand-written by the user** in 4 parts and applied to the live
project. It replaces all earlier migration drafts. The repo mirror of it is:

| File | Content |
|---|---|
| `supabase/migrations/00001_core_schema.sql` | Core: departments, profiles, subjects, auth trigger |
| `supabase/migrations/00002_academic_tables.sql` | notes, question_papers, announcements, doubts, answers, quizzes, quiz_attempts, skills, companies, notifications |
| `supabase/migrations/00003_rls_storage_realtime.sql` | RLS policies, `uploads` storage bucket, realtime publication |
| `supabase/migrations/00004_admin_rpc_grants.sql` | `admin_list_users`, `admin_update_role` RPCs + all table GRANTs |
| `supabase/migrations/00005_fixes.sql` | Restores `items` table + `protect_profile_role` trigger (see section 5) |

### Roles
- `student`, `faculty`, `admin` (column `profiles.role`, default `student`)
- `profiles.is_admin` (bool), `profiles.is_faculty` (bool) also exist

### Key tables
- `departments`, `subjects` - reference data (seeded)
- `profiles` - user profiles, role column, `handle_new_user` trigger on
  `auth.users` insert creates the profile
- `items` - generic feed items (posts/notes/papers); owned by creator;
  used by Home tab, Create tab, and item detail screen
- `notes`, `question_papers`, `announcements`, `doubts`, `answers`,
  `quizzes`, `quiz_attempts`, `skills`, `companies`, `notifications`
- `uploads` storage bucket (public, 50 MB) - avatar at `uploads/{userId}/avatar.jpg`

### Admin RPCs (security definer)
- `admin_list_users()` - auth users joined with profiles
- `admin_update_role(user_id uuid, new_role text)` - validates role value

### Seed data
- Departments + subjects + admin profile
- Admin login: `admin@vibet.com` / `admin123` (hash verified via bcrypt)

---

## 4. RLS & Security Model

- All tables are RLS-protected; policies exist per table for owner access,
  faculty/admin management, and public read for some content.
- **Critical lesson (proven in Docker harness):** RLS policies are enforced IN
  ADDITION to table privileges. Without `GRANT` statements, even valid policies
  fail with `permission denied for table`. Part 4 includes GRANTs to
  `authenticated` and `service_role` (no `anon`).
- **`protect_profile_role` trigger (in 00005):** blocks self role-escalation.
  The `profiles_update_own` policy has `USING` but no `WITH CHECK`, so without
  the trigger any user could set their own role to `admin`. The trigger raises
  `Only admins can change roles` unless the update comes from a server-side
  script (NULL `auth.uid()`), which is how the seed script promotes the admin.
- `is_admin()` / `is_faculty()` helper functions are SECURITY DEFINER.
  (Possible hardening later: add `SET search_path` to them.)

---

## 5. CRITICAL: 00005_fixes.sql - still to run on the LIVE project

The user's Part 1 cleanup DROPPED `public.items`, and it was never recreated.
The app's Home tab, Create tab, and `item/[id].tsx` all query `public.items`,
so the app crashes without this table.

Action needed on Supabase Studio SQL editor:
- Run `supabase/migrations/00005_fixes.sql` (restores `items` + role trigger)
- Then verify Home/Create tabs load and Admin tab appears

---

## 6. Work Completed

### Supabase
- Migrations 00001-00004 written to mirror the user's live script
- 00005_fixes.sql written (items restore + role protection)
- All 5 migrations + seed validated clean-slate in Docker (postgres:15.6)
  with stub auth/storage schemas, `auth.uid()`, `storage.foldername()`,
  roles `authenticated`/`anon`/`service_role` - ALL PASS
- Security tests passed in harness:
  - Student self-escalation to admin: BLOCKED by trigger
  - Own-profile edits: allowed
  - `admin_update_role` RPC: works
  - Student cannot modify admin row
  - Items CRUD: own-only via RLS
- seed.sql hardened: profile `INSERT ... ON CONFLICT (id) DO NOTHING` + UPDATE
  so it works when auth user exists but profiles table was recreated (wipe
  simulation passed)
- Seed admin password hash verified against `admin123` via bcrypt

### Mobile app (Phase 1)
- Auth (signup/login/logout) via `mobile/stores/authStore.ts` (Zustand +
  Supabase client)
- `mobile/lib/api.ts` - itemsApi, profilesApi, adminApi, uploadApi
- `mobile/hooks/admin.ts` - useAdminUsers, useUpdateUserRole
- Offline banner component fixed (see section 7)
- Profile edit screen (`mobile/app/profile/edit.tsx`):
  avatar upload to `uploads/{userId}/avatar.jpg`, student academic pickers,
  skills chip editor, dirty-check
- Admin screen (`mobile/app/(tabs)/admin.tsx`):
  `useAdminUsers` + optimistic `useUpdateUserRole`,
  `RequireRole roles={["admin"]}`, ROLE_COLOR uses
  `"primary" | "success" | "secondary"` (NOT "warning")
- `profile/edit` registered as modal Stack screen in `app/_layout.tsx`
- All verified: `tsc --noEmit`, `expo lint`, `ruff check .` clean

### Backend (minimal)
- `backend/app/main.py` with health endpoint, `backend/app/api/routes.py`
- `.env` with placeholder Supabase creds (NEVER had real keys committed)
- uvicorn runs from venv; see section 8 for startup

---

## 7. Bugs Fixed & Lessons Learned

1. **Admin login "Invalid login credentials"**
   - Cause: `admin@vibet.com` existed in `auth.users` from an earlier session
     with a DIFFERENT (unknown) password. Studio "Add user" failed silently
     with `duplicate key ... users email partial key`.
   - Fix: `UPDATE auth.users SET encrypted_password = crypt('admin123',
     gen_salt('bf', 10)) WHERE email = 'admin@vibet.com';` (+ profile upsert).
     Ran successfully. Login verification was pending when the folder
     rearrangement started.
2. **`ERROR: 428C9 column "confirmed_at" can only be updated to DEFAULT`**
   - Hosted GoTrue makes `confirmed_at` a GENERATED column. NEVER update it.
     Only set `encrypted_password` + `email_confirmed_at`. Note: the Studio SQL
     editor stops at the first error, so one bad statement aborts the script.
3. **"must be owner of table users" when altering `auth.users`**
   - Expected on hosted Supabase; `supabase_auth_admin` owns the table. The
     INSERT trigger on auth.users works fine without altering it.
4. **OfflineBanner stuck "You're offline"**
   - `useNetInfo()` returns `null` on first render; old logic rendered the
     banner on mount and never hid it.
   - Fix: stateless render mirror - `const offline = isConnected === false ||
     isInternetReachable === false; if (!offline) return null;` No refs/effects
     (lint rules `react-hooks/refs` and `react-hooks/set-state-in-effect`
     reject them).
5. **uvicorn `--reload` crash on Windows**
   - `ModuleNotFoundError: No module named 'uvicorn'` in the reload-spawned
     worker: server was started with SYSTEM Python
     (`C:\Users\DHIVAGAR\AppData\Local\Programs\Python\Python311`), not the venv.
   - Fix: start with `.\venv\Scripts\python.exe -m uvicorn app.main:app --reload
     --reload-dir app` (`--reload-dir app` stops watchfiles scanning venv).
6. **Venv is broken** - `backend/venv` had no `pyvenv.cfg` (only `watchfiles`
   remained in site-packages). Needs recreation:
   `python -m venv venv` then `venv\Scripts\python.exe -m pip install uvicorn
   fastapi` (add any other backend deps). Do this AFTER the folder
   rearrangement so it lands in the right place.
7. **Docker harness quirks** - Docker Desktop on this machine sometimes needs
   a restart (`Stop-Process -Name "Docker Desktop"`; `Start-Service
   com.docker.service`; relaunch `C:\Program Files\Docker\Docker\Docker
   Desktop.exe`; engine takes minutes to be ready).

---

## 8. Commands

```powershell
# Backend (from backend/)
.\venv\Scripts\python.exe -m uvicorn app.main:app --reload --reload-dir app
# health check: http://127.0.0.1:8000/health

# Mobile (from mobile/) - recreate deps if package.json was lost:
# node_modules survived the wipe, so package.json must be regenerated
# from the installed packages first (npm install after writing package.json)

# Verification
npx tsc --noEmit
npx expo lint
ruff check .        # backend

# Migration validation harness (SQL test files in temp):
# C:\Users\DHIVAGAR\AppData\Local\Temp\opencode\test_setup.sql,
# test_security.sql, test_adduser.sql, test_wipe.sql, verify_hash.py
```

---

## 9. Pending / Next Steps

1. Let the folder rearrangement agent finish; verify new layout.
2. Recreate `backend/venv` and reinstall deps; restart uvicorn.
3. Recreate `mobile/package.json` (and app.json/tsconfig) from the surviving
   `node_modules` so `npm install` can restore everything else.
4. **Run `00005_fixes.sql` on the live Supabase project** (restores `items`
   table + `protect_profile_role` trigger).
5. Verify admin login in the app: `admin@vibet.com` / `admin123`.
6. Verify Home tab loads items (needs #4) and Admin tab appears.
7. Phase 2 backlog: quizzes/attempts flows, doubts/answers UI, notifications
   via realtime, faculty content posting, backend admin endpoints with real
   Supabase creds in `.env`, git init + first commit + remote backup
   (NEVER AGAIN without version control - recommend `git init` immediately
   after rearrangement).

---

## 10. Absolute Source of Truth

- **Live Supabase project** - schema, policies, RPCs, seed data (intact)
- **This document** - process log and pending items
- **Session history** - all code was authored in-session; regenerate from the
  live schema + node_modules versions if the rearrangement lost files.
