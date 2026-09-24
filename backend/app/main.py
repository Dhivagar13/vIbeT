import os
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from dotenv import load_dotenv

from app.api.routes import router as api_router

load_dotenv()

app = FastAPI(title="vIbeT API", version="0.2.0", description="vIbeT backend - health + proxied Supabase reads")

allow_origins = os.getenv("CORS_ORIGINS", "*").split(",")
allow_origins = [o.strip() for o in allow_origins if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allow_origins if allow_origins != ["*"] else ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router)


@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception):
    return JSONResponse(status_code=500, content={"detail": "internal server error", "path": str(request.url.path)})


@app.get("/health")
def health_check():
    return {"status": "ok", "service": "vIbeT"}


@app.get("/")
def root():
    return {"service": "vIbeT", "health": "/health", "api": ["/api/stats", "/api/announcements", "/api/placement/drives"]}
