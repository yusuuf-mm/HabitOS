"""In-memory sliding-window rate limiting for expensive endpoints.

Single-worker deployment (Railway Free runs one Uvicorn worker), so plain
in-process buckets are sufficient and honest: limits reset on restart and
are not shared across replicas.
"""

import collections
import math
import time

from fastapi import HTTPException, Request


def client_ip(request: Request) -> str:
    forwarded = request.headers.get("x-forwarded-for", "")
    if forwarded:
        first = forwarded.split(",")[0].strip()
        if first:
            return first
    if request.client and request.client.host:
        return request.client.host
    return "unknown"


class RateLimiter:
    def __init__(self) -> None:
        self._events: dict[str, collections.deque[float]] = {}

    def clear(self) -> None:
        self._events.clear()

    def enforce(
        self,
        bucket: str,
        limit: int,
        window_seconds: int,
        message: str,
    ) -> None:
        """Record one attempt in `bucket` or raise 429 with `message`."""
        if limit <= 0:
            return
        now = time.monotonic()
        events = self._events.setdefault(bucket, collections.deque())
        cutoff = now - window_seconds
        while events and events[0] <= cutoff:
            events.popleft()
        if len(events) >= limit:
            retry_after = max(1, math.ceil(events[0] + window_seconds - now))
            raise HTTPException(
                status_code=429,
                detail=message,
                headers={"Retry-After": str(retry_after)},
            )
        events.append(now)


limiter = RateLimiter()
