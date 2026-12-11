import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CalendarRange,
  ChevronLeft,
  ChevronRight,
  MessageSquareText,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageLoader } from "@/components/Loader";
import { PlanHealthRail } from "@/components/PlanHealthRail";
import { TodayFlowPanel } from "@/components/TodayFlowPanel";
import { WeekCalendar } from "@/components/WeekCalendar";
import { DayDetailPanel } from "@/components/DayDetailPanel";
import { WeekPlanDialog } from "@/components/WeekPlanDialog";
import { InsightTiles } from "@/components/InsightTiles";
import { LifeMap } from "@/components/LifeMap";
import { HelperOrb } from "@/components/HelperOrb";
import { hasSeenOnboarding, markOnboardingSeen } from "@/lib/onboardingStorage";
import { useAuthStore } from "@/store/authStore";
import { useScheduleWebSocket } from "@/hooks/useScheduleWebSocket";
import { apiClient } from "@/services/apiClient";
import { addDays, localISODate, mondayOf } from "@/lib/localDate";
import { highestImpactObjective } from "@/lib/objectivePalette";
import type { DashboardSummary } from "@/types";
import type {
  HeroObjective,
  RangeEntry,
  SelectedBlock,
  SeriesDay,
  WeekDayData,
} from "@/types/dashboard";

const iso = localISODate;

function timeGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default function Dashboard() {
  const user = useAuthStore((s) => s.user);
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [series, setSeries] = useState<SeriesDay[]>([]);
  const [rangeDays, setRangeDays] = useState(7);
  const [weekStart, setWeekStart] = useState<Date>(() => mondayOf(new Date()));
  const [weekPlanOpen, setWeekPlanOpen] = useState(false);
  const [assistantOpenNonce, setAssistantOpenNonce] = useState(0);
  const [onboardingDismissed, setOnboardingDismissed] = useState(() =>
    hasSeenOnboarding(user?.id),
  );
  const [days, setDays] = useState<WeekDayData[]>([]);
  const [selectedDate, setSelectedDate] = useState(iso(new Date()));
  const [selectedBlock, setSelectedBlock] = useState<SelectedBlock | null>(null);
  const [objectives, setObjectives] = useState<HeroObjective[]>([]);
  const [upcoming, setUpcoming] = useState<RangeEntry[]>([]);
  const [helperText, setHelperText] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const [loadFailed, setLoadFailed] = useState(false);
  const [failures, setFailures] = useState({
    schedule: false,
    range: false,
    series: false,
    upcoming: false,
  });
  const rangeRequest = useRef(0);
  const weekRequest = useRef(0);
  const daysRef = useRef<WeekDayData[]>([]);
  const pendingDailyMapDate = useRef<string | null>(null);

  const setFailure = useCallback((key: keyof typeof failures, failed: boolean) => {
    setFailures((prev) => (prev[key] === failed ? prev : { ...prev, [key]: failed }));
  }, []);

  const fetchSummary = useCallback(async () => {
    const requestId = rangeRequest.current;
    try {
      const response = await apiClient.analytics.getDashboardSummary(rangeDays);
      if (requestId !== rangeRequest.current) return;
      setSummary(response.data);
      setLoadFailed(false);
    } catch (error) {
      if (requestId !== rangeRequest.current) return;
      console.error("Failed to fetch dashboard summary:", error);
      setLoadFailed(true);
    } finally {
      if (requestId === rangeRequest.current) setIsLoading(false);
    }
  }, [rangeDays]);

  const fetchSeries = useCallback(async () => {
    const requestId = rangeRequest.current;
    try {
      const result = await apiClient.analytics.getSeries(rangeDays);
      if (requestId !== rangeRequest.current) return;
      setSeries(result);
      setFailure("series", false);
    } catch {
      if (requestId !== rangeRequest.current) return;
      setFailure("series", true);
    }
  }, [rangeDays, setFailure]);

  const fetchWeek = useCallback(async () => {
    const requestId = ++weekRequest.current;
    const dates = Array.from({ length: 7 }, (_, i) => iso(addDays(weekStart, i)));
    const schedules = await Promise.all(
      dates.map(async (date) => {
        try {
          return (await apiClient.schedule.getSchedule(date)).data;
        } catch {
          return null;
        }
      }),
    );
    let range: RangeEntry[] | null = null;
    try {
      range = await apiClient.items.getRange(dates[0], dates[6]);
    } catch {
      range = null;
    }
    if (requestId !== weekRequest.current) return;

    setFailure("schedule", schedules.some((s) => s === null));
    setFailure("range", range === null);

    const byDate = new Map<string, RangeEntry[]>();
    for (const entry of range ?? []) {
      const list = byDate.get(entry.date) ?? [];
      list.push(entry);
      byDate.set(entry.date, list);
    }

    const totals = new Map<string, { pct: number; count: number }>();
    for (const schedule of schedules) {
      for (const score of schedule?.objectiveScores ?? []) {
        if (!score.objectiveName) continue;
        const entry = totals.get(score.objectiveName) ?? { pct: 0, count: 0 };
        entry.pct += score.percentage ?? 0;
        entry.count += 1;
        totals.set(score.objectiveName, entry);
      }
    }
    setObjectives(
      Array.from(totals.entries())
        .filter(([, v]) => v.count > 0)
        .map(([name, v]) => {
          const pct = v.pct / v.count;
          return { name, value: pct, share: pct / 100 };
        })
        .filter((o) => o.share > 0)
        .sort((a, b) => b.share - a.share),
    );

    const previous = new Map(daysRef.current.map((day) => [day.date, day]));
    const nextDays = dates.map((date, idx) => {
      const schedule = schedules[idx];
      if (!schedule) {
        // Keep the last response for this day but say it is stale/unavailable;
        // an empty array here would claim the user has nothing planned.
        const old = previous.get(date);
        return {
          date,
          sessions: old?.sessions ?? [],
          commitments: old?.commitments ?? [],
          deadlines: old?.deadlines ?? [],
          unavailable: true,
          planSource: old?.planSource ?? "none",
        };
      }
      const entries = byDate.get(date) ?? previous.get(date)?.commitments ?? [];
      const oldDeadlines = range === null ? (previous.get(date)?.deadlines ?? []) : [];
      return {
        date,
        sessions: schedule.scheduledBehaviors.map((sb) => ({
          id: sb.id,
          title: sb.behavior?.name ?? "Session",
          startTime: sb.startTime,
          endTime: sb.endTime,
          duration: sb.duration,
          behaviorName: sb.behavior?.name ?? "Session",
          objectiveName: highestImpactObjective(sb.behavior?.objectiveImpacts)?.objectiveName,
          completed: sb.isCompleted,
          releasedAt: sb.releasedAt ?? null,
        })),
        planSource: schedule.planSource ?? "none",
        commitments: entries.filter((e) => e.kind === "commitment"),
        deadlines: [
          ...entries.filter((e) => e.kind === "deadline"),
          ...oldDeadlines,
        ],
      };
    });
    daysRef.current = nextDays;
    setDays(nextDays);

    const pendingDate = pendingDailyMapDate.current;
    if (pendingDate) {
      const appliedDay = nextDays.find((day) => day.date === pendingDate);
      if (appliedDay) {
        setSelectedBlock({ type: "day", day: appliedDay });
        pendingDailyMapDate.current = null;
      }
    }
  }, [weekStart, setFailure]);

  const fetchUpcoming = useCallback(async () => {
    const today = new Date();
    const from = iso(addDays(today, -14));
    const to = iso(addDays(today, 14));
    try {
      const result = await apiClient.items.getRange(from, to);
      setUpcoming(result);
      setFailure("upcoming", false);
    } catch {
      setFailure("upcoming", true);
    }
  }, [setFailure]);

  const fetchHelperStatus = useCallback(async () => {
    try {
      const s = await apiClient.helper.getStatus();
      setHelperText(
        s.configured
          ? "Plan assistant is switched on."
          : "Plan assistant is not switched on.",
      );
    } catch {
      setHelperText("Plan assistant status is unavailable.");
    }
  }, []);

  const fetchAll = useCallback(async () => {
    await Promise.all([
      fetchSummary(),
      fetchSeries(),
      fetchWeek(),
      fetchUpcoming(),
      fetchHelperStatus(),
    ]);
  }, [fetchSummary, fetchSeries, fetchWeek, fetchUpcoming, fetchHelperStatus]);

  useScheduleWebSocket({
    onUpdate: useCallback(() => {
      void fetchAll();
    }, [fetchAll]),
  });

  useEffect(() => {
    rangeRequest.current += 1;
    void fetchSummary();
    void fetchSeries();
  }, [fetchSummary, fetchSeries]);

  useEffect(() => {
    void fetchWeek();
  }, [fetchWeek]);

  useEffect(() => {
    void fetchUpcoming();
    void fetchHelperStatus();
  }, [fetchUpcoming, fetchHelperStatus]);

  const upcomingSections = useMemo(() => {
    const today = iso(new Date());
    const deadlines = upcoming.filter((e) => e.kind === "deadline");
    const overdue = deadlines.filter((e) => (e.dueOn ?? e.date) < today);
    const dueSoon = deadlines.filter((e) => {
      const d = e.dueOn ?? e.date;
      const diff = Math.round(
        (new Date(`${d}T00:00:00`).getTime() - new Date(`${today}T00:00:00`).getTime()) / 86400000,
      );
      return diff >= 0 && diff <= 3;
    });
    const seen = new Set<string>();
    const warnings = upcoming
      .flatMap((e) => (e.warnings ?? []).map((w) => ({ title: e.title, warning: w })))
      .filter((w) => {
        const key = `${w.title}:${w.warning}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
    return { overdue, dueSoon, warnings };
  }, [upcoming]);

  if (isLoading && !summary && days.length === 0) {
    return <PageLoader text="Loading dashboard..." />;
  }

  if (loadFailed && !summary) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <p className="text-muted-foreground">Failed to load dashboard data</p>
        <Button
          variant="outline"
          size="sm"
          className="mt-3 rounded-full"
          onClick={() => {
            setIsLoading(true);
            void fetchAll();
          }}
        >
          Try again
        </Button>
      </div>
    );
  }

  const weekLabel = `${iso(weekStart)} to ${iso(addDays(weekStart, 6))}`;
  const todayISO = iso(new Date());
  const canPlanWeek = Array.from({ length: 7 }, (_, index) =>
    iso(addDays(weekStart, index)),
  ).some((date) => date >= todayISO);
  const goWeek = (weeks: number) => {
    const next = addDays(weekStart, weeks * 7);
    setWeekStart(next);
    setSelectedDate(iso(next));
  };
  const retry = () => {
    setIsLoading(true);
    void fetchAll();
  };
  const anyFailure = Object.values(failures).some(Boolean);
  const selectedDay = days.find((d) => d.date === selectedDate) ?? days[0] ?? null;
  const firstName = user?.name?.trim().split(/\s+/)[0];
  const showSetupInvitation =
    summary?.stats.totalBehaviors === 0 && !onboardingDismissed;

  return (
    <div className="space-y-7 font-sans">
      {/* Editorial Workspace Header */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
            {new Date().toLocaleDateString("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
            })}
            {helperText ? ` · ${helperText}` : ""}
          </p>
          <h1 className="font-display mt-1 text-4xl text-foreground sm:text-5xl">
            {firstName ? `${timeGreeting()}, ${firstName}.` : "Your week, at a glance"}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setAssistantOpenNonce((n) => n + 1)}
            className="tactile-press gap-1.5 rounded-full"
          >
            <MessageSquareText className="h-4 w-4 text-accent" />
            Ask assistant
          </Button>
          <Button
            size="sm"
            disabled={!canPlanWeek}
            title={canPlanWeek ? undefined : "This week is entirely in the past."}
            onClick={() => setWeekPlanOpen(true)}
            className="tactile-press gap-1.5 rounded-full bg-primary px-4 text-primary-foreground hover:bg-primary/90"
          >
            <CalendarRange className="h-4 w-4" aria-hidden="true" />
            Plan my week
          </Button>
        </div>
      </header>

      {/* Non-blocking connected invitation for fresh/empty workspaces */}
      {showSetupInvitation && (
        <section
          aria-label="First rhythm setup"
          className="reveal-stagger flex flex-col justify-between gap-4 rounded-2xl border border-accent/30 bg-accent/8 p-5 sm:flex-row sm:items-center"
        >
          <div className="space-y-1">
            <p className="inline-flex items-center gap-1.5 text-xs font-medium text-accent">
              <Sparkles className="h-3.5 w-3.5" />
              Ready to shape your first day
            </p>
            <h2 className="text-base font-semibold text-foreground">
              Choose what matters most and let HabitOS place your first habits.
            </h2>
            <p className="text-xs text-muted-foreground">
              Takes about 60 seconds. You can adjust every habit and weight afterward.
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Button asChild size="sm" className="tactile-press gap-1.5 rounded-full bg-accent text-accent-foreground">
              <Link to="/onboarding">
                Start guided setup
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                markOnboardingSeen(user?.id);
                setOnboardingDismissed(true);
              }}
              className="rounded-full text-xs text-muted-foreground"
            >
              Dismiss
            </Button>
          </div>
        </section>
      )}

      {/* Honest Failure Banner */}
      {anyFailure && (
        <div
          role="alert"
          className="rounded-2xl border border-amber-300 bg-amber-50/80 p-4 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100"
        >
          <p className="font-medium">Some dashboard data could not be loaded.</p>
          <ul className="mt-1 list-disc space-y-0.5 pl-5">
            {failures.schedule && (
              <li>Week schedules are unavailable. Affected days are marked unavailable.</li>
            )}
            {failures.range && <li>Fixed commitments and deadlines are unavailable.</li>}
            {failures.series && <li>Trend data is unavailable; the last loaded range is still shown.</li>}
            {failures.upcoming && <li>Upcoming items are unavailable; the last loaded list is still shown.</li>}
          </ul>
          <Button variant="outline" size="sm" className="mt-2 rounded-full" onClick={retry}>
            Retry
          </Button>
        </div>
      )}

      {/* Horizontal Plan Health Pulse */}
      <PlanHealthRail
        summary={summary}
        rangeDays={rangeDays}
        onRangeChange={setRangeDays}
      />

      {/* Primary Two-Scale Workspace: Today's Flow + Week Timebox Grid */}
      <div className="grid items-start gap-6 lg:grid-cols-[360px_1fr]">
        <div className="lg:sticky lg:top-20">
          <TodayFlowPanel
            day={selectedDay}
            onOpenBlock={setSelectedBlock}
            onChanged={() => void fetchAll()}
            onPlanWeek={() => setWeekPlanOpen(true)}
            onOpenAssistant={() => setAssistantOpenNonce((n) => n + 1)}
          />
        </div>

        <div className="min-w-0 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="h-8 w-8 rounded-full p-0"
              aria-label="Previous week"
              onClick={() => goWeek(-1)}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="font-mono text-xs text-muted-foreground">{weekLabel}</span>
            <Button
              variant="outline"
              size="sm"
              className="h-8 w-8 rounded-full p-0"
              aria-label="Next week"
              onClick={() => goWeek(1)}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="h-8 rounded-full px-3 text-xs"
              onClick={() => {
                setWeekStart(mondayOf(new Date()));
                setSelectedDate(iso(new Date()));
              }}
            >
              Today
            </Button>
          </div>

          <WeekCalendar
            weekStart={weekStart}
            days={days}
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            onNavigateDate={(date) => {
              const target = new Date(`${date}T00:00:00`);
              setWeekStart(mondayOf(target));
              setSelectedDate(date);
            }}
            onOpenBlock={setSelectedBlock}
            onToggleComplete={async (session) => {
              try {
                if (session.completed) {
                  await apiClient.schedule.markBehaviorIncomplete(session.id);
                } else {
                  await apiClient.schedule.markBehaviorComplete(session.id);
                }
                void fetchAll();
              } catch {
                // Keep UI steady if session update fails
              }
            }}
          />
        </div>
      </div>

      {/* Lower Studio Band: Life Balance + Trends + Upcoming Horizon */}
      <div className="workspace-band grid gap-6 lg:grid-cols-[1.05fr_1fr]">
        <LifeMap objectives={objectives} unavailable={failures.schedule} />

        <div className="space-y-6">
          <InsightTiles series={series} days={rangeDays} failed={failures.series} />

          <section aria-label="Upcoming" className="workspace-surface p-5 sm:p-6">
            <h2 className="text-sm font-semibold text-foreground">Upcoming</h2>
            <div className="mt-4 grid gap-5 sm:grid-cols-2">
              <div className="space-y-4">
                <div>
                  <h3 className="font-mono text-[10px] font-medium uppercase tracking-widest text-muted-foreground">
                    Overdue
                  </h3>
                  {upcomingSections.overdue.length === 0 ? (
                    <p className="mt-1 text-sm text-muted-foreground">
                      {failures.upcoming ? "Upcoming items could not be loaded." : "Nothing overdue."}
                    </p>
                  ) : (
                    <ul className="mt-1.5 space-y-1.5">
                      {upcomingSections.overdue.map((d) => (
                        <li key={d.itemId} className="text-sm">
                          <span className="status-badge status-badge-destructive">Overdue</span>{" "}
                          {d.title} · due {d.dueOn ?? d.date}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div>
                  <h3 className="font-mono text-[10px] font-medium uppercase tracking-widest text-muted-foreground">
                    Due soon
                  </h3>
                  {upcomingSections.dueSoon.length === 0 ? (
                    <p className="mt-1 text-sm text-muted-foreground">
                      {failures.upcoming
                        ? "Upcoming items could not be loaded."
                        : "Nothing due in the next 3 days."}
                    </p>
                  ) : (
                    <ul className="mt-1.5 space-y-1.5">
                      {upcomingSections.dueSoon.map((d) => (
                        <li key={d.itemId} className="text-sm">
                          {d.title} · due {d.dueOn ?? d.date}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              <div>
                <h3 className="font-mono text-[10px] font-medium uppercase tracking-widest text-muted-foreground">
                  Next 14 days
                </h3>
                {upcoming.length === 0 ? (
                  <p className="mt-1 text-sm text-muted-foreground">
                    {failures.upcoming
                      ? "Upcoming items could not be loaded."
                      : "No fixed commitments or deadlines in the next two weeks."}
                  </p>
                ) : (
                  <ul className="mt-1.5 space-y-1.5">
                    {upcoming
                      .filter((e) => e.date >= iso(new Date()))
                      .slice(0, 12)
                      .map((e) => (
                        <li key={`${e.itemId}-${e.date}`} className="text-sm text-foreground/90">
                          {e.kind === "deadline" ? (
                            <>
                              {e.title} · due {e.dueOn ?? e.date}
                            </>
                          ) : (
                            <>
                              {e.title} · {e.date} {e.startTime}–{e.endTime}
                            </>
                          )}
                          {e.isPrivate ? " · Private" : ""}
                        </li>
                      ))}
                  </ul>
                )}
              </div>
            </div>

            {upcomingSections.warnings.length > 0 && (
              <div className="mt-5 border-t border-border/70 pt-4">
                <h3 className="font-mono text-[10px] font-medium uppercase tracking-widest text-muted-foreground">
                  Heads up
                </h3>
                <ul className="mt-1.5 space-y-1">
                  {upcomingSections.warnings.map((w, i) => (
                    <li key={i} className="text-sm text-amber-800 dark:text-amber-200">
                      {w.title}: {w.warning}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        </div>
      </div>

      {selectedBlock && (
        <DayDetailPanel
          block={selectedBlock}
          onClose={() => setSelectedBlock(null)}
          onChanged={() => void fetchAll()}
          onOpenBlock={setSelectedBlock}
        />
      )}

      <WeekPlanDialog
        open={weekPlanOpen}
        onOpenChange={setWeekPlanOpen}
        weekStart={iso(weekStart)}
        onApplied={(date) => {
          setSelectedDate(date);
          pendingDailyMapDate.current = date;
          void fetchAll();
        }}
      />

      <HelperOrb
        onChanged={() => void fetchAll()}
        openTriggerNonce={assistantOpenNonce}
      />
    </div>
  );
}
