"""Unit tests for production config guards."""
import pytest
from pydantic import ValidationError

from app.core.config import DEFAULT_CORS_ORIGINS, DEFAULT_DATABASE_URL, Settings


def _settings(**overrides) -> Settings:
    """Build a Settings instance with the test defaults overridden.

    The explicit development values below also neutralize CI environment
    variables, so a test that asserts a missing value is not accidentally
    satisfied by the runner's environment.
    """
    base = {
        "SECRET_KEY": "test-secret-key-for-ci-only",
        "ENVIRONMENT": "development",
        "DATABASE_URL": DEFAULT_DATABASE_URL,
        "CORS_ORIGINS": list(DEFAULT_CORS_ORIGINS),
        "NVIDIA_API_KEY": "",
        "_env_file": None,
    }
    base.update(overrides)
    return Settings(**base)


class TestAssertSafeForEnvironment:
    def test_development_with_default_key_passes(self):
        s = _settings(SECRET_KEY="your-secret-key-change-this-in-production", ENVIRONMENT="development")
        s.assert_safe_for_environment()  # must not raise

    def test_production_with_insecure_key_raises(self):
        s = _settings(SECRET_KEY="your-secret-key-change-this-in-production", ENVIRONMENT="production")
        with pytest.raises(RuntimeError, match="insecure SECRET_KEY"):
            s.assert_safe_for_environment()

    def test_production_with_short_key_raises(self):
        s = _settings(SECRET_KEY="too-short", ENVIRONMENT="production")
        with pytest.raises(RuntimeError, match="too short"):
            s.assert_safe_for_environment()

    def test_production_with_empty_key_raises(self):
        s = _settings(SECRET_KEY="", ENVIRONMENT="production")
        with pytest.raises(RuntimeError, match="empty"):
            s.assert_safe_for_environment()

    def test_production_with_strong_key_passes(self):
        s = _settings(
            SECRET_KEY="a" * 64,
            ENVIRONMENT="production",
        )
        s.assert_safe_for_environment()  # must not raise

    def test_prod_alias_also_triggered(self):
        s = _settings(SECRET_KEY="dev-secret-key-change-in-production", ENVIRONMENT="prod")
        with pytest.raises(RuntimeError):
            s.assert_safe_for_environment()


class TestRequiredDeploymentConfig:
    def test_production_missing_required_config_names_every_variable(self):
        s = _settings(SECRET_KEY="a" * 64, ENVIRONMENT="production")
        with pytest.raises(RuntimeError) as exc:
            s.assert_required_config()

        message = str(exc.value)
        assert "DATABASE_URL" in message
        assert "NVIDIA_API_KEY" in message
        assert "CORS_ORIGINS" in message
        # The error must not leak a value.
        assert "postgresql" not in message
        assert "user:password" not in message

    def test_production_with_real_values_passes(self):
        s = _settings(
            SECRET_KEY="a" * 64,
            ENVIRONMENT="production",
            DATABASE_URL="postgresql+asyncpg://app:secret@db.example.com:5432/postgres",
            NVIDIA_API_KEY="nvapi-test-key",
            CORS_ORIGINS="https://habitos.vercel.app",
        )
        s.assert_required_config()  # must not raise

    def test_development_does_not_require_deployment_values(self):
        s = _settings(ENVIRONMENT="development")
        s.assert_required_config()  # must not raise

    def test_cors_wildcard_is_rejected_at_config_load(self):
        with pytest.raises(ValidationError, match="CORS_ORIGINS"):
            _settings(CORS_ORIGINS="*")

    def test_cors_origins_are_normalized(self):
        s = _settings(CORS_ORIGINS="https://habitos.vercel.app/, https://preview.vercel.app")
        assert s.CORS_ORIGINS == [
            "https://habitos.vercel.app",
            "https://preview.vercel.app",
        ]
