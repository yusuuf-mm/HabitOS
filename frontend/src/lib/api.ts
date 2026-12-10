import axios, { type AxiosRequestConfig } from "axios";
import { useAuthStore } from "@/store/authStore";
import { API_BASE_URL } from "@/lib/apiBase";

/**
 * Centralized Axios instance for all backend communication.
 *
 * Automatically injects the active JWT from Zustand auth state into every
 * outgoing request. Components must never make direct fetch calls — always
 * import this instance or the typed API modules built on top of it.
 */
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 30_000,
});

// ---------------------------------------------------------------------------
// Request interceptor: inject Bearer token from Zustand store
// ---------------------------------------------------------------------------
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().tokens?.accessToken;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ---------------------------------------------------------------------------
// Plain-English error messages: users should never see a bare HTTP status
// code (402/404/405/422/…) or an Axios/Pydantic sentence. Translate by
// status, and for 422 by the offending field, into what to do next.
// ---------------------------------------------------------------------------
function fieldMessage422(detail: unknown): string | undefined {
  if (!Array.isArray(detail)) return undefined;
  const entry = detail.find(
    (e) => e && typeof e === "object" && typeof (e as { msg?: unknown }).msg === "string"
  ) as { loc?: unknown; msg: string } | undefined;
  if (!entry) return undefined;
  const field = Array.isArray(entry.loc) ? String(entry.loc[entry.loc.length - 1] ?? "") : "";
  const msg = entry.msg;
  if (/valid email|email address/i.test(msg) || field === "email") {
    return "Please enter a valid email address.";
  }
  if (field === "password") {
    if (/uppercase/i.test(msg)) return "Your password needs at least one capital letter.";
    if (/digit|number/i.test(msg)) return "Your password needs at least one number.";
    if (/at least 8|too short/i.test(msg)) return "Your password needs at least 8 characters.";
    return "Your password needs at least 8 characters, one capital letter, and one number.";
  }
  if (field === "name") return "Please enter your full name.";
  if (/at least 1 character|required|missing/i.test(msg)) {
    return "Please fill in all the required fields.";
  }
  return msg;
}

export function friendlyErrorMessage(
  status: number | undefined,
  detail: unknown,
  detailMessage?: string,
  fallback?: string
): string {
  const raw =
    detailMessage && !/status code \d+/i.test(detailMessage) ? detailMessage : undefined;
  if (!status) {
    return "We can't reach the server. Check your internet connection — or wait about 30 seconds if the server is waking up — and try again.";
  }
  switch (status) {
    case 401:
      return raw ?? "Incorrect email or password. Please check your details and try again.";
    case 402:
      return "The server isn't available right now — it may be waking up or restarting. Please wait a moment and try again.";
    case 403:
      return raw ?? "You don't have permission to do that. Please sign in and try again.";
    case 404:
      return raw ?? "We couldn't find what you asked for. Please refresh the page and try again.";
    case 405:
      return "The form couldn't be sent properly. Please refresh the page and try again.";
    case 409:
      return /already/i.test(raw ?? "")
        ? "An account with this email already exists. Try signing in instead."
        : (raw ?? "That already exists. Please use different details and try again.");
    case 422:
      return (
        fieldMessage422(detail) ??
        raw ??
        "Some of the details need fixing. Please check the form and try again."
      );
    case 429:
      return raw ?? "Too many attempts. Please wait a moment and try again.";
    default:
      if (status >= 500) {
        return (
          raw ??
          "Our server is having trouble right now — it may be waking up. Please wait a moment and try again."
        );
      }
      return raw ?? fallback ?? "Something went wrong. Please try again.";
  }
}

// ---------------------------------------------------------------------------
// Response interceptor: unwrap Axios envelope so callers receive the JSON body
// directly (matching the old apiCall contract)
// ---------------------------------------------------------------------------
api.interceptors.response.use(
  (res) => res.data,
  (err) => {
    const status = err.response?.status;
    const detail = err.response?.data?.detail;
    const detailMessage =
      typeof detail === "string"
        ? detail
        : Array.isArray(detail)
          ? detail.find((entry) => typeof entry?.msg === "string")?.msg
          : detail && typeof detail === "object"
            ? detail.message
            : undefined;
    const message =
      err.response?.data?.message ||
      friendlyErrorMessage(status, detail, detailMessage, err.message);
    // Surface FastAPI's machine-readable detail code so callers can distinguish
    // a stale week preview from a transient failure without parsing prose.
    const code =
      detail && typeof detail === "object" && detail.code
        ? String(detail.code)
        : "API_ERROR";
    return Promise.reject({ code, message, status, detail });
  },
);

// ---------------------------------------------------------------------------
// Typed helper – keeps request bodies neat
// ---------------------------------------------------------------------------
export async function apiGet<T>(
  url: string,
  config?: AxiosRequestConfig,
): Promise<T> {
  return api.get(url, config) as unknown as Promise<T>;
}

export async function apiPost<T>(
  url: string,
  data?: unknown,
  config?: AxiosRequestConfig,
): Promise<T> {
  return api.post(url, data, config) as unknown as Promise<T>;
}

export async function apiPut<T>(
  url: string,
  data?: unknown,
  config?: AxiosRequestConfig,
): Promise<T> {
  return api.put(url, data, config) as unknown as Promise<T>;
}

export async function apiDelete<T>(
  url: string,
  config?: AxiosRequestConfig,
): Promise<T> {
  return api.delete(url, config) as unknown as Promise<T>;
}

export default api;
