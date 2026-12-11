import { useEffect, useMemo, useState } from "react";
import {
  Flag,
  Link2,
  Lock,
  Plus,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Undo2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ObjectiveShape } from "@/components/ObjectiveShape";
import { resolveObjective } from "@/lib/objectivePalette";
import { resolveHabitColor } from "@/lib/habitColors";
import { localISODate } from "@/lib/localDate";
import { declineSentence, declineSummary, relaxationSentence } from "@/lib/declines";
import { summariseChanges, type PlanSession } from "@/lib/planDiff";
import { apiClient } from "@/services/apiClient";
import { cn } from "@/lib/utils";
import type {
  DailySchedule,
  ForcedIncludeResult,
} from "@/types";
import type {
  RangeEntry,
  SelectedBlock,
  SessionBlock,
  WeekDayData,
} from "@/types/dashboard";

interface TodayFlowPanelProps {
  day: WeekDayData | null;
  onOpenBlock: (block: SelectedBlock) => void;
  onChanged: () => void;
  onPlanWeek?: () => void;
  onOpenAssistant?: () => void;
}

function toMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
}

function formatDayHeading(dateStr: string, todayStr: string): string {
  const date = new Date(`${dateStr}T00:00:00`);
  const formatted = date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
  });
  return dateStr === todayStr ? `Today · ${formatted}` : formatted;
}

function sourceBadgeText(source?: WeekDayData["planSource"]): string | null {
  if (source === "committed") return "Committed baseline";
  if (source === "draft") return "Draft plan";
  if (source === "fallback") return "Re-planned today";
  return null;
}

