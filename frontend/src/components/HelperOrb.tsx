import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CalendarClock, Flag, ListTodo, Mic, Plus, Sparkles, Trash2, X } from "lucide-react";
import {
  HelperPanel,
  type HelperOrbState,
  type HelperVoiceProps,
} from "@/components/HelperPanel";
import {
  useSpeechRecognition,
  VOICE_UNSUPPORTED_MESSAGE,
} from "@/hooks/useSpeechRecognition";
import { apiClient } from "@/services/apiClient";
import { addDays, localISODate } from "@/lib/localDate";
import { cn } from "@/lib/utils";
import type { RangeEntry } from "@/types/dashboard";

type OrbState = HelperOrbState | "unavailable";
type AssistantTab = "ask" | "todos";

export function HelperOrb({
  onChanged,
  openTriggerNonce,
}: {
  onChanged?: () => void;
  openTriggerNonce?: number;
}) {
  const [state, setState] = useState<OrbState>("idle");
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<AssistantTab>("ask");
  const [todos, setTodos] = useState<RangeEntry[]>([]);
  const [todosLoaded, setTodosLoaded] = useState(false);
  const [todosLoading, setTodosLoading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (openTriggerNonce && openTriggerNonce > 0) {
      setOpen(true);
    }
  }, [openTriggerNonce]);

  const [voiceTranscript, setVoiceTranscript] = useState<
    { text: string; nonce: number } | undefined
  >(undefined);
  const doneTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const transcriptNonce = useRef(0);

  const handleFinalTranscript = useCallback((text: string) => {
    transcriptNonce.current += 1;
    setVoiceTranscript({ text, nonce: transcriptNonce.current });
  }, []);
  const voice = useSpeechRecognition({ onFinalTranscript: handleFinalTranscript });

  useEffect(() => {
    let cancelled = false;
    apiClient.helper
      .getStatus()
      .then((s) => {
        if (!cancelled && !s.configured) setState("unavailable");
      })
      .catch(() => {
        if (!cancelled) setState("unavailable");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const loadTodos = useCallback(async () => {
    if (!apiClient.items?.getRange) return;
    setTodosLoading(true);
    try {
      const today = new Date();
      const entries = await apiClient.items.getRange(
        localISODate(today),
        localISODate(addDays(today, 14)),
      );
      if (Array.isArray(entries)) {
        setTodos(entries);
      }
    } catch {
      // Keep existing state if items could not be fetched
    } finally {
      setTodosLoading(false);
      setTodosLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (open && activeTab === "todos" && !todosLoaded) {
      void loadTodos();
    }
  }, [open, activeTab, todosLoaded, loadTodos]);

  useEffect(() => {
    if (state === "done") {
      doneTimer.current = setTimeout(() => setState("idle"), 2500);
    }
    return () => {
      if (doneTimer.current) clearTimeout(doneTimer.current);
    };
  }, [state]);

  const unavailable = state === "unavailable";
  const displayState: OrbState =
    voice.status.state === "error"
      ? "error"
      : voice.status.state === "listening"
        ? "listening"
        : voice.status.state === "processing"
          ? "processing"
          : state;

  const handleState = (s: HelperOrbState) => setState(s);

  const openPanel = () => {
    setOpen(true);
  };

  const closePanel = () => {
    if (voice.status.state === "listening" || voice.status.state === "processing") {
      voice.stop();
    }
    setOpen(false);
  };

  const handleRemoveTodo = async (itemId: string) => {
    if (!apiClient.items?.remove || deletingId) return;
    setDeletingId(itemId);
    try {
      await apiClient.items.remove(itemId);
      setTodos((prev) => prev.filter((item) => item.itemId !== itemId));
      onChanged?.();
    } catch {
      // Leave item intact if delete fails
    } finally {
      setDeletingId(null);
    }
  };

  const voiceButtonLabel = !voice.supported
    ? VOICE_UNSUPPORTED_MESSAGE
    : voice.status.state === "listening"
      ? "Stop voice input"
      : "Start voice input";

  const voiceProps: HelperVoiceProps = {
    supported: voice.supported,
    status: voice.status,
    onStart: voice.start,
    onStop: voice.stop,
    onReset: voice.reset,
  };

  const stateLabel: Record<OrbState, string> = {
    idle: "",
    thinking: "thinking",
    needsYou: "needs your attention",
    done: "done",
    error: "needs a retry",
    listening: "listening",
    processing: "processing",
    unavailable: "unavailable",
  };

  return createPortal(
    <>
      <button
        type="button"
        aria-label={`Plan assistant${stateLabel[displayState] ? ` — ${stateLabel[displayState]}` : ""}`}
        onClick={openPanel}
        className="tactile-press fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-4 z-40 flex h-12 items-center gap-2.5 rounded-full border border-border bg-card px-3.5 shadow-lg hover:border-accent/60 hover:shadow-xl sm:bottom-[max(1.5rem,env(safe-area-inset-bottom))] sm:right-6"
      >
        <svg
          viewBox="0 0 40 40"
          className={`h-7 w-7 shrink-0 ${
            displayState === "thinking" ||
            displayState === "listening" ||
            displayState === "processing"
              ? "text-accent motion-safe:animate-spin"
              : displayState === "error"
                ? "text-destructive"
                : displayState === "unavailable"
                  ? "text-zinc-400"
                  : displayState === "done"
                    ? "text-emerald-500"
                    : "text-accent"
          }`}
          aria-hidden="true"
        >
          <circle
            cx="20"
            cy="20"
            r="16"
            fill={displayState === "needsYou" ? "currentColor" : "none"}
            fillOpacity={displayState === "needsYou" ? 0.18 : undefined}
            stroke="currentColor"
            strokeWidth="2.2"
            strokeDasharray={
              displayState === "thinking" ||
              displayState === "listening" ||
              displayState === "processing"
                ? "6 4"
                : undefined
            }
          />
          <circle cx="20" cy="20" r="10" fill="none" stroke="currentColor" strokeWidth="2" />
          {displayState === "error" ? (
            <path d="M15 15 L25 25 M25 15 L15 25" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          ) : displayState === "done" ? (
            <path d="M15 20 L19 24 L26 16" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          ) : (
            <circle cx="20" cy="20" r="3" fill="currentColor" />
          )}
        </svg>
        <span className="hidden text-xs font-semibold text-foreground sm:inline">
          Plan assistant
        </span>
        {displayState === "needsYou" && (
          <span
            className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full bg-accent ring-2 ring-card motion-safe:animate-pulse"
            aria-hidden="true"
          />
        )}
      </button>

      {displayState === "error" && !open && (
        <button
          type="button"
          onClick={openPanel}
          className="fixed bottom-[calc(env(safe-area-inset-bottom)+5rem)] right-4 z-40 rounded-full border border-border bg-card px-3 py-1 text-xs shadow sm:bottom-[calc(env(safe-area-inset-bottom)+5.5rem)] sm:right-6"
          aria-label="Retry plan assistant"
        >
          Retry
        </button>
      )}

      {open && (
        <div
          role="dialog"
          aria-label="Plan assistant"
          className="reveal-stagger fixed inset-x-0 bottom-0 z-50 flex max-h-[85vh] flex-col overflow-hidden rounded-t-2xl border border-border bg-card pb-[env(safe-area-inset-bottom)] shadow-2xl sm:inset-x-auto sm:bottom-5 sm:right-5 sm:top-auto sm:max-h-[min(640px,calc(100vh-2.5rem))] sm:w-[27rem] sm:max-w-[92vw] sm:rounded-2xl"
        >
          <div className="flex items-center justify-between gap-2 border-b border-border bg-secondary/45 px-4 py-3">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-accent" aria-hidden="true" />
              <h2 className="text-sm font-semibold text-foreground">Plan assistant</h2>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={!voice.supported || unavailable}
                aria-disabled={!voice.supported || unavailable}
                aria-label={voiceButtonLabel}
                aria-pressed={voice.supported && voice.status.state === "listening"}
                title={voiceButtonLabel}
                onClick={() => {
                  if (voice.status.state === "listening") voice.stop();
                  else voice.start();
                }}
                className="rounded-lg p-1.5 text-muted-foreground hover:bg-secondary disabled:opacity-50"
              >
                <Mic className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={closePanel}
                aria-label="Close plan assistant"
                className="rounded-lg p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="flex gap-1 border-b border-border bg-background/50 px-4 py-2">
            <button
              type="button"
              onClick={() => setActiveTab("ask")}
              className={cn(
                "flex flex-1 items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors",
                activeTab === "ask"
                  ? "bg-card text-foreground shadow-sm ring-1 ring-border"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Sparkles className="h-3.5 w-3.5 text-accent" />
              Ask &amp; capture
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("todos")}
              className={cn(
                "flex flex-1 items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors",
                activeTab === "todos"
                  ? "bg-card text-foreground shadow-sm ring-1 ring-border"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <ListTodo className="h-3.5 w-3.5 text-accent" />
              Assistant to-dos
            </button>
          </div>

          <div className="calendar-scroll flex-1 overflow-y-auto p-4 sm:p-5">
            {activeTab === "todos" ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs text-muted-foreground">
                    Captured deadlines &amp; fixed appointments (next 14 days)
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab("ask")}
                    className="inline-flex items-center gap-1 rounded-full bg-accent/12 px-2.5 py-1 text-xs font-medium text-accent hover:bg-accent/20"
                  >
                    <Plus className="h-3 w-3" />
                    Add
                  </button>
                </div>

                {todosLoading ? (
                  <p className="py-6 text-center text-xs text-muted-foreground">
                    Loading assistant to-dos...
                  </p>
                ) : todos.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-border p-5 text-center">
                    <p className="text-sm font-medium text-foreground">No assistant to-dos yet</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Use Ask &amp; capture to turn natural notes like &ldquo;Dentist Tuesday at
                      10am&rdquo; or &ldquo;Report deadline Friday&rdquo; into scheduled items.
                    </p>
                  </div>
                ) : (
                  <ul className="space-y-2">
                    {todos.map((item) => {
                      const isDeadline = item.kind === "deadline";
                      return (
                        <li
                          key={`${item.itemId}-${item.date}`}
                          className="flex items-center gap-2.5 rounded-xl border border-border bg-background/70 px-3 py-2.5"
                        >
                          {isDeadline ? (
                            <Flag className="h-4 w-4 shrink-0 text-warning" />
                          ) : (
                            <CalendarClock className="h-4 w-4 shrink-0 text-accent" />
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-foreground">
                              {item.title}
                            </p>
                            <p className="font-mono text-xs text-muted-foreground">
                              {isDeadline
                                ? `Deadline · Due ${item.dueOn ?? item.date}`
                                : `${item.date}${item.startTime ? ` · ${item.startTime}–${item.endTime}` : ""}`}
                            </p>
                          </div>
                          <button
                            type="button"
                            disabled={deletingId === item.itemId}
                            onClick={() => void handleRemoveTodo(item.itemId)}
                            aria-label={`Remove ${item.title}`}
                            className="rounded-lg p-1.5 text-muted-foreground hover:bg-secondary hover:text-destructive disabled:opacity-40"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            ) : state === "unavailable" ? (
              <p className="text-sm text-muted-foreground">
                The assistant isn&apos;t switched on for this workspace yet.
              </p>
            ) : (
              <HelperPanel
                date={localISODate(new Date())}
                onConfirmed={() => {
                  setTodosLoaded(false);
                  onChanged?.();
                }}
                onStateChange={handleState}
                voiceTranscript={voiceTranscript}
                voice={voiceProps}
              />
            )}
          </div>
        </div>
      )}
    </>,
    document.body
  );
}
