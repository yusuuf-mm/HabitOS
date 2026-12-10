"""Application configuration."""
import os
from functools import lru_cache
from typing import Optional, List, Any

from pydantic import Field, PostgresDsn, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


# Hard-coded placeholder SECRET_KEY values that MUST NOT be used in production.
# These are the documented "change me" defaults shipped with the project and the
# docker-compose fallback. They are intentionally short and well-known.
INSECURE_SECRET_KEYS = frozenset({
    "your-secret-key-change-this-in-production",
    "dev-secret-key-change-in-production",
    "change-me",
    "secret",
    "",
})

DEFAULT_DATABASE_URL = "postgresql+asyncpg://user:password@localhost/behaviordb"
DEFAULT_CORS_ORIGINS = [
    "http://localhost:3000",
    "http://localhost:5173",
    "http://localhost:8080",
    "http://localhost:8081",
]


def escape_alembic_url(url: str) -> str:
    """Escape URL percent signs before handing a URL to Alembic's ConfigParser.

    URL-encoded passwords contain ``%XX`` escapes. Alembic stores
    ``sqlalchemy.url`` through ConfigParser, which treats ``%`` as interpolation
    syntax at set-time and would otherwise reject a valid Supabase pooler URL.
    """
    return url.replace("%", "%%")


