import type { DashboardSummary } from "@/types";
import { cn } from "@/lib/utils";

interface PlanHealthRailProps {
  summary: DashboardSummary | null;
  rangeDays: number;
  onRangeChange: (days: number) => void;
}

function pct(value: number | null | undefined): string {
  return value === null || value === undefined ? "—" : `${Math.round(value * 100)}%`;
}

function ProgressArc({ value }: { value: number | null | undefined }) {
  const ratio = value === null || value === undefined ? 0 : Math.max(0, Math.min(1, value));
  const r = 16;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - ratio);

  return (
    <svg viewBox="0 0 40 40" className="h-10 w-10 shrink-0 -rotate-90" aria-hidden="true">
      <circle
        cx="20"
        cy="20"
        r={r}
        fill="none"
        stroke="currentColor"
        strokeWidth="3.5"
        className="text-border"
      />
      {value !== null && value !== undefined && (
        <circle
          cx="20"
          cy="20"
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          className="text-accent transition-[stroke-dashoffset] duration-500 ease-out"
        />
      )}
    </svg>
  );
}

export function PlanHealthRail({ summary, rangeDays, onRangeChange }: PlanHealthRailProps) {
  const stats = summary?.stats;
  const hasFinishedDays =
    stats !== null &&
    stats !== undefined &&
    (stats.completionRate !== null || stats.completionRateVsFeasible !== null);

  return (
    <section
      aria-label="Plan health"
      className="workspace-surface px-5 py-4 sm:px-6"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
          <div className="flex items-center gap-3">
            <ProgressArc value={stats?.completionRate} />
            <div>
              <h2 className="font-mono text-[10px] font-medium uppercase tracking-widest text-muted-foreground">
                Plan health
              </h2>
              <p className="text-xs text-muted-foreground">
                {hasFinishedDays
                  ? `Across the last ${rangeDays} days`
                  : "No finished days yet in this range."}
              </p>
            </div>
          </div>

          <dl className="flex flex-wrap items-center gap-x-7 gap-y-3">
            <div>
              <dt
                className="text-xs text-muted-foreground"
                title="Planned sessions completed in this range. Committed sessions are excluded from this rate and reported separately (docs/METRIC.md)."
              >
                Kept my plan
              </dt>
              <dd className="font-mono text-xl font-semibold tabular-nums text-foreground">
                {pct(stats?.completionRate)}
              </dd>
            </div>

            <div className="hidden h-7 w-px bg-border/80 sm:block" aria-hidden="true" />

            <div>
              <dt
                className="text-xs text-muted-foreground"
                title="Completion against the day's feasible plan after released and system-dropped sessions are removed (docs/METRIC.md)."
              >
                Handled the day
              </dt>
              <dd className="font-mono text-xl font-semibold tabular-nums text-foreground">
                {pct(stats?.completionRateVsFeasible)}
              </dd>
            </div>

            <div className="hidden h-7 w-px bg-border/80 sm:block" aria-hidden="true" />

            <div>
              <dt
                className="text-xs text-muted-foreground"
                title="Sessions withdrawn before they started, and sessions dropped by a later re-plan. Reported separately from the completion rate."
              >
                Released / dropped
              </dt>
              <dd className="mt-0.5 text-sm font-medium tabular-nums text-foreground">
                {stats ? `${stats.released} released · ${stats.systemDropped} dropped` : "—"}
              </dd>
            </div>

            <div className="hidden h-7 w-px bg-border/80 sm:block" aria-hidden="true" />

            <div>
              <dt className="text-xs text-muted-foreground">Streak</dt>
              <dd className="flex items-center gap-1.5 font-mono text-xl font-semibold tabular-nums text-foreground">
                <span
                  aria-hidden="true"
                  className={cn(
                    "h-2 w-2 rounded-full",
                    stats && stats.streakDays > 0 ? "bg-warm" : "bg-border",
                  )}
                />
                <span>{stats ? `${stats.streakDays} days` : "—"}</span>
              </dd>
            </div>
          </dl>
        </div>

        <div
          className="inline-flex w-fit items-center gap-1 rounded-full border border-border/80 bg-secondary/70 p-1"
          role="group"
          aria-label="Health range"
        >
          <button
            type="button"
            aria-pressed={rangeDays === 7}
            onClick={() => onRangeChange(7)}
            className={cn(
              "tactile-press rounded-full px-3 py-1 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              rangeDays === 7
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            7 days
          </button>
          <button
            type="button"
            aria-pressed={rangeDays === 30}
            onClick={() => onRangeChange(30)}
            className={cn(
              "tactile-press rounded-full px-3 py-1 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              rangeDays === 30
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            30 days
          </button>
        </div>
      </div>
    </section>
  );
}
