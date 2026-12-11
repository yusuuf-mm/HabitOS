import { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Flag,
  Lock,
  Maximize2,
  Minimize2,
} from "lucide-react";
import { addDays, localISODate } from "@/lib/localDate";
import {
  resolveObjective,
  type ObjectiveStyle,
} from "@/lib/objectivePalette";
import { ObjectiveShape } from "@/components/ObjectiveShape";
import { apiClient } from "@/services/apiClient";
import { cn } from "@/lib/utils";
import type { WeekDayData, SelectedBlock, SessionBlock, RangeEntry } from "@/types/dashboard";

export type CalendarViewMode = "daily" | "weekly" | "monthly";

interface WeekCalendarProps {
  weekStart: Date;
  days: WeekDayData[];
  selectedDate: string;
  onSelectDate: (date: string) => void;
  onNavigateDate?: (date: string) => void;
  onOpenBlock: (block: SelectedBlock) => void;
  onToggleComplete?: (session: SessionBlock) => void;
}

const AXIS_START = 300; // 05:00
const AXIS_MINUTES = 1140; // 05:00 - 24:00
const HOUR_PX = 72;
const QUARTER_PX = HOUR_PX / 4; // 18px per 15-minute block
const HOUR_MARKS = Array.from({ length: 19 }, (_, idx) => 5 + idx); // 05 .. 23
function currentTimeScrollTop(): number {
  const now = new Date();
  const mins = Math.min(Math.max(now.getHours() * 60 + now.getMinutes(), AXIS_START), 23 * 60);
  return Math.max(0, ((mins - AXIS_START) / 15) * QUARTER_PX - HOUR_PX);
}

function toMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
}

function topPx(time: string): number {
  return ((toMinutes(time) - AXIS_START) / 15) * QUARTER_PX;
}

function heightPx(startTime: string, endTime: string): number {
  const start = Math.max(toMinutes(startTime), AXIS_START);
  const end = Math.min(toMinutes(endTime), 1440);
  return Math.max(((end - start) / 15) * QUARTER_PX, QUARTER_PX);
}

function dayName(dateStr: string): string {
  return new Date(`${dateStr}T00:00:00`).toLocaleDateString("en-US", { weekday: "long" });
}

function fullDate(dateStr: string): string {
  return new Date(`${dateStr}T00:00:00`).toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
  });
}

function shortDate(dateStr: string): string {
  return new Date(`${dateStr}T00:00:00`).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

function planLabel(source?: WeekDayData["planSource"]): string | null {
  if (source === "draft") return "draft plan";
  if (source === "committed") return "committed plan";
  if (source === "fallback") return "re-planned today";
  return null;
}

interface TimedInterval {
  key: string;
  start: number;
  end: number;
}

/** Assign side-by-side columns to intervals that overlap in the same day. */
export function layoutOverlaps(
  intervals: readonly TimedInterval[],
): Map<string, { column: number; columns: number }> {
  const result = new Map<string, { column: number; columns: number }>();
  const sorted = [...intervals].sort((a, b) => a.start - b.start || a.end - b.end);
  const clusters: TimedInterval[][] = [];
  let current: TimedInterval[] = [];
  let clusterEnd = -Infinity;

  for (const interval of sorted) {
    if (current.length > 0 && interval.start >= clusterEnd) {
      clusters.push(current);
      current = [];
      clusterEnd = -Infinity;
    }
    current.push(interval);
    clusterEnd = Math.max(clusterEnd, interval.end);
  }
  if (current.length > 0) clusters.push(current);

  for (const cluster of clusters) {
    const columnEnds: number[] = [];
    const assigned: { interval: TimedInterval; column: number }[] = [];
    for (const interval of cluster) {
      let column = columnEnds.findIndex((end) => end <= interval.start);
      if (column === -1) {
        column = columnEnds.length;
        columnEnds.push(interval.end);
      } else {
        columnEnds[column] = interval.end;
      }
      assigned.push({ interval, column });
    }
    for (const { interval, column } of assigned) {
      result.set(interval.key, { column, columns: columnEnds.length });
    }
  }
  return result;
}

function useCompactCalendar(): boolean {
  const [compact, setCompact] = useState(() =>
    typeof window !== "undefined" && typeof window.matchMedia === "function"
      ? window.matchMedia("(max-width: 639px)").matches
      : false,
  );

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const query = window.matchMedia("(max-width: 639px)");
    const onChange = () => setCompact(query.matches);
    query.addEventListener?.("change", onChange);
    return () => query.removeEventListener?.("change", onChange);
  }, []);

  return compact;
}

function ObjectiveCaption({
  objective,
  id,
}: {
  objective: ObjectiveStyle;
  id: string;
}) {
  return (
    <span id={id} className="sr-only">
      Main objective: {objective.label}
    </span>
  );
}

function sessionObjective(session: SessionBlock): ObjectiveStyle {
  return resolveObjective(session.objectiveName);
}

