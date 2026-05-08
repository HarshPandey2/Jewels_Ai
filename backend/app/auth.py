"""Simple admin authentication for KaratPlus API access."""

import base64
import hashlib
import hmac
import json
import time

from fastapi import APIRouter, Depends, Header, HTTPException, Request, status
from pydantic import BaseModel

from app.config import settings

router = APIRouter(prefix="/api/auth", tags=["auth"])
_LOGIN_ATTEMPTS: dict[str, list[float]] = {}
LOGIN_WINDOW_SECONDS = 15 * 60
MAX_LOGIN_ATTEMPTS = 8


class LoginRequest(BaseModel):
    admin_id: str
    password: str


def _b64encode(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).decode("ascii").rstrip("=")


def _b64decode(data: str) -> bytes:
    padding = "=" * (-len(data) % 4)
    return base64.urlsafe_b64decode(data + padding)


def _sign(payload: str) -> str:
    secret = settings.ADMIN_SESSION_SECRET.encode("utf-8")
    return hmac.new(secret, payload.encode("utf-8"), hashlib.sha256).hexdigest()


def create_admin_token() -> str:
    expires_at = int(time.time()) + (settings.ADMIN_SESSION_MINUTES * 60)
    payload = _b64encode(json.dumps({"sub": settings.ADMIN_ID, "exp": expires_at}).encode("utf-8"))
    return f"{payload}.{_sign(payload)}"


def _client_key(request: Request) -> str:
    forwarded_for = request.headers.get("x-forwarded-for", "")
    if forwarded_for:
        return forwarded_for.split(",", 1)[0].strip()
    return request.client.host if request.client else "unknown"


def _check_login_rate_limit(request: Request) -> None:
    now = time.time()
    key = _client_key(request)
    attempts = [t for t in _LOGIN_ATTEMPTS.get(key, []) if now - t < LOGIN_WINDOW_SECONDS]
    if len(attempts) >= MAX_LOGIN_ATTEMPTS:
        raise HTTPException(status_code=status.HTTP_429_TOO_MANY_REQUESTS, detail="Too many login attempts. Try again later.")
    attempts.append(now)
    _LOGIN_ATTEMPTS[key] = attempts


def require_admin(authorization: str | None = Header(default=None)) -> dict:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Admin login required")

    token = authorization.removeprefix("Bearer ").strip()
    try:
        payload, signature = token.split(".", 1)
        expected = _sign(payload)
        if not hmac.compare_digest(signature, expected):
            raise ValueError("bad signature")

        data = json.loads(_b64decode(payload))
        if data.get("sub") != settings.ADMIN_ID or int(data.get("exp", 0)) < int(time.time()):
            raise ValueError("expired")
        return data
    except Exception as exc:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid or expired admin session") from exc


@router.post("/login")
def login_admin(credentials: LoginRequest, request: Request):
    _check_login_rate_limit(request)
    valid_id = hmac.compare_digest(credentials.admin_id, settings.ADMIN_ID)
    valid_password = hmac.compare_digest(credentials.password, settings.ADMIN_PASSWORD)
    if not (valid_id and valid_password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid admin ID or password")

    return {
        "token": create_admin_token(),
        "expires_in_minutes": settings.ADMIN_SESSION_MINUTES,
    }


@router.get("/verify")
def verify_admin_session(admin: dict = Depends(require_admin)):
    return {"authenticated": True, "admin_id": admin.get("sub")}
