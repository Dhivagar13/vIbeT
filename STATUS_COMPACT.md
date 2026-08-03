# vIbeT - Status (Compact)

2026-08-02 | Source of truth: live Supabase DB (intact). Full log: `vIbeT_PROJECT_STATUS.md`

## Stack
Expo RN + TS mobile (Zustand, expo-router) | FastAPI backend (Python 3.11, venv) | Supabase (Postgres + GoTrue + Storage + Realtime)

## Schema (LIVE on Supabase)
- Roles: `student` / `faculty` / `admin` (`profiles.role`); `handle_new_user` trigger on auth.users creates profile
- Tables: departments, subjects, profiles, items (feed), notes, question_papers, announcements, doubts, answers, quizzes, quiz_attempts, skills, companies, notifications
- Storage bucket `uploads` (public, 50MB, avatar at `uploads/{userId}/avatar.jpg`)
- Admin RPCs: `admin_list_users()`, `admin_update_role(user_id, new_role)`
- Seed: admin@vibet.com / admin123 (hash bcrypt-verified)

## Migrations (repo)
- `00001_core_schema.sql` - core tables, roles, auth trigger
- `00002_academic_tables.sql` - academic tables
- `00003_rls_storage_realtime.sql` - RLS policies, bucket, realtime pub
- `00004_admin_rpc_grants.sql` - admin RPCs + all table GRANTs
- `00005_fixes.sql` - restores `items` table + `protect_profile_role` trigger
- All 5 + seed validated in Docker (postgres:15.6); security tests passed

## CRITICAL PENDING: run 00005_fixes.sql on LIVE project (items table missing -> app Home/Create crash; role guard)

## Security lessons
- RLS policies need GRANTs too (else "permission denied") - Part 4 has them
- `protect_profile_role` trigger blocks self role-escalation (policy had USING but no WITH CHECK)
- Hosted GoTrue: `confirmed_at` is GENERATED - never update it (428C9); Studio SQL editor stops at first error
- Altering `auth.users` from editor -> "must be owner" = expected

## Done
- Admin login fixed: account existed with stale password -> `UPDATE auth.users SET encrypted_password = crypt('admin123', gen_salt('bf',10)) WHERE email='admin@vibet.com'` + profile upsert (login verify pending)
- OfflineBanner fixed: stateless mirror (`isConnected===false || isInternetReachable===false`); no refs/effects (lint)
- Phase 1 screens (verified tsc + expo lint + ruff clean): profile/edit.tsx (avatar upload, pickers, skills chips), (tabs)/admin.tsx (useAdminUsers, optimistic role update, RequireRole admin; ROLE_COLOR = primary/success/secondary), profile/edit registered in _layout

## Bugs / fixes
- uvicorn reload crash: started with system Python (no uvicorn). Fix: `.\venv\Scripts\python.exe -m uvicorn app.main:app --reload --reload-dir app` (reload-dir app stops venv scanning)
- venv BROKEN (no pyvenv.cfg, only watchfiles) -> recreate: `python -m venv venv` + pip install uvicorn fastapi
- Docker Desktop flaky: restart service + engine wait

## Next steps
1. Let folder rearrangement finish; verify layout
2. Move this file + full log into project root
3. Recreate backend venv; restart uvicorn
4. Rebuild mobile/package.json (+ app.json/tsconfig) from surviving node_modules; npm install
5. **Run 00005_fixes.sql on live Supabase**
6. Verify login admin@vibet.com/admin123; Home (items) + Admin tab
7. git init + commit + remote backup (do NOT continue without version control)

## Commands
```powershell
# backend (from backend/)
.\venv\Scripts\python.exe -m uvicorn app.main:app --reload --reload-dir app
# checks
npx tsc --noEmit; npx expo lint; ruff check .   # mobile / backend
# harness SQL in C:\Users\DHIVAGAR\AppData\Local\Temp\opencode\
```
