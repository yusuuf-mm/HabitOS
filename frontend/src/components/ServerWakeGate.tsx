import { useCallback, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { HEALTH_URL } from "@/lib/apiBase";

type WakePhase = "checking" | "waking" | "failed" | "ready";

const WAKE_DELAY_MS = 2_000;

/**
 * Calls the backend's cheap liveness endpoint once on load.
 *
 * The app renders normally underneath. If the call is still pending after two
 * seconds, an honest waking overlay appears; it disappears as soon as /health
 * answers. A failed call shows a retry state instead. There is deliberately no
 * progress bar because the frontend cannot know how long a cold start takes.
 */
export function ServerWakeGate({ children }: { children: ReactNode }) {
  const [phase, setPhase] = useState<WakePhase>("checking");
  const timerRef = useRef<number | null>(null);
  const controllerRef = useRef<AbortController | null>(null);

  const clearWakeTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const check = useCallback(() => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;

    setPhase("checking");
    clearWakeTimer();
    timerRef.current = window.setTimeout(() => {
      setPhase((current) => (current === "checking" ? "waking" : current));
    }, WAKE_DELAY_MS);

    if (typeof globalThis.fetch !== "function") {
      clearWakeTimer();
      setPhase("failed");
      return;
    }

    globalThis
      .fetch(HEALTH_URL, {
        method: "GET",
        cache: "no-store",
        signal: controller.signal,
      })
      .then((response) => {
        if (controller.signal.aborted || controllerRef.current !== controller) {
          return;
        }
        if (!response.ok) {
          throw new Error(`Health check failed with ${response.status}`);
        }
        setPhase("ready");
      })
      .catch(() => {
        if (controller.signal.aborted || controllerRef.current !== controller) {
          return;
        }
        setPhase("failed");
      })
      .finally(() => {
        if (controllerRef.current === controller) {
          clearWakeTimer();
        }
      });
  }, [clearWakeTimer]);

  useEffect(() => {
    check();
    return () => {
      controllerRef.current?.abort();
      clearWakeTimer();
    };
  }, [check, clearWakeTimer]);

  return (
    <>
      {children}

      {phase === "waking" && (
        <div
          role="status"
          aria-live="polite"
          aria-busy="true"
          data-testid="server-wake-overlay"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-background/95 px-6 backdrop-blur-sm"
        >
          <div className="max-w-md text-center">
            <p className="text-lg font-medium text-foreground">
              Waking the server, this can take about 30 seconds
            </p>
          </div>
        </div>
      )}

      {phase === "failed" && (
        <div
          role="alert"
          data-testid="server-wake-failed"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-background/95 px-6 backdrop-blur-sm"
        >
          <div className="max-w-md text-center">
            <p className="text-lg font-medium text-foreground">The server is not responding.</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Check your connection and try again.
            </p>
            <button
              type="button"
              onClick={check}
              className="mt-6 inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              Retry
            </button>
          </div>
        </div>
      )}
    </>
  );
}