class Settings(BaseSettings):
    """Application settings with environment-based configuration."""

    model_config = SettingsConfigDict(
        case_sensitive=True,
        env_file=".env",
        env_file_encoding="utf-8",
    )

    # Application
    APP_NAME: str = "Behavioral Optimization Platform"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = Field(default=False, env="DEBUG")
    ENVIRONMENT: str = Field(default="development", env="ENVIRONMENT")

    # Server
    HOST: str = Field(default="0.0.0.0", env="HOST")
    PORT: int = Field(default=8000, env="PORT")
    ROOT_PATH: str = Field(default="", env="ROOT_PATH")

    # Database
    DATABASE_URL: str = Field(
        default=DEFAULT_DATABASE_URL,
        env="DATABASE_URL",
    )
    DATABASE_POOL_SIZE: int = Field(default=20, env="DATABASE_POOL_SIZE")
    DATABASE_MAX_OVERFLOW: int = Field(default=10, env="DATABASE_MAX_OVERFLOW")
    DATABASE_POOL_PRE_PING: bool = Field(default=True, env="DATABASE_POOL_PRE_PING")
    # Shared transaction poolers do not support prepared statements. Off by
    # default because the documented Supabase choice here is session pooling.
    DATABASE_DISABLE_PREPARED_STATEMENTS: bool = Field(
        default=False, env="DATABASE_DISABLE_PREPARED_STATEMENTS"
    )

    # Security
    SECRET_KEY: str = Field(
        default="your-secret-key-change-this-in-production",
        env="SECRET_KEY",
    )
    ALGORITHM: str = Field(default="HS256", env="ALGORITHM")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = Field(default=30, env="ACCESS_TOKEN_EXPIRE_MINUTES")
    REFRESH_TOKEN_EXPIRE_DAYS: int = Field(default=7, env="REFRESH_TOKEN_EXPIRE_DAYS")
    BCRYPT_ROUNDS: int = Field(default=12, env="BCRYPT_ROUNDS")

    # CORS
    CORS_ORIGINS: List[str] | str = Field(
        default=DEFAULT_CORS_ORIGINS.copy(),
        env="CORS_ORIGINS",
    )
    CORS_ALLOW_CREDENTIALS: bool = Field(default=True, env="CORS_ALLOW_CREDENTIALS")
    CORS_ALLOW_METHODS: List[str] | str = Field(
        default=["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
        env="CORS_ALLOW_METHODS",
    )
    CORS_ALLOW_HEADERS: List[str] | str = Field(
        default=["*"],
        env="CORS_ALLOW_HEADERS",
    )

    # Rate Limiting
    RATE_LIMIT_ENABLED: bool = Field(default=True, env="RATE_LIMIT_ENABLED")
    RATE_LIMIT_REQUESTS_PER_MINUTE: int = Field(default=60, env="RATE_LIMIT_REQUESTS_PER_MINUTE")

    # Optimization Engine
    OPTIMIZATION_SOLVER: str = Field(default="linear", env="OPTIMIZATION_SOLVER")
    OPTIMIZATION_TIMEOUT_SECONDS: int = Field(default=30, env="OPTIMIZATION_TIMEOUT_SECONDS")
    OPTIMIZATION_TIME_PERIODS: int = Field(default=7, env="OPTIMIZATION_TIME_PERIODS")  # days
    OPTIMIZATION_MIN_SCHEDULE_DURATION: int = Field(default=15, env="OPTIMIZATION_MIN_SCHEDULE_DURATION")  # minutes

    # AI/MCP Integration
    MCP_SERVER_ENABLED: bool = Field(default=False, env="MCP_SERVER_ENABLED")
    MCP_SERVER_HOST: str = Field(default="localhost", env="MCP_SERVER_HOST")
    MCP_SERVER_PORT: int = Field(default=3000, env="MCP_SERVER_PORT")

    # Logging
    LOG_LEVEL: str = Field(default="INFO", env="LOG_LEVEL")
    LOG_FORMAT: str = Field(
        default="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
        env="LOG_FORMAT",
    )

    # Testing
    TESTING: bool = Field(default=False, env="TESTING")

    # Supabase REST proof. The anon key is public but stays out of git; a
    # service_role key is deliberately not represented here.
    SUPABASE_URL: Optional[str] = Field(default=None, env="SUPABASE_URL")
    SUPABASE_ANON_KEY: Optional[str] = Field(default=None, env="SUPABASE_ANON_KEY")
    SMOKE_API_URL: str = Field(default="http://localhost:8000", env="SMOKE_API_URL")

    @field_validator("DATABASE_URL", mode="before")
    @classmethod
    def assemble_db_connection(cls, v: Optional[str]) -> Any:
        if isinstance(v, str):
            if v.startswith("postgres://"):
                v = v.replace("postgres://", "postgresql://", 1)
            if v.startswith("postgresql://") and not v.startswith("postgresql+asyncpg://"):
                v = v.replace("postgresql://", "postgresql+asyncpg://", 1)
        return v

    # AI helper (Step 2+): optional so the app boots without it; the provider
    # layer raises a clear error when the helper is used and this is unset.
    NVIDIA_API_KEY: Optional[str] = Field(default=None, env="NVIDIA_API_KEY")
    NVIDIA_BASE_URL: str = Field(
        default="https://integrate.api.nvidia.com/v1", env="NVIDIA_BASE_URL"
    )
    NVIDIA_MODEL_FAST: str = Field(
        default="nvidia/nemotron-3-nano-omni-30b-a3b-reasoning",
        env="NVIDIA_MODEL_FAST",
    )
    NVIDIA_MODEL_STRONG: str = Field(
        default="nvidia/nemotron-3-ultra-550b-a55b", env="NVIDIA_MODEL_STRONG"
    )
    HELPER_DRAFT_RATE_LIMIT_PER_MINUTE: int = Field(
        default=10, env="HELPER_DRAFT_RATE_LIMIT_PER_MINUTE"
    )
    HELPER_DRAFT_IP_RATE_LIMIT_PER_MINUTE: int = Field(
        default=20, env="HELPER_DRAFT_IP_RATE_LIMIT_PER_MINUTE"
    )
    HELPER_DAILY_CAP: int = Field(default=100, env="HELPER_DAILY_CAP")
    WEEK_PREVIEW_RATE_LIMIT_PER_MINUTE: int = Field(
        default=10, env="WEEK_PREVIEW_RATE_LIMIT_PER_MINUTE"
    )
    WEEK_PREVIEW_IP_RATE_LIMIT_PER_MINUTE: int = Field(
        default=30, env="WEEK_PREVIEW_IP_RATE_LIMIT_PER_MINUTE"
    )

    def assert_safe_for_environment(self) -> None:
        """Refuse to boot in production with an insecure SECRET_KEY.

        Raises RuntimeError if ENVIRONMENT is "production" (or "prod") and
        SECRET_KEY is missing, too short, or matches a known placeholder.
        """
        env = (self.ENVIRONMENT or "").strip().lower()
        if env not in {"production", "prod"}:
            return

        key = (self.SECRET_KEY or "").strip()
        problems: List[str] = []
        if not key:
            problems.append("SECRET_KEY is empty")
        elif key.lower() in {k.lower() for k in INSECURE_SECRET_KEYS}:
            problems.append("SECRET_KEY matches a known insecure default")
        elif len(key) < 32:
            problems.append(
                f"SECRET_KEY is too short ({len(key)} chars); "
                "use at least 32 characters of random data in production"
            )

        if problems:
            raise RuntimeError(
                "Refusing to start in production with an insecure SECRET_KEY: "
                + "; ".join(problems)
                + ". Set a strong, unique SECRET_KEY environment variable."
            )

    def assert_required_config(self) -> None:
        """Refuse to start in production when deployment config is missing.

        Only variable names are reported; values are never included in the
        error text so a bad deploy cannot leak a database URL or API key into
        the logs.
        """
        env = (self.ENVIRONMENT or "").strip().lower()
        if env not in {"production", "prod"}:
            return

        problems: List[str] = []

        database_url = (self.DATABASE_URL or "").strip()
        if not database_url or database_url == DEFAULT_DATABASE_URL:
            problems.append("DATABASE_URL")

        if not (self.NVIDIA_API_KEY or "").strip():
            problems.append("NVIDIA_API_KEY")

        origins = [str(origin).strip().rstrip("/") for origin in (self.CORS_ORIGINS or [])]
        default_origins = [origin.rstrip("/") for origin in DEFAULT_CORS_ORIGINS]
        if not origins:
            problems.append("CORS_ORIGINS")
        elif origins == default_origins:
            problems.append("CORS_ORIGINS (still the development defaults)")
        elif any("*" in origin for origin in origins):
            problems.append("CORS_ORIGINS (wildcards are not allowed)")

        if problems:
            raise RuntimeError(
                "Refusing to start: set these required environment variables: "
                + ", ".join(problems)
                + ". Values are intentionally not printed."
            )

    @field_validator("CORS_ORIGINS", mode="after")
    @classmethod
    def validate_cors_origins(cls, v):
        """Normalize origins and reject wildcards.

        A wildcard origin is never valid here: the browser sends credentials,
        and production should allow only the explicit frontend origin(s).
        """
        origins = [str(origin).strip().rstrip("/") for origin in v if str(origin).strip()]
        if any("*" in origin for origin in origins):
            raise ValueError("CORS_ORIGINS must not contain '*'")
        return origins

    @field_validator("CORS_ORIGINS", "CORS_ALLOW_METHODS", "CORS_ALLOW_HEADERS", mode="before")
    @classmethod
    def parse_comma_separated_list(cls, v):
        """Parse comma-separated string or JSON list into a list of strings."""
        if isinstance(v, str):
            v = v.strip()
            if not v:
                return []
            if v.startswith("[") and v.endswith("]"):
                import json
                try:
                    v = json.loads(v)
                except json.JSONDecodeError:
                    pass
            
            if isinstance(v, str):
                return [item.strip() for item in v.split(",") if item.strip()]
        return v


@lru_cache()
def get_settings() -> Settings:
    """Get cached settings instance."""
    return Settings()


settings = get_settings()