export function TodayFlowPanel({
  day,
  onOpenBlock,
  onChanged,
  onPlanWeek,
  onOpenAssistant,
}: TodayFlowPanelProps) {
  const todayStr = localISODate(new Date());
  const isToday = day?.date === todayStr;

  const [busySessionId, setBusySessionId] = useState<string | null>(null);
  const [dayActionBusy, setDayActionBusy] = useState<null | "replan" | "commit">(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [changeSentences, setChangeSentences] = useState<string[]>([]);
  const [daySchedule, setDaySchedule] = useState<DailySchedule | null>(null);
  const [forcedFor, setForcedFor] = useState<string | null>(null);
  const [forcedResults, setForcedResults] = useState<Record<string, ForcedIncludeResult>>({});

  // Fetch full day schedule metadata (declines, planRevision details) for the selected day
  useEffect(() => {
    if (!day?.date || day.unavailable) {
      setDaySchedule(null);
      return;
    }
    let cancelled = false;
    setNotice(null);
    setChangeSentences([]);
    setForcedResults({});
    apiClient.schedule
      .getSchedule(day.date)
      .then((res) => {
        if (!cancelled) setDaySchedule(res.data);
      })
      .catch(() => {
        if (!cancelled) setDaySchedule(null);
      });
    return () => {
      cancelled = true;
    };
  }, [day?.date, day?.unavailable, day?.sessions.length]);

  const timelineItems = useMemo(() => {
    if (!day) return [];
    type Item =
      | { kind: "session"; start: number; session: SessionBlock }
      | { kind: "commitment"; start: number; item: RangeEntry };
    const merged: Item[] = [
      ...day.sessions.map((session) => ({
        kind: "session" as const,
        start: toMinutes(session.startTime),
        session,
      })),
      ...day.commitments.map((item) => ({
        kind: "commitment" as const,
        start: item.startTime ? toMinutes(item.startTime) : 24 * 60,
        item,
      })),
    ];
    return merged.sort((a, b) => a.start - b.start);
  }, [day]);

  const now = new Date();
  const nowMinutes = now.getHours() * 60 + now.getMinutes();

  const spotlightSession = useMemo(() => {
    if (!day || !isToday) return null;
    const active = day.sessions.filter((s) => !s.releasedAt && !s.completed);
    return (
      active.find((s) => toMinutes(s.endTime) > nowMinutes) ??
      active[0] ??
      null
    );
  }, [day, isToday, nowMinutes]);

  const activeSessions = day?.sessions.filter((s) => !s.releasedAt) ?? [];
  const completedCount = activeSessions.filter((s) => s.completed).length;
  const totalMinutes = activeSessions.reduce((sum, s) => sum + s.duration, 0);

  const toggleComplete = async (session: SessionBlock) => {
    if (session.releasedAt || busySessionId) return;
    setBusySessionId(session.id);
    setNotice(null);
    try {
      if (session.completed) {
        await apiClient.schedule.markBehaviorIncomplete(session.id);
      } else {
        await apiClient.schedule.markBehaviorComplete(session.id);
      }
      onChanged();
    } catch (err) {
      setNotice((err as { message?: string }).message ?? "Could not update session status.");
    } finally {
      setBusySessionId(null);
    }
  };

  const handleRelease = async (session: SessionBlock) => {
    if (session.releasedAt || session.completed || busySessionId) return;
    setBusySessionId(session.id);
    setNotice(null);
    try {
      await apiClient.schedule.releaseSession(session.id);
      setNotice(`Released ${session.title}. It won't count against your rate.`);
      onChanged();
    } catch (err) {
      setNotice((err as { message?: string }).message ?? "That session could not be released.");
    } finally {
      setBusySessionId(null);
    }
  };

  const handleReplanToday = async () => {
    if (!day) return;
    setDayActionBusy("replan");
    setNotice(null);
    try {
      const before: PlanSession[] = day.sessions.map((s) => ({
        id: s.id,
        behaviorId: s.id,
        startTime: s.startTime,
        duration: s.duration,
        isCompleted: s.completed,
        behavior: { name: s.behaviorName },
      }));
      await apiClient.schedule.reoptimize();
      const fresh = await apiClient.schedule.getSchedule(day.date);
      setDaySchedule(fresh.data);
      const after: PlanSession[] = (fresh.data.scheduledBehaviors ?? []).map((sb) => ({
        id: sb.id,
        plannedSessionId: sb.plannedSessionId,
        behaviorId: sb.behaviorId,
        startTime: sb.startTime,
        duration: sb.duration,
        isCompleted: sb.isCompleted,
        behavior: { name: sb.behavior?.name },
      }));
      const diff = summariseChanges(before, after);
      setChangeSentences(diff.sentences);
      onChanged();
    } catch (err) {
      setNotice(
        (err as { message?: string }).message ??
          "The day could not be re-planned. Nothing was changed.",
      );
    } finally {
      setDayActionBusy(null);
    }
  };

  const handleCommitDay = async () => {
    setDayActionBusy("commit");
    setNotice(null);
    try {
      const res = await apiClient.schedule.commitDay();
      setNotice(res.message ?? "Your day is committed as today's baseline.");
      onChanged();
    } catch (err) {
      setNotice((err as { message?: string }).message ?? "The day could not be committed.");
    } finally {
      setDayActionBusy(null);
    }
  };

  const handleForcedInclude = async (behaviorId: string) => {
    if (!day) return;
    setForcedFor(behaviorId);
    try {
      const res = await apiClient.optimization.forcedInclude([behaviorId], day.date);
      setForcedResults((prev) => ({ ...prev, [behaviorId]: res.data }));
    } catch (err) {
      setNotice(
        (err as { message?: string }).message ??
          "The what-if check could not run; your plan is unchanged.",
      );
    } finally {
      setForcedFor(null);
    }
  };

  if (!day) {
    return (
      <section aria-label="Day flow" className="workspace-surface p-5">
        <p className="text-sm text-muted-foreground">Select a day to view its flow.</p>
      </section>
    );
  }

  const declines = daySchedule?.declines ?? [];
  const badge = sourceBadgeText(day.planSource);
  const isEmpty =
    !day.unavailable &&
    day.sessions.length === 0 &&
    day.commitments.length === 0 &&
    day.deadlines.length === 0;

  return (
    <section aria-label="Day flow" className="workspace-surface flex flex-col gap-5 p-5">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            {isToday ? "Living today" : "Selected day"}
          </p>
          <h2 className="mt-0.5 text-lg font-semibold tracking-tight text-foreground">
            {formatDayHeading(day.date, todayStr)}
          </h2>
          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            {badge && (
              <span className="rounded-full bg-secondary px-2.5 py-0.5 font-medium text-foreground">
                {badge}
              </span>
            )}
            {activeSessions.length > 0 && (
              <span className="font-mono tabular-nums">
                {completedCount}/{activeSessions.length} done · {totalMinutes}m
              </span>
            )}
          </div>
        </div>
        {onOpenAssistant && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onOpenAssistant}
            className="tactile-press shrink-0 gap-1 rounded-full px-2.5 text-xs"
            title="Capture a to-do, appointment, or deadline with Assistant"
          >
            <Plus className="h-3.5 w-3.5 text-accent" />
            Add to-do
          </Button>
        )}
      </div>

      {/* Spotlight for current / next session today */}
      {spotlightSession && (
        <div className="rounded-xl border border-accent/25 bg-accent/8 px-3.5 py-3">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-medium uppercase tracking-wider text-accent">
              <Sparkles className="h-3 w-3" />
              {toMinutes(spotlightSession.startTime) <= nowMinutes ? "In window now" : "Up next"}
            </span>
            <span className="font-mono text-xs text-foreground">
              {spotlightSession.startTime}–{spotlightSession.endTime}
            </span>
          </div>
          <div className="mt-1.5 flex items-center justify-between gap-2">
            <p className="truncate text-sm font-medium text-foreground">
              {spotlightSession.title}
            </p>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              disabled={busySessionId === spotlightSession.id}
              onClick={() => void toggleComplete(spotlightSession)}
              className="h-7 rounded-full bg-card/80 px-2.5 text-xs font-medium text-accent hover:bg-card"
            >
              Done
            </Button>
          </div>
        </div>
      )}

      {/* Deadlines for this day */}
      {day.deadlines.length > 0 && (
        <div className="space-y-1.5">
          {day.deadlines.map((dl) => (
            <button
              key={dl.itemId}
              type="button"
              onClick={() => onOpenBlock({ type: "deadline", day, item: dl })}
              className="tactile-press flex w-full items-center gap-2 rounded-xl border border-warning/30 bg-warning/10 px-3 py-2 text-left text-xs font-medium text-foreground hover:bg-warning/15"
            >
              <Flag className="h-3.5 w-3.5 shrink-0 text-warning" />
              <span className="truncate">{dl.title}</span>
              <span className="ml-auto shrink-0 font-mono text-[11px] text-muted-foreground">
                Due
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Stream */}
      {day.unavailable ? (
        <div className="rounded-xl border border-amber-300/60 bg-amber-50/70 p-4 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-100">
          This day&apos;s schedule could not be loaded. Try refreshing from the top banner.
        </div>
      ) : isEmpty ? (
        <div className="rounded-xl border border-dashed border-border/90 bg-background/50 p-5 text-center">
          <p className="text-sm font-medium text-foreground">Room to breathe</p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            Nothing is scheduled for this day yet. Plan your week to place your habits, or drop a
            commitment into the Plan Assistant.
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {onPlanWeek && (
              <Button size="sm" onClick={onPlanWeek} className="rounded-full">
                Shape week
              </Button>
            )}
            {onOpenAssistant && (
              <Button size="sm" variant="outline" onClick={onOpenAssistant} className="rounded-full">
                Open assistant
              </Button>
            )}
          </div>
        </div>
      ) : (
        <ol className="space-y-2" aria-label="Day timeline">
          {timelineItems.map((entry, idx) => {
            if (entry.kind === "commitment") {
              const c = entry.item;
              return (
                <li
                  key={`c-${c.itemId}`}
                  style={{ "--stagger": idx } as React.CSSProperties}
                  className="reveal-stagger"
                >
                  <button
                    type="button"
                    onClick={() => onOpenBlock({ type: "commitment", day, item: c })}
                    className="tactile-press flex w-full items-center gap-3 rounded-xl border border-dashed border-zinc-400/80 commitment-hatch px-3 py-2.5 text-left hover:border-foreground/40"
                  >
                    <Lock className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-foreground">{c.title}</p>
                      <p className="font-mono text-[11px] text-muted-foreground">
                        {c.startTime && c.endTime ? `${c.startTime}–${c.endTime}` : "Fixed"} · Fixed
                      </p>
                    </div>
                  </button>
                </li>
              );
            }

            const s = entry.session;
            const style = resolveObjective(s.objectiveName);
            const habitColor = resolveHabitColor(s.behaviorName || s.title);
            const released = Boolean(s.releasedAt);
            const busy = busySessionId === s.id;

            return (
              <li
                key={`s-${s.id}`}
                style={{
                  "--stagger": idx,
                  borderLeftColor: released ? undefined : habitColor.bar,
                } as React.CSSProperties}
                className={cn(
                  "reveal-stagger group flex items-center gap-2.5 rounded-xl border px-3 py-2.5 transition-colors",
                  released
                    ? "border-dashed border-zinc-400/70 commitment-hatch opacity-65"
                    : s.completed
                      ? "border-border border-l-[3.5px] bg-secondary/55"
                      : "border-border border-l-[3.5px] bg-background/70 hover:bg-secondary/40",
                )}
              >
                <button
                  type="button"
                  disabled={released || busy}
                  onClick={() => void toggleComplete(s)}
                  aria-label={
                    released
                      ? `${s.title} was released`
                      : s.completed
                        ? `Mark ${s.title} incomplete`
                        : `Complete ${s.title}`
                  }
                  className={cn(
                    "tactile-press flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    released
                      ? "cursor-not-allowed border-zinc-400/60"
                      : s.completed
                        ? "border-accent bg-accent text-accent-foreground"
                        : "border-border bg-card hover:border-accent",
                  )}
                >
                  {s.completed && (
                    <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
                      <path
                        d="M3.5 8.5L6.5 11.5L12.5 5"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="animate-check-stroke"
                      />
                    </svg>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => onOpenBlock({ type: "session", day, session: s })}
                  className="min-w-0 flex-1 text-left focus-visible:outline-none"
                >
                  <div className="flex items-center gap-1.5">
                    <ObjectiveShape
                      shape={style.shape}
                      color={released ? "currentColor" : style.swatch}
                      stroke={released ? undefined : style.ink}
                      size={11}
                      className="shrink-0"
                    />
                    <span
                      className={cn(
                        "truncate text-sm font-medium",
                        s.completed ? "text-muted-foreground line-through" : "text-foreground",
                      )}
                    >
                      {s.title}
                    </span>
                  </div>
                  <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                    {s.startTime}–{s.endTime} · {s.duration}m
                    {released ? " · Released" : ""}
                  </p>
                </button>

                {!released && !s.completed && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleRelease(s)}
                    title="Withdraw before it starts so it is not counted as missed"
                    aria-label={`Release ${s.title}`}
                    className="rounded-lg p-1.5 text-muted-foreground opacity-0 transition-opacity hover:bg-secondary hover:text-foreground focus-visible:opacity-100 group-hover:opacity-100"
                  >
                    <Undo2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </li>
            );
          })}
        </ol>
      )}

      {/* Daily Re-plan & Commit controls when viewing Today */}
      {isToday && day.sessions.length > 0 && (
        <div className="space-y-3 border-t border-border/70 pt-4">
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={dayActionBusy !== null}
              onClick={() => void handleReplanToday()}
              className="tactile-press gap-1.5 rounded-full text-xs"
            >
              <RefreshCw
                className={cn("h-3.5 w-3.5", dayActionBusy === "replan" && "animate-spin")}
              />
              Re-plan remaining day
            </Button>

            {day.planSource !== "committed" && (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                disabled={dayActionBusy !== null}
                onClick={() => void handleCommitDay()}
                className="tactile-press gap-1.5 rounded-full text-xs"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-accent" />
                Commit day
              </Button>
            )}
          </div>

          {changeSentences.length > 0 && (
            <div className="rounded-xl border border-border/80 bg-secondary/50 p-3 text-xs">
              <p className="font-medium text-foreground">What shifted</p>
              <ul className="mt-1 space-y-0.5 text-muted-foreground">
                {changeSentences.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Honest declined habits disclosure */}
      {declines.length > 0 && (
        <div className="space-y-2 border-t border-border/70 pt-4">
          <p className="text-xs font-medium text-foreground">{declineSummary(declines)}</p>
          <ul className="space-y-2">
            {declines.map((decline) => {
              const res = forcedResults[decline.behaviorId];
              return (
                <li
                  key={decline.behaviorId}
                  className="rounded-xl border border-border/80 bg-background/70 p-3 text-xs"
                >
                  <p className="font-medium text-foreground">{decline.behaviorName}</p>
                  <p className="mt-0.5 text-muted-foreground">{declineSentence(decline.reason)}</p>
                  <button
                    type="button"
                    disabled={forcedFor === decline.behaviorId}
                    onClick={() => void handleForcedInclude(decline.behaviorId)}
                    className="mt-2 inline-flex items-center gap-1 font-medium text-accent underline underline-offset-2 hover:opacity-80"
                  >
                    <Link2 className="h-3 w-3" />
                    {forcedFor === decline.behaviorId
                      ? "Checking trade-off..."
                      : "What would it cost to fit it?"}
                  </button>
                  {res && (
                    <p className="mt-1.5 text-muted-foreground">
                      {res.fits
                        ? relaxationSentence(res.displaced, res.objectiveChange)
                        : "Cannot fit today without a shorter duration or wider time window."}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {notice && (
        <p role="status" className="text-xs text-muted-foreground">
          {notice}
        </p>
      )}
    </section>
  );
}
