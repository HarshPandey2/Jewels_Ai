"""Application configuration from environment."""

from pathlib import Path

from pydantic import field_validator, model_validator
from pydantic_settings import BaseSettings

# Load .env from backend directory so it works regardless of cwd
_BACKEND_DIR = Path(__file__).resolve().parent.parent
_ENV_FILE = _BACKEND_DIR / ".env"


class Settings(BaseSettings):
    ENVIRONMENT: str = "development"
    MONGODB_URI: str = "mongodb://localhost:27017"
    MONGODB_DB: str = "karatplus"
    GEMINI_API_KEY: str = ""
    GEMINI_MODEL: str = "gemini-2.5-flash"
    HOST: str = "0.0.0.0"
    PORT: int = 8000
    FRONTEND_URL: str = "http://localhost:3000"
    ALLOWED_ORIGINS: str = "http://localhost:3000,http://localhost:5173,http://127.0.0.1:5173"
    API_PUBLIC_BASE_URL: str = "http://localhost:8000"
    UPLOAD_DIR: str = "uploads"
    MAX_UPLOAD_MB: int = 15
    ADMIN_ID: str = "admin"
    ADMIN_PASSWORD: str = "admin123"
    ADMIN_SESSION_SECRET: str = "change-this-secret-before-deploy"
    ADMIN_SESSION_MINUTES: int = 480

    class Config:
        env_file = str(_ENV_FILE) if _ENV_FILE.exists() else ".env"
        extra = "ignore"

    @field_validator("GEMINI_API_KEY", mode="before")
    @classmethod
    def strip_api_key(cls, v):
        if isinstance(v, str):
            return v.strip()
        return v

    @property
    def allowed_origins_list(self) -> list[str]:
        origins = [o.strip().rstrip("/") for o in self.ALLOWED_ORIGINS.split(",") if o.strip()]
        frontend = self.FRONTEND_URL.strip().rstrip("/")
        if frontend and frontend not in origins:
            origins.append(frontend)
        return origins

    @property
    def max_upload_bytes(self) -> int:
        return max(1, self.MAX_UPLOAD_MB) * 1024 * 1024

    @model_validator(mode="after")
    def validate_production_settings(self):
        if self.ENVIRONMENT.lower() == "production":
            if self.MONGODB_URI.startswith("mongodb://localhost"):
                raise ValueError("Production MONGODB_URI must point to MongoDB Atlas or another production MongoDB host.")
            if self.ADMIN_PASSWORD in {"admin123", "change-this-password"}:
                raise ValueError("Production ADMIN_PASSWORD must be changed.")
            if self.ADMIN_SESSION_SECRET in {"change-this-secret-before-deploy", "change-this-long-random-secret"}:
                raise ValueError("Production ADMIN_SESSION_SECRET must be changed.")
        return self


settings = Settings()