function SessionButton({
  session,
  day,
  dayIndex,
  index,
  objective,
  position,
  nowrap,
  onOpenBlock,
  onKeyDown,
}: {
  session: SessionBlock;
  day: WeekDayData;
  dayIndex: number;
  index: number;
  objective: ObjectiveStyle;
  position?: { column: number; columns: number };
  nowrap: boolean;
  onOpenBlock: (block: SelectedBlock) => void;
  onKeyDown: (e: React.KeyboardEvent, dayIndex: number, blockIndex: number, kind: "session") => void;
}) {
  const released = Boolean(session.releasedAt);
  const stateClass = released
    ? "border-dashed border-zinc-400 commitment-hatch opacity-60 dark:border-zinc-500"
    : session.completed
      ? "border border-l-[3px] opacity-90"
      : "border border-l-[3px]";
  const describedBy = `objective-session-${dayIndex}-${session.id}`;
  const shortBlock = nowrap && toMinutes(session.endTime) - toMinutes(session.startTime) <= 20;

  return (
    <button
      key={`session-${session.id}`}
      id={`session-${dayIndex}-${session.id}`}
      type="button"
      data-objective={objective.key}
      title={`${session.title} — ${objective.label}${session.objectiveName ? "" : " (no objective recorded)"}`}
      aria-describedby={describedBy}
      aria-label={`${dayName(day.date)} ${session.startTime} to ${session.endTime}, ${session.title}, planned session${released ? ", released" : session.completed ? ", completed" : ""}`}
      onClick={() => onOpenBlock({ type: "session", day, session })}
      onKeyDown={(e) => onKeyDown(e, dayIndex, index, "session")}
      className={cn(
        "motion-item tactile-press absolute overflow-hidden rounded-lg px-2 py-1 text-left transition-shadow hover:z-20 hover:shadow-md focus-visible:z-20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
        stateClass,
      )}
      style={{
        top: `${topPx(session.startTime)}px`,
        height: `${heightPx(session.startTime, session.endTime)}px`,
        backgroundColor: released ? undefined : objective.tint,
        color: released ? undefined : objective.ink,
        borderColor: released ? undefined : "var(--hairline)",
        borderLeftColor: released ? undefined : objective.swatch,
        left: position
          ? `calc(${position.column * (100 / position.columns)}% + 2px)`
          : "2px",
        width: position
          ? `calc(${100 / position.columns}% - 4px)`
          : "calc(100% - 4px)",
      }}
    >
      <ObjectiveCaption objective={objective} id={describedBy} />
      <span className="flex items-start gap-1 text-xs font-semibold leading-tight">
        {session.completed ? (
          <Check className="mt-[1px] h-3 w-3 shrink-0" aria-hidden="true" />
        ) : (
          <ObjectiveShape
            shape={objective.shape}
            color={objective.swatch}
            stroke={objective.ink}
            size={11}
            className="mt-[1px] shrink-0"
          />
        )}
        <span className={cn(shortBlock ? "truncate" : "line-clamp-2", session.completed && "line-through opacity-80")}>
          {session.title}
        </span>
      </span>
      {!shortBlock && (
        <span className="mt-0.5 flex items-center gap-1 text-xs leading-tight opacity-85">
          <span aria-hidden="true" className="font-mono font-semibold">
            {objective.short}
          </span>
          <span className="truncate font-mono">
            {session.startTime}–{session.endTime}
            {released ? " · Released" : session.completed ? " · Done" : ""}
          </span>
        </span>
      )}
    </button>
  );
}

function CommitmentButton({
  commitment,
  day,
  dayIndex,
  index,
  position,
  onOpenBlock,
  onKeyDown,
}: {
  commitment: RangeEntry;
  day: WeekDayData;
  dayIndex: number;
  index: number;
  position?: { column: number; columns: number };
  onOpenBlock: (block: SelectedBlock) => void;
  onKeyDown: (e: React.KeyboardEvent, dayIndex: number, blockIndex: number, kind: "commitment") => void;
}) {
  const timed = Boolean(commitment.startTime && commitment.endTime);
  return (
    <button
      id={`commitment-${dayIndex}-${commitment.itemId}`}
      type="button"
      aria-label={`${dayName(day.date)} ${commitment.startTime ?? ""} to ${commitment.endTime ?? ""}, ${commitment.title}, fixed commitment`}
      onClick={() => onOpenBlock({ type: "commitment", day, item: commitment })}
      onKeyDown={(e) => onKeyDown(e, dayIndex, index, "commitment")}
      className="motion-item tactile-press absolute overflow-hidden rounded-lg border border-dashed border-zinc-500/80 commitment-hatch bg-card/85 px-2 py-1 text-left text-foreground hover:z-20 hover:shadow-sm focus-visible:z-20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent dark:border-zinc-400/70"
      style={{
        top: timed ? `${topPx(commitment.startTime ?? "00:00")}px` : `${48 + index * 26}px`,
        height: timed
          ? `${heightPx(commitment.startTime ?? "00:00", commitment.endTime ?? "00:00")}px`
          : "24px",
        left: position
          ? `calc(${position.column * (100 / position.columns)}% + 2px)`
          : "2px",
        width: position
          ? `calc(${100 / position.columns}% - 4px)`
          : "calc(100% - 4px)",
      }}
    >
      <span className="flex items-start gap-1 text-xs font-semibold leading-tight">
        <Lock className="mt-[1px] h-3 w-3 shrink-0 text-muted-foreground" />
        <span className="line-clamp-2">{commitment.title}</span>
      </span>
      {timed && (
        <span className="block font-mono text-[9.5px] leading-tight text-muted-foreground">
          Fixed {commitment.startTime}–{commitment.endTime}
        </span>
      )}
    </button>
  );
}

