"""KaratPlus AI - FastAPI entry point."""

from pathlib import Path
import time

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles

from app.config import settings
from app.db import close_db, init_db, is_db_available
from app.auth import router as auth_router
from app.routers import jewelry

app = FastAPI(
    title="KaratPlus AI",
    description="Demo Jewelry CAD Processing Platform",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["Authorization", "Content-Type"],
)
app.add_middleware(TrustedHostMiddleware, allowed_hosts=["*"])


@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()"
    if request.url.scheme == "https":
        response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
    return response


@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception):
    print(f"Unhandled error on {request.method} {request.url.path}: {exc}")
    return JSONResponse(status_code=500, content={"detail": "Internal server error"})

# Uploads folder and static serve
UPLOAD_DIR = Path(settings.UPLOAD_DIR)
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=str(UPLOAD_DIR)), name="uploads")

app.include_router(auth_router)
app.include_router(jewelry.router)


@app.on_event("startup")
async def startup():
    await init_db()
    has_key = bool((getattr(settings, "GEMINI_API_KEY", "") or "").strip())
    print(f"KaratPlus AI: GEMINI_API_KEY set={'yes' if has_key else 'no'} (restart backend after changing .env)")
    print(f"KaratPlus AI: allowed origins={settings.allowed_origins_list}")


@app.on_event("shutdown")
async def shutdown():
    await close_db()


@app.get("/health")
def health():
    return {"status": "ok", "time": int(time.time())}


@app.get("/health/db")
async def health_db():
    return {"database": "ok" if await is_db_available() else "unavailable"}
