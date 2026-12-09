"""CORS must use the explicit allow-list and never an unlisted origin."""

from __future__ import annotations

import pytest
from httpx import ASGITransport, AsyncClient

from app.core.config import settings
from app.main import app


@pytest.mark.asyncio
async def test_cors_rejects_unlisted_origin():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.get(
            "/health",
            headers={"Origin": "https://not-allowed.example"},
        )

    assert "access-control-allow-origin" not in response.headers


@pytest.mark.asyncio
async def test_cors_allows_a_configured_origin():
    origin = settings.CORS_ORIGINS[0]
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.get("/health", headers={"Origin": origin})

    assert response.headers["access-control-allow-origin"] == origin
