# Diagnostic: admin_list_users fails with SQLSTATE 42804 (type mismatch)

Date: 2026-08-05
Status: Root cause confirmed, migration files fixed, fix SQL pending manual apply to live DB

## Symptom

"Manage Users" screen in the admin tab shows the error state instead of the user
list. The Admin tab appears (role grant worked) but the list fails to load.

## Frontend flow (verified in code)

- `mobile/app/(tabs)/admin/users.tsx` -> `useAdminUsers()` -> `adminApi.listUsers()`
  -> `supabase.rpc('admin_list_users')` (no params)
- Errors surface via `err.message` in the error view (users.tsx lines 163-173)
- Admin tab visibility gates on `profiles.role` from the REST API
  (`mobile/app/(tabs)/_layout.tsx`, `mobile/stores/authStore.ts`)

## Root cause (verified on live project okvsknmibqasaveihulo)

`admin_list_users()` in `00004_admin_rpc_grants.sql` declares
`RETURNS TABLE (..., email TEXT, ...)` but selects `auth.users.email`, which
hosted GoTrue defines as `character varying(255)`.

PostgreSQL requires RETURNS TABLE output to be binary coercible to the declared
type. `varchar(255)` -> `text` is assignment-coercible only, so the function
raises at runtime:

```json
{"code":"42804",
 "details":"Returned type character varying(255) does not match expected type text in column 2.",
 "message":"structure of query does not match function result type"}
```

Verified with a real admin session JWT (seed login admin@vibet.com):
- `is_admin()` -> true (role grant works)
- `admin_get_stats()` -> 200 (dashboard works, auth.users readable)
- `admin_update_role(...)` -> 204 (works)
- `admin_list_users()` -> 400 42804 (broken)
- `faculty_list_attempts(...)` -> 400 42804, column 6 = user_email (same bug)

## Why it was not caught earlier

- The Docker migration harness used a stub `auth.users` with `email TEXT`,
  matching the declared return type, so the mismatch never surfaced.
- Anonymous-key RPC probes always fail at the `is_admin()` gate first, so the
  function appeared to "work" until an actual admin called it.

## Blast radius audit

| Function | File | Status |
|---|---|---|
| admin_list_users() | 00004 | BROKEN (42804) - fixed in repo |
| faculty_list_attempts() | 00006 | BROKEN (42804) - fixed in repo |
| admin_get_stats() | 00006 | Safe (JSONB) |
| admin_update_role/admin_delete_user/admin_reset_password/admin_create_staff | 00004/00006 | Safe (VOID/UUID) |
| calculate_cgpa(), get_attendance_stats() (00009) | 00009 | Safe (public tables only) |

## Fix (applied to repo migrations)

- `00004_admin_rpc_grants.sql`: `u.email` -> `u.email::text`
- `00006_admin_staff.sql`: `u.email AS user_email` -> `u.email::text AS user_email`

Run the updated `CREATE OR REPLACE FUNCTION` blocks in the Supabase Studio SQL
editor to fix the live DB. No grants are missing; no frontend change needed.

## Prevention

- Smoke-test admin RPCs with a real admin JWT (anon-key tests cannot reach past
  the admin gate).
- Mirror hosted GoTrue column types (`email varchar(255)`) in the migration
  harness stub so RETURNS TABLE mismatches fail in CI.
