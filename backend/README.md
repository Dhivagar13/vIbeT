# vIbeT Backend

FastAPI service. Minimal expansion beyond `/health` — proxies selected Supabase reads when a service-role key is configured, otherwise returns mock data.

## Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/health` | Liveness probe |
| GET | `/` | Service index (lists api routes) |
| GET | `/api/stats` | Counts: users, drives, quizzes, announcements. Tries Supabase, falls back to mock. |
| GET | `/api/announcements?limit=20` | Latest announcements. Tries Supabase, falls back to mock. |
| GET | `/api/placement/drives?status=&department_id=&limit=20` | Placement drives with company/department joins. Tries Supabase, falls back to mock. |

All `/api/*` responses include `source: "supabase" | "mock" | "mock-empty"` so callers can distinguish live vs fallback.

## Env

Copy `.env.example` or use `backend/.env`:

```
SUPABASE_URL=https://<project>.supabase.co
SUPABASE_SERVICE_ROLE_KEY=<service_role_key>   # required for live proxy; if missing or placeholder, mock is returned
SUPABASE_ANON_KEY=<anon_key>                   # not used server-side
CORS_ORIGINS=*                                 # comma-separated; default "*"
PORT=8000
```

If `SUPABASE_SERVICE_ROLE_KEY` is `paste-your-service-role-key-here` or empty, every `/api/*` returns deterministic mock data (no Supabase call).

## Run

```powershell
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
# health: http://localhost:8000/health
# stats:  http://localhost:8000/api/stats
```

## Mobile note

Mobile (`mobile/lib/api/*` and `mobile/hooks/*`) calls Supabase directly as primary. Badge counts in `mobile/app/(tabs)/_layout.tsx` are live Supabase queries:

- Admin pending approvals via `useAdminPendingCount` -> `adminApi.countPendingApprovals` (profiles role=pending fallback to attendance/mentoring pending)
- Staff pending doubts via `usePendingDoubtsCount` -> `doubtsApi.countPendingDoubts` (doubts resolved=false)
- Notifications unread via `useUnreadCount` -> `notificationsApi.unreadCount` (notifications is_read=false)

Each polls every 30s, never throws, renders a dot when count > 0. The backend `/api/*` proxies above are optional and do not replace these direct calls.

## Error handling

- Global `Exception` handler returns `{"detail":"internal server error","path":"..."}` with 500.
- Supabase proxy failures return 502 with `detail` explaining the proxy error.
- CORS is enabled (default `*`, override via `CORS_ORIGINS`).
