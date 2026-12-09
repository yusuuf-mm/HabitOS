/**
 * Resolve the backend origin from VITE_API_URL.
 *
 * VITE_API_URL may be either the Railway origin (recommended) or a full API
 * base ending in /api/v1. Keeping both forms working avoids a confusing
 * double-prefix when the variable is configured in Vercel.
 */
const rawApiUrl = (import.meta.env.VITE_API_URL ?? "").trim();
const trimmedApiUrl = rawApiUrl.replace(/\/+$/, "");
const configuredOrigin = trimmedApiUrl.endsWith("/api/v1")
  ? trimmedApiUrl.slice(0, -"/api/v1".length)
  : trimmedApiUrl;

export const API_ORIGIN = configuredOrigin;

export const API_BASE_URL = API_ORIGIN ? `${API_ORIGIN}/api/v1` : "/api/v1";

export const HEALTH_URL = API_ORIGIN ? `${API_ORIGIN}/health` : "/health";
