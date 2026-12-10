"""MOCKED unit tests for rate limiting / daily cap. No network or DB."""

import pytest
from fastapi import HTTPException

from app.api.v1 import helper
from app.core.config import settings
from app.services import rate_limit
from app.services.rate_limit import RateLimiter, client_ip, limiter


@pytest.fixture(autouse=True)
def _clean_limiter():
    limiter.clear()
    yield
    limiter.clear()


def test_limiter_allows_up_to_limit_then_429():
    rl = RateLimiter()
    rl.enforce("b", 2, 60, "slow down")
    rl.enforce("b", 2, 60, "slow down")
    with pytest.raises(HTTPException) as excinfo:
        rl.enforce("b", 2, 60, "slow down")
    assert excinfo.value.status_code == 429
    assert excinfo.value.detail == "slow down"
    assert int(excinfo.value.headers["Retry-After"]) >= 1


def test_limiter_buckets_are_independent_and_expire(monkeypatch):
    clock = [1000.0]
    monkeypatch.setattr(rate_limit.time, "monotonic", lambda: clock[0])
    rl = RateLimiter()
    rl.enforce("a", 1, 60, "slow down")
    rl.enforce("other", 1, 60, "slow down")  # different bucket: fine
    with pytest.raises(HTTPException):
        rl.enforce("a", 1, 60, "slow down")
    clock[0] += 61  # window expired
    rl.enforce("a", 1, 60, "slow down")


def test_client_ip_prefers_forwarded_for():
    class Client:
        host = "9.9.9.9"

    class Req:
        headers = {"x-forwarded-for": "1.2.3.4, 5.6.7.8"}
        client = Client()

    assert client_ip(Req()) == "1.2.3.4"  # type: ignore[arg-type]

    class ReqNoForward:
        headers = {}
        client = Client()

    assert client_ip(ReqNoForward()) == "9.9.9.9"  # type: ignore[arg-type]


def test_helper_per_user_minute_limit(monkeypatch):
    monkeypatch.setattr(settings, "HELPER_DRAFT_RATE_LIMIT_PER_MINUTE", 2)
    monkeypatch.setattr(settings, "HELPER_DRAFT_IP_RATE_LIMIT_PER_MINUTE", 100)
    monkeypatch.setattr(settings, "HELPER_DAILY_CAP", 100)
    helper._enforce_draft_limits("user-1", "1.1.1.1")
    helper._enforce_draft_limits("user-1", "1.1.1.1")
    with pytest.raises(HTTPException) as excinfo:
        helper._enforce_draft_limits("user-1", "1.1.1.1")
    assert excinfo.value.status_code == 429
    assert "Too many draft requests" in excinfo.value.detail


def test_helper_per_ip_limit_across_users(monkeypatch):
    monkeypatch.setattr(settings, "HELPER_DRAFT_RATE_LIMIT_PER_MINUTE", 100)
    monkeypatch.setattr(settings, "HELPER_DRAFT_IP_RATE_LIMIT_PER_MINUTE", 2)
    monkeypatch.setattr(settings, "HELPER_DAILY_CAP", 100)
    helper._enforce_draft_limits("user-1", "2.2.2.2")
    helper._enforce_draft_limits("user-2", "2.2.2.2")
    with pytest.raises(HTTPException) as excinfo:
        helper._enforce_draft_limits("user-3", "2.2.2.2")
    assert excinfo.value.status_code == 429
    assert "from this network" in excinfo.value.detail


def test_helper_daily_cap_message(monkeypatch):
    monkeypatch.setattr(settings, "HELPER_DRAFT_RATE_LIMIT_PER_MINUTE", 100)
    monkeypatch.setattr(settings, "HELPER_DRAFT_IP_RATE_LIMIT_PER_MINUTE", 100)
    monkeypatch.setattr(settings, "HELPER_DAILY_CAP", 2)
    helper._enforce_draft_limits("user-1", "3.3.3.3")
    helper._enforce_draft_limits("user-1", "3.3.3.3")
    with pytest.raises(HTTPException) as excinfo:
        helper._enforce_draft_limits("user-1", "3.3.3.3")
    assert excinfo.value.status_code == 429
    assert excinfo.value.detail.startswith("Daily limit reached")
    # A different user is unaffected by user-1's daily cap.
    helper._enforce_draft_limits("user-2", "3.3.3.3")