function buildMonthGrid(anchorDateStr: string): {
  monthLabel: string;
  monthIndex: number;
  cells: string[];
  prevMonthStart: string;
  nextMonthStart: string;
} {
  const anchor = new Date(`${anchorDateStr}T00:00:00`);
  const firstOfMonth = new Date(anchor.getFullYear(), anchor.getMonth(), 1);
  const offset = (firstOfMonth.getDay() + 6) % 7; // Monday = 0
  const gridStart = addDays(firstOfMonth, -offset);
  const cells = Array.from({ length: 42 }, (_, i) => localISODate(addDays(gridStart, i)));
  const prevMonthStart = localISODate(new Date(anchor.getFullYear(), anchor.getMonth() - 1, 1));
  const nextMonthStart = localISODate(new Date(anchor.getFullYear(), anchor.getMonth() + 1, 1));
  return {
    monthLabel: firstOfMonth.toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
    }),
    monthIndex: firstOfMonth.getMonth(),
    cells,
    prevMonthStart,
    nextMonthStart,
  };
}

export function WeekCalendar({
  weekStart,
  days,
  selectedDate,
  onSelectDate,
  onNavigateDate,
  onOpenBlock,
  onToggleComplete,
}: WeekCalendarProps) {
  const [viewMode, setViewMode] = useState<CalendarViewMode>("weekly");
  const [expanded, setExpanded] = useState(false);
  const [showLegend, setShowLegend] = useState(false);
  const [monthCursor, setMonthCursor] = useState(() => selectedDate || localISODate(new Date()));
  const [monthEntries, setMonthEntries] = useState<RangeEntry[]>([]);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const didAutoScroll = useRef(false);
  const compact = useCompactCalendar();

  const todayStr = localISODate(new Date());
  const now = new Date();
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const nowTop = ((nowMinutes - AXIS_START) / AXIS_MINUTES) * 100;

  useEffect(() => {
    if (selectedDate) {
      setMonthCursor(selectedDate);
    }
  }, [selectedDate]);

  useEffect(() => {
    if (compact || viewMode === "monthly" || didAutoScroll.current) return;
    if (scrollRef.current) {
      scrollRef.current.scrollTop = currentTimeScrollTop();
      didAutoScroll.current = true;
    }
  }, [compact, viewMode]);

  const monthGrid = useMemo(() => buildMonthGrid(monthCursor), [monthCursor]);

  useEffect(() => {
    if (viewMode !== "monthly") return;
    const from = monthGrid.cells[0];
    const to = monthGrid.cells[monthGrid.cells.length - 1];
    if (!apiClient.items?.getRange) return;
    let cancelled = false;
    Promise.resolve(apiClient.items.getRange(from, to))
      .then((entries) => {
        if (!cancelled && Array.isArray(entries)) {
          setMonthEntries(entries);
        }
      })
      .catch(() => {
        if (!cancelled) setMonthEntries([]);
      });
    return () => {
      cancelled = true;
    };
  }, [viewMode, monthGrid.cells]);

  const objectivesInWeek = useMemo(() => {
    const names = new Set<string>();
    for (const day of days) {
      for (const session of day.sessions) {
        if (session.objectiveName) names.add(session.objectiveName);
      }
    }
    return [...names].sort().map((name) => resolveObjective(name));
  }, [days]);

  const summaryLine = useMemo(() => {
    const totalSessions = days.reduce((n, d) => n + d.sessions.length, 0);
    const totalCommitments = days.reduce((n, d) => n + d.commitments.length, 0);
    const totalDeadlines = days.reduce((n, d) => n + d.deadlines.length, 0);
    let busiest: WeekDayData | null = null;
    let busiestMinutes = -1;
    for (const d of days) {
      const mins = d.sessions.reduce((n, s) => n + s.duration, 0);
      if (mins > busiestMinutes) {
        busiestMinutes = mins;
        busiest = d;
      }
    }
    const allDeadlines = days
      .flatMap((d) => d.deadlines.map((dl) => ({ date: d.date, title: dl.title })))
      .sort((a, b) => a.date.localeCompare(b.date));
    const next = allDeadlines[0];
    const parts = [
      `${totalSessions} session${totalSessions === 1 ? "" : "s"}`,
      `${totalCommitments} commitment${totalCommitments === 1 ? "" : "s"}`,
      `${totalDeadlines} deadline${totalDeadlines === 1 ? "" : "s"}`,
    ];
    if (busiest && busiestMinutes > 0) {
      parts.push(`busiest day ${dayName(busiest.date)} (${busiestMinutes} min)`);
    }
    if (next) parts.push(`next deadline ${fullDate(next.date)} — ${next.title}`);
    return parts.join(" · ");
  }, [days]);

  const blockId = (
    kind: "session" | "commitment" | "deadline",
    dayIndex: number,
    target: { id?: string; itemId?: string },
  ) => `${kind}-${dayIndex}-${target.id ?? target.itemId}`;

  const handleBlockKeyDown = (
    e: React.KeyboardEvent,
    dayIndex: number,
    blockIndex: number,
    kind: "session" | "commitment" | "deadline",
  ) => {
    const listFor = (index: number) =>
      kind === "session"
        ? days[index].sessions
        : kind === "commitment"
          ? days[index].commitments
          : days[index].deadlines;

    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      const target = listFor(dayIndex)[blockIndex + (e.key === "ArrowDown" ? 1 : -1)];
      if (target) document.getElementById(blockId(kind, dayIndex, target))?.focus();
      return;
    }
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    const nextDay = dayIndex + (e.key === "ArrowRight" ? 1 : -1);
    if (nextDay < 0 || nextDay >= days.length) return;
    const list = listFor(nextDay);
    const target = list[Math.min(blockIndex, list.length - 1)];
    if (target) document.getElementById(blockId(kind, nextDay, target))?.focus();
  };

  const handleSessionKeys = (
    e: React.KeyboardEvent,
    dayIndex: number,
    blockIndex: number,
    kind: "session",
  ) => handleBlockKeyDown(e, dayIndex, blockIndex, kind);
  const handleCommitmentKeys = (
    e: React.KeyboardEvent,
    dayIndex: number,
    blockIndex: number,
    kind: "commitment",
  ) => handleBlockKeyDown(e, dayIndex, blockIndex, kind);

  const selectedDay =
    days.find((day) => day.date === selectedDate) ?? days[0] ?? null;

  const agendaEntries = useMemo(() => {
    if (!selectedDay) return [];
    type AgendaEntry =
      | { kind: "session"; start: number; session: SessionBlock }
      | { kind: "commitment"; start: number; commitment: RangeEntry };
    const entries: AgendaEntry[] = [
      ...selectedDay.sessions.map((session) => ({
        kind: "session" as const,
        start: toMinutes(session.startTime),
        session,
      })),
      ...selectedDay.commitments.map((commitment) => ({
        kind: "commitment" as const,
        start: commitment.startTime ? toMinutes(commitment.startTime) : 24 * 60,
        commitment,
      })),
    ];
    return entries.sort((a, b) => a.start - b.start);
  }, [selectedDay]);

  const timingsFor = (day: WeekDayData) => {
    const intervals: TimedInterval[] = day.sessions.map((s) => ({
      key: `session-${s.id}`,
      start: toMinutes(s.startTime),
      end: toMinutes(s.endTime),
    }));
    for (const c of day.commitments) {
      if (c.startTime && c.endTime) {
        intervals.push({
          key: `commitment-${c.itemId}`,
          start: toMinutes(c.startTime),
          end: toMinutes(c.endTime),
        });
      }
    }
    return layoutOverlaps(intervals);
  };

  const dayLookup = useMemo(() => {
    const map = new Map<string, WeekDayData>();
    for (const d of days) map.set(d.date, d);
    return map;
  }, [days]);

  const monthEntriesByDate = useMemo(() => {
    const map = new Map<string, RangeEntry[]>();
    for (const e of monthEntries) {
      const list = map.get(e.date) ?? [];
      list.push(e);
      map.set(e.date, list);
    }
    return map;
  }, [monthEntries]);

  const pickDate = (date: string) => {
    if (onNavigateDate) onNavigateDate(date);
    else onSelectDate(date);
  };

  const scrollHeightClass = expanded
    ? "h-[min(680px,calc(100dvh-220px))]"
    : "h-[min(520px,calc(100dvh-260px))]";

  return (
    <section aria-label="Week calendar" className="workspace-surface p-4 sm:p-5">
      {/* Top Toolbar: Summary + View Mode Switcher + Expand/Legend */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs font-medium text-muted-foreground">{summaryLine}</p>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Calendar view mode"
            className="inline-flex rounded-full border border-border bg-secondary/80 p-0.5 text-xs"
          >
            {(["daily", "weekly", "monthly"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                aria-pressed={viewMode === mode}
                onClick={() => setViewMode(mode)}
                className={cn(
                  "rounded-full px-3 py-1 font-medium capitalize transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                  viewMode === mode
                    ? "bg-card text-foreground shadow-sm ring-1 ring-border"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {mode}
              </button>
            ))}
          </div>

          {!compact && viewMode !== "monthly" && (
            <button
              type="button"
              aria-label={expanded ? "Compact calendar height" : "Expand calendar height"}
              aria-pressed={expanded}
              onClick={() => setExpanded((v) => !v)}
              className="tactile-press inline-flex items-center gap-1 rounded-full border border-border bg-card px-2.5 py-1 text-xs font-medium text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              {expanded ? (
                <>
                  <Minimize2 className="h-3 w-3" />
                  Compact
                </>
              ) : (
                <>
                  <Maximize2 className="h-3 w-3" />
                  Expand
                </>
              )}
            </button>
          )}

          <button
            type="button"
            aria-expanded={showLegend}
            onClick={() => setShowLegend((v) => !v)}
            className="text-xs font-medium text-accent underline underline-offset-2 hover:opacity-80"
          >
            {showLegend ? "Hide legend" : "What do the shapes mean?"}
          </button>
        </div>
      </div>

      {/* Collapsible Legend */}
      <div className="grid-disclosure" data-open={showLegend ? "true" : "false"}>
        <div>
          {showLegend && (
            <div className="mt-3 space-y-3 rounded-xl border border-border bg-secondary/40 p-3.5 text-xs text-muted-foreground">
              {objectivesInWeek.length > 0 && (
                <ul className="flex flex-wrap gap-x-5 gap-y-2">
                  {objectivesInWeek.map((objective) => (
                    <li key={objective.key} className="flex items-center gap-1.5">
                      <ObjectiveShape
                        shape={objective.shape}
                        color={objective.swatch}
                        stroke={objective.ink}
                        size={14}
                      />
                      <span className="font-mono text-xs opacity-80">{objective.short}</span>
                      <span>{objective.label}</span>
                    </li>
                  ))}
                </ul>
              )}
              <ul className="space-y-1">
                <li className="flex items-center gap-2">
                  <span className="inline-block h-3 w-6 rounded border border-dashed border-zinc-400 commitment-hatch align-middle" />
                  Dashed, hatched block with lock — a fixed commitment that stays put.
                </li>
                <li className="flex items-center gap-2">
                  <span className="inline-block h-3 w-6 rounded border border-dashed border-zinc-400 bg-zinc-100/70 align-middle opacity-60 dark:bg-zinc-800/40" />
                  Faded, hatched block — a session you released before it started.
                </li>
                <li className="flex items-center gap-2">
                  <Flag className="h-3.5 w-3.5" />
                  Flag at the top — a deadline due that day.
                </li>
              </ul>
              <p>
                Colours are fixed per objective and always paired with a shape and code; each habit
                also carries its own distinct stripe colour.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Day strip (hidden in monthly view) */}
      {viewMode !== "monthly" && (
        <div className="mt-4 flex items-stretch gap-2">
          {!compact && viewMode === "weekly" && (
            <div className="hidden w-12 shrink-0 items-center justify-center rounded-xl border border-border bg-secondary/50 font-sans text-xs uppercase tracking-wider text-muted-foreground sm:flex">
              Time
            </div>
          )}
          <div className="grid flex-1 grid-flow-col auto-cols-[minmax(3.5rem,1fr)] gap-1.5 overflow-x-auto pb-1">
            {days.map((day) => {
              const isToday = day.date === todayStr;
              const isSelected = day.date === selectedDate;
              const sourceLabel = planLabel(day.planSource);
              return (
                <button
                  key={day.date}
                  type="button"
                  aria-label={`Open agenda for ${fullDate(day.date)}${sourceLabel ? ` (${sourceLabel})` : ""}${day.unavailable ? " (unavailable)" : ""}`}
                  aria-pressed={isSelected}
                  onClick={() => onSelectDate(day.date)}
                  className={cn(
                    "motion-item tactile-press min-w-[3.5rem] rounded-xl border px-1.5 py-2 text-center text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2",
                    isSelected
                      ? "border-accent bg-accent/14 font-semibold text-foreground shadow-sm"
                      : isToday
                        ? "border-accent/60 bg-secondary/60 font-semibold text-foreground hover:bg-secondary"
                        : "border-border/80 bg-background/60 font-medium text-muted-foreground hover:border-border hover:bg-secondary/60 hover:text-foreground",
                  )}
                >
                  <span className="block text-xs uppercase tracking-wide opacity-80">
                    {new Date(`${day.date}T00:00:00`).toLocaleDateString("en-US", {
                      weekday: "short",
                    })}
                  </span>
                  <span className="mt-0.5 block font-mono text-sm text-foreground">
                    {new Date(`${day.date}T00:00:00`).getDate()}
                  </span>
                  {sourceLabel && (
                    <span className="mt-0.5 block truncate text-[8.5px] font-normal leading-tight text-muted-foreground">
                      {sourceLabel}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* MONTHLY VIEW */}
      {viewMode === "monthly" ? (
        <div className="motion-panel-enter mt-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-foreground">{monthGrid.monthLabel}</h3>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Previous month"
                onClick={() => setMonthCursor(monthGrid.prevMonthStart)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-card text-muted-foreground hover:text-foreground"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setMonthCursor(todayStr);
                  pickDate(todayStr);
                }}
                className="rounded-full border border-border bg-card px-2.5 py-1 text-xs font-medium text-foreground hover:bg-secondary"
              >
                Today
              </button>
              <button
                type="button"
                aria-label="Next month"
                onClick={() => setMonthCursor(monthGrid.nextMonthStart)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-card text-muted-foreground hover:text-foreground"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-px overflow-hidden rounded-xl border border-border bg-border">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((wd) => (
              <div
                key={wd}
                className="bg-secondary/75 px-2 py-1.5 text-center font-sans text-xs font-medium uppercase tracking-wider text-muted-foreground"
              >
                {wd}
              </div>
            ))}
            {monthGrid.cells.map((cellDate) => {
              const dateObj = new Date(`${cellDate}T00:00:00`);
              const inMonth = dateObj.getMonth() === monthGrid.monthIndex;
              const isTodayCell = cellDate === todayStr;
              const isSelectedCell = cellDate === selectedDate;
              const weekDay = dayLookup.get(cellDate);
              const itemsForCell = monthEntriesByDate.get(cellDate) ?? [];
              const sessionCount = weekDay?.sessions.length ?? 0;
              const commitmentCount =
                weekDay?.commitments.length ??
                itemsForCell.filter((e) => e.kind === "commitment").length;
              const deadlineCount =
                weekDay?.deadlines.length ??
                itemsForCell.filter((e) => e.kind === "deadline").length;

              return (
                <button
                  key={cellDate}
                  type="button"
                  onClick={() => {
                    pickDate(cellDate);
                    setViewMode("daily");
                  }}
                  aria-label={`${fullDate(cellDate)}, ${sessionCount} habits, ${commitmentCount} commitments, ${deadlineCount} deadlines`}
                  className={cn(
                    "flex min-h-[72px] flex-col justify-between bg-card p-1.5 text-left transition-colors hover:bg-secondary/60 focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                    !inMonth && "bg-background/60 text-muted-foreground/55",
                    isSelectedCell && "ring-2 ring-inset ring-accent",
                  )}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className={cn(
                        "inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full px-1 font-mono text-[11px]",
                        isTodayCell
                          ? "bg-accent font-semibold text-accent-foreground"
                          : "font-medium",
                      )}
                    >
                      {dateObj.getDate()}
                    </span>
                    {deadlineCount > 0 && (
                      <Flag className="h-3 w-3 text-warning" aria-hidden="true" />
                    )}
                  </div>

                  <div className="space-y-0.5">
                    {weekDay?.sessions.slice(0, 2).map((s) => {
                      const objective = sessionObjective(s);
                      return (
                        <div
                          key={s.id}
                          className="truncate rounded px-1 py-0.5 text-xs font-medium"
                          style={{
                            backgroundColor: objective.tint,
                            color: objective.ink,
                            borderLeft: `3px solid ${objective.swatch}`,
                          }}
                        >
                          {s.title}
                        </div>
                      );
                    })}
                    {!weekDay &&
                      itemsForCell.slice(0, 2).map((entry) => (
                        <div
                          key={entry.itemId}
                          className="truncate rounded border border-dashed border-border bg-secondary/70 px-1 py-0.5 text-[9.5px] text-foreground"
                        >
                          {entry.title}
                        </div>
                      ))}
                    {(sessionCount > 2 || itemsForCell.length > 2) && (
                      <span className="block font-mono text-xs text-muted-foreground">
                        +more
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
          <p className="text-[11px] text-muted-foreground">
            Click any date to inspect its timeline in Daily view.
          </p>
        </div>
      ) : compact || viewMode === "daily" ? (
        // 390px compact OR explicit Daily view
        <div key={`${viewMode}-${selectedDay?.date}`} className="motion-panel-enter mt-4" aria-live="polite">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-foreground">
              {shortDate(selectedDay?.date ?? "")}
              {planLabel(selectedDay?.planSource) && (
                <span className="ml-2 text-xs font-normal text-muted-foreground">
                  {planLabel(selectedDay?.planSource)}
                </span>
              )}
            </h3>

            {!compact && viewMode === "daily" && selectedDay && (
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <button
                  type="button"
                  onClick={() => {
                    const idx = days.findIndex((d) => d.date === selectedDay.date);
                    if (idx > 0) onSelectDate(days[idx - 1].date);
                  }}
                  disabled={days.findIndex((d) => d.date === selectedDay.date) <= 0}
                  aria-label="Previous day"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-card hover:text-foreground disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const idx = days.findIndex((d) => d.date === selectedDay.date);
                    if (idx >= 0 && idx < days.length - 1) onSelectDate(days[idx + 1].date);
                  }}
                  disabled={
                    days.findIndex((d) => d.date === selectedDay.date) >= days.length - 1
                  }
                  aria-label="Next day"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-card hover:text-foreground disabled:opacity-40"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>

          {selectedDay?.unavailable ? (
            <p className="mt-2 text-sm text-amber-700 dark:text-amber-300">
              This day&apos;s schedule could not be loaded.
            </p>
          ) : selectedDay &&
            selectedDay.sessions.length === 0 &&
            selectedDay.commitments.length === 0 &&
            selectedDay.deadlines.length === 0 ? (
            <p className="mt-2 text-sm text-muted-foreground">Nothing planned</p>
          ) : !compact && viewMode === "daily" && selectedDay ? (
            // Rich scrollable hourly Daily timebox view on desktop
            <div className="mt-3 space-y-2">
              {selectedDay.deadlines.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {selectedDay.deadlines.map((dl) => (
                    <button
                      key={`daily-dl-${dl.itemId}`}
                      type="button"
                      onClick={() => onOpenBlock({ type: "deadline", day: selectedDay, item: dl })}
                      className="inline-flex items-center gap-1.5 rounded-full border border-warning/40 bg-warning/15 px-3 py-1 text-xs font-medium text-foreground"
                    >
                      <Flag className="h-3.5 w-3.5 text-warning" />
                      {dl.title}
                    </button>
                  ))}
                </div>
              )}

              <div
                ref={scrollRef}
                className={cn(
                  "calendar-scroll flex overflow-y-auto overscroll-contain rounded-xl border border-hairline bg-card [scrollbar-gutter:stable]",
                  scrollHeightClass,
                )}
              >
                <div className="w-12 shrink-0 border-r border-hairline bg-card/85">
                  <div className="relative" style={{ height: `${19 * HOUR_PX}px` }}>
                    {HOUR_MARKS.map((h) => (
                      <span
                        key={h}
                        className="absolute right-2 -translate-y-2 font-mono text-xs text-muted-foreground"
                        style={{ top: `${(h - 5) * HOUR_PX + 8}px` }}
                      >
                        {`${h.toString().padStart(2, "0")}:00`}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="calendar-column relative flex-1 bg-transparent">
                  {(() => {
                    const dayIndex = Math.max(
                      days.findIndex((d) => d.date === selectedDay.date),
                      0,
                    );
                    const positions = timingsFor(selectedDay);
                    return (
                      <>
                        {selectedDay.sessions.map((s, i) => (
                          <SessionButton
                            key={`daily-s-${s.id}`}
                            session={s}
                            day={selectedDay}
                            dayIndex={dayIndex}
                            index={i}
                            objective={sessionObjective(s)}
                            position={positions.get(`session-${s.id}`)}
                            nowrap={false}
                            onOpenBlock={onOpenBlock}
                            onKeyDown={handleSessionKeys}
                          />
                        ))}
                        {selectedDay.commitments.map((c, i) => (
                          <CommitmentButton
                            key={`daily-c-${c.itemId}`}
                            commitment={c}
                            day={selectedDay}
                            dayIndex={dayIndex}
                            index={i}
                            position={
                              c.startTime ? positions.get(`commitment-${c.itemId}`) : undefined
                            }
                            onOpenBlock={onOpenBlock}
                            onKeyDown={handleCommitmentKeys}
                          />
                        ))}
                        {selectedDay.date === todayStr &&
                          nowMinutes >= AXIS_START &&
                          nowMinutes <= 1440 && (
                            <div
                              className="pointer-events-none absolute left-0 right-0 z-10 flex items-center"
                              style={{ top: `${nowTop}%` }}
                              aria-hidden="true"
                            >
                              <span className="-ml-1 h-2.5 w-2.5 rounded-full bg-accent" />
                              <span className="h-[1.5px] flex-1 bg-accent/90" />
                            </div>
                          )}
                      </>
                    );
                  })()}
                </div>
              </div>
            </div>
          ) : (
            // 390px chronological agenda
            <ol className="mt-2 space-y-2">
              {selectedDay?.deadlines.map((dl) => (
                <li key={`deadline-${dl.itemId}`}>
                  <button
                    type="button"
                    aria-label={`${fullDate(selectedDay.date)}, deadline ${dl.title}`}
                    onClick={() => onOpenBlock({ type: "deadline", day: selectedDay, item: dl })}
                    className="flex w-full items-center gap-2 rounded-lg border border-warning/35 bg-warning/10 px-3 py-2 text-left text-sm"
                  >
                    <Flag className="h-4 w-4 shrink-0 text-warning" />
                    <span className="truncate">{dl.title}</span>
                    <span className="ml-auto text-xs text-muted-foreground">
                      Due {dl.dueOn ?? selectedDay.date}
                    </span>
                  </button>
                </li>
              ))}
              {agendaEntries.map((entry) => {
                if (entry.kind === "commitment") {
                  const c = entry.commitment;
                  return (
                    <li key={`commitment-${c.itemId}`}>
                      <button
                        type="button"
                        aria-label={`${dayName(selectedDay.date)} ${c.startTime ?? ""} to ${c.endTime ?? ""}, ${c.title}, fixed commitment`}
                        onClick={() =>
                          onOpenBlock({ type: "commitment", day: selectedDay, item: c })
                        }
                        className="flex w-full items-center gap-2 rounded-lg border border-dashed border-zinc-400 commitment-hatch px-3 py-2 text-left text-sm text-foreground dark:border-zinc-500"
                      >
                        <Lock className="h-4 w-4 shrink-0 text-muted-foreground" />
                        <span className="truncate">{c.title}</span>
                        <span className="ml-auto shrink-0 font-mono text-xs opacity-75">
                          {c.startTime && c.endTime ? `${c.startTime}–${c.endTime}` : "Fixed"}
                        </span>
                      </button>
                    </li>
                  );
                }
                const s = entry.session;
                const objective = sessionObjective(s);
                const stateClass = s.releasedAt
                  ? "border-dashed border-zinc-400 commitment-hatch opacity-60"
                  : "border border-l-[3px]";
                return (
                  <li key={`session-${s.id}`} className="flex items-center gap-2">
                    <button
                      type="button"
                      data-objective={objective.key}
                      aria-label={`${dayName(selectedDay.date)} ${s.startTime} to ${s.endTime}, ${s.title}, planned session${s.releasedAt ? ", released" : s.completed ? ", completed" : ""}`}
                      aria-describedby={`objective-agenda-${selectedDay.date}-${s.id}`}
                      onClick={() =>
                        onOpenBlock({ type: "session", day: selectedDay, session: s })
                      }
                      className={`flex min-w-0 flex-1 items-center gap-2 rounded-lg px-3 py-2 text-left text-sm ${stateClass}`}
                      style={{
                        backgroundColor: s.releasedAt ? undefined : objective.tint,
                        color: s.releasedAt ? undefined : objective.ink,
                        borderColor: s.releasedAt ? undefined : "var(--hairline)",
                        borderLeftColor: s.releasedAt ? undefined : objective.swatch,
                      }}
                    >
                      <ObjectiveCaption
                        objective={objective}
                        id={`objective-agenda-${selectedDay.date}-${s.id}`}
                      />
                      <ObjectiveShape
                        shape={objective.shape}
                        color={objective.swatch}
                        stroke={objective.ink}
                        size={14}
                      />
                      <span aria-hidden="true" className="font-mono text-xs opacity-80">
                        {objective.short}
                      </span>
                      <span className="truncate font-medium">{s.title}</span>
                      <span className="ml-auto shrink-0 font-mono text-xs opacity-80">
                        {s.startTime}–{s.endTime}
                      </span>
                    </button>
                    {onToggleComplete && !s.releasedAt && (
                      <button
                        type="button"
                        onClick={() => onToggleComplete(s)}
                        aria-label={s.completed ? `Mark ${s.title} incomplete` : `Complete ${s.title}`}
                        className={cn(
                          "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors",
                          s.completed
                            ? "border-accent bg-accent text-accent-foreground"
                            : "border-border bg-card text-muted-foreground hover:border-accent",
                        )}
                      >
                        <Check className="h-4 w-4" />
                      </button>
                    )}
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      ) : (
        // Desktop Weekly Mode: internally scrollable bounded timebox with sticky time gutter + 7 columns
        <div className="mt-3">
          <div
            ref={scrollRef}
            className={cn(
              "calendar-scroll flex overflow-y-auto overscroll-contain rounded-xl border border-hairline bg-card [scrollbar-gutter:stable]",
              scrollHeightClass,
            )}
          >
            {/* Dedicated left time axis */}
            <div className="w-12 shrink-0 border-r border-hairline bg-card/90">
              <div className="relative" style={{ height: `${19 * HOUR_PX}px` }}>
                {HOUR_MARKS.map((h) => (
                  <span
                    key={h}
                    className="absolute right-2 -translate-y-2 font-mono text-xs text-muted-foreground"
                    style={{ top: `${(h - 5) * HOUR_PX + 8}px` }}
                  >
                    {`${h.toString().padStart(2, "0")}:00`}
                  </span>
                ))}
              </div>
            </div>

            <div
              className="grid min-w-0 flex-1 divide-x divide-hairline"
              style={{
                gridTemplateColumns: days
                  .map((d) => (d.date < todayStr ? "0.62fr" : "1fr"))
                  .join(" "),
              }}
            >
              {days.map((day, dayIndex) => {
                const isEmpty =
                  !day.unavailable &&
                  day.sessions.length === 0 &&
                  day.commitments.length === 0 &&
                  day.deadlines.length === 0;
                const positions = timingsFor(day);
                const isSelectedCol = day.date === selectedDate;
                return (
                  <div key={day.date} className="min-w-0">
                    <div
                      className={cn(
                        "calendar-column relative transition-colors",
                        isSelectedCol ? "bg-accent/[0.05]" : "bg-transparent",
                      )}
                    >
                      {day.unavailable && (
                        <p className="absolute left-1 right-1 top-2 text-center text-xs text-amber-700 dark:text-amber-300">
                          Unavailable
                        </p>
                      )}
                      {isEmpty && (
                        <p className="absolute left-1 right-1 top-2 text-center text-xs text-muted-foreground">
                          Nothing planned
                        </p>
                      )}

                      {day.deadlines.map((dl, i) => (
                        <button
                          key={`deadline-${dl.itemId}`}
                          id={`deadline-${dayIndex}-${dl.itemId}`}
                          type="button"
                          title={`${dl.title} — due ${dl.dueOn ?? day.date}`}
                          aria-label={`${fullDate(day.date)}, deadline ${dl.title}`}
                          onClick={() => onOpenBlock({ type: "deadline", day, item: dl })}
                          onKeyDown={(e) => handleBlockKeyDown(e, dayIndex, i, "deadline")}
                          className="motion-item absolute left-1 z-10 flex items-center gap-1 rounded border border-warning/35 bg-warning/15 px-1.5 py-0.5 text-xs font-medium text-warning focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                          style={{ top: `${i * 20 + 2}px` }}
                        >
                          <Flag className="h-3 w-3 shrink-0" />
                          <span className="max-w-[5rem] truncate">{dl.title}</span>
                        </button>
                      ))}

                      {day.sessions.map((s, i) => (
                        <SessionButton
                          key={`session-${s.id}`}
                          session={s}
                          day={day}
                          dayIndex={dayIndex}
                          index={i}
                          objective={sessionObjective(s)}
                          position={positions.get(`session-${s.id}`)}
                          nowrap
                          onOpenBlock={onOpenBlock}
                          onKeyDown={handleSessionKeys}
                        />
                      ))}

                      {day.commitments.map((c, i) => (
                        <CommitmentButton
                          key={`commitment-${c.itemId}`}
                          commitment={c}
                          day={day}
                          dayIndex={dayIndex}
                          index={i}
                          position={c.startTime ? positions.get(`commitment-${c.itemId}`) : undefined}
                          onOpenBlock={onOpenBlock}
                          onKeyDown={handleCommitmentKeys}
                        />
                      ))}

                      {day.date === todayStr &&
                        nowMinutes >= AXIS_START &&
                        nowMinutes <= 1440 && (
                          <div
                            className="pointer-events-none absolute left-0 right-0 z-10 flex items-center"
                            style={{ top: `${nowTop}%` }}
                            aria-hidden="true"
                          >
                            <span className="-ml-1 h-2 w-2 rounded-full bg-accent" />
                            <span className="h-[1.5px] flex-1 bg-accent/90" />
                          </div>
                        )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <p className="sr-only">Week starting {fullDate(days[0]?.date ?? "")}</p>
        </div>
      )}

      {/* Kept for callers that pass the week start; the visible strip uses `days`. */}
      <span className="sr-only">Week of {weekStart.toDateString()}</span>
    </section>
  );
}
