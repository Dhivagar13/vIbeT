import os
from fastapi import APIRouter, Query, HTTPException
from dotenv import load_dotenv

load_dotenv()

router = APIRouter(prefix="/api", tags=["api"])

MOCK_STATS = {
    "total_users": 128,
    "total_students": 98,
    "total_faculty": 24,
    "total_admins": 6,
    "total_drives": 8,
    "total_quizzes": 14,
    "total_announcements": 18,
    "source": "mock",
}

MOCK_ANNOUNCEMENTS = [
    {
        "id": "mock-1",
        "user_id": "system",
        "title": "Welcome to vIbeT",
        "body": "Semester orientation begins Monday. Check timetable and announcements for updates.",
        "category": "general",
        "priority": "normal",
        "created_at": "2026-09-01T09:00:00Z",
    },
    {
        "id": "mock-2",
        "user_id": "system",
        "title": "Placement Drive - TCS",
        "body": "TCS campus drive scheduled for next week. Registration closes Friday.",
        "category": "placement",
        "priority": "high",
        "created_at": "2026-09-03T10:00:00Z",
    },
    {
        "id": "mock-3",
        "user_id": "system",
        "title": "Mid-term Schedule Released",
        "body": "IAT-1 schedule is now available under Academic > Timetable.",
        "category": "academic",
        "priority": "normal",
        "created_at": "2026-09-05T08:30:00Z",
    },
]

MOCK_DRIVES = [
    {
        "id": "mock-drive-1",
        "company_id": "mock-company-1",
        "department_id": "mock-dept-cse",
        "drive_date": "2026-09-20",
        "venue": "Main Auditorium",
        "status": "scheduled",
        "created_at": "2026-09-01T10:00:00Z",
        "companies": {"id": "mock-company-1", "name": "TCS", "logo_url": None, "ctc_min": 3.6, "ctc_max": 7.0},
        "departments": {"name": "CSE"},
    },
    {
        "id": "mock-drive-2",
        "company_id": "mock-company-2",
        "department_id": "mock-dept-ece",
        "drive_date": "2026-09-28",
        "venue": "Seminar Hall B",
        "status": "scheduled",
        "created_at": "2026-09-02T10:00:00Z",
        "companies": {"id": "mock-company-2", "name": "Infosys", "logo_url": None, "ctc_min": 4.0, "ctc_max": 8.5},
        "departments": {"name": "ECE"},
    },
    {
        "id": "mock-drive-3",
        "company_id": "mock-company-3",
        "department_id": "mock-dept-cse",
        "drive_date": "2026-08-15",
        "venue": "Placement Cell",
        "status": "completed",
        "created_at": "2026-08-01T10:00:00Z",
        "companies": {"id": "mock-company-3", "name": "Wipro", "logo_url": None, "ctc_min": 3.5, "ctc_max": 6.5},
        "departments": {"name": "CSE"},
    },
]


def _supabase_client():
    url = os.getenv("SUPABASE_URL", "").strip()
    key = os.getenv("SUPABASE_SERVICE_ROLE_KEY", "").strip()
    if not url or not key or key == "paste-your-service-role-key-here":
        return None
    try:
        from supabase import create_client

        return create_client(url, key)
    except Exception:
        return None


@router.get("/stats")
def get_stats():
    client = _supabase_client()
    if client is None:
        return MOCK_STATS
    try:
        stats = dict(MOCK_STATS)
        stats["source"] = "supabase"
        try:
            res = client.table("profiles").select("id", count="exact").limit(1).execute()
            stats["total_users"] = res.count or 0
        except Exception:
            pass
        try:
            res = client.table("placement_drives").select("id", count="exact").limit(1).execute()
            stats["total_drives"] = res.count or 0
        except Exception:
            pass
        try:
            res = client.table("quizzes").select("id", count="exact").limit(1).execute()
            stats["total_quizzes"] = res.count or 0
        except Exception:
            pass
        try:
            res = client.table("announcements").select("id", count="exact").limit(1).execute()
            stats["total_announcements"] = res.count or 0
        except Exception:
            pass
        return stats
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"supabase stats proxy failed: {e}")


@router.get("/announcements")
def list_announcements(limit: int = Query(default=20, ge=1, le=100)):
    client = _supabase_client()
    if client is None:
        return {"data": MOCK_ANNOUNCEMENTS[:limit], "source": "mock"}
    try:
        res = client.table("announcements").select("*").order("created_at", desc=True).limit(limit).execute()
        data = res.data or []
        if not data:
            return {"data": MOCK_ANNOUNCEMENTS[:limit], "source": "mock-empty"}
        return {"data": data, "source": "supabase"}
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"supabase announcements proxy failed: {e}")


@router.get("/placement/drives")
def list_placement_drives(
    status: str | None = Query(default=None, description="scheduled | ongoing | completed | cancelled"),
    department_id: str | None = None,
    limit: int = Query(default=20, ge=1, le=100),
):
    client = _supabase_client()
    if client is None:
        filtered = MOCK_DRIVES
        if status:
            filtered = [d for d in filtered if d["status"] == status]
        if department_id:
            filtered = [d for d in filtered if d["department_id"] == department_id]
        return {"data": filtered[:limit], "source": "mock"}
    try:
        query = client.table("placement_drives").select(
            "*, companies:company_id(id, name, logo_url, ctc_min, ctc_max), departments:department_id(id, name)"
        )
        if status:
            query = query.eq("status", status)
        if department_id:
            query = query.eq("department_id", department_id)
        query = query.order("drive_date", desc=True).limit(limit)
        res = query.execute()
        data = res.data or []
        if not data:
            filtered = MOCK_DRIVES
            if status:
                filtered = [d for d in filtered if d["status"] == status]
            return {"data": filtered[:limit], "source": "mock-empty"}
        return {"data": data, "source": "supabase"}
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"supabase drives proxy failed: {e}")
