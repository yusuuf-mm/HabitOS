import type { SeriesDay } from "@/types/dashboard";

interface InsightTilesProps {
  series: SeriesDay[];
  days: number;
  failed?: boolean;
}

function sparklinePoints(points: number[]): string {
  if (points.length === 0) return "";
  const max = Math.max(...points, 1);
  const step = points.length > 1 ? 100 / (points.length - 1) : 0;
  return points
    .map((v, i) => `${(i * step).toFixed(1)},${(30 - (v / max) * 26).toFixed(1)}`)
    .join(" ");
}

function areaPoints(points: number[]): string {
  const line = sparklinePoints(points);
  if (!line) return "";
  return `0,32 ${line} 100,32`;
}

export function InsightTiles({ series, days, failed = false }: InsightTilesProps) {
  const completedTotal = series.reduce((sum, d) => sum + (d.completed ?? 0), 0);
  const minutesTotal = series.reduce((sum, d) => sum + (d.plannedMinutes ?? 0), 0);
  const hasData = series.length > 0;
  const rangeLabel = `across ${days} days`;

  return (
    <div className="grid gap-6 sm:grid-cols-2">
      <div className="workspace-surface p-5">
        <p className="font-mono text-[10px] font-medium uppercase tracking-widest text-muted-foreground">
          Sessions done
        </p>
        <p className="mt-1.5 font-mono text-3xl font-semibold tabular-nums text-foreground">
          {hasData ? completedTotal : "—"}
        </p>
        {hasData ? (
          <svg viewBox="0 0 100 32" className="mt-3 h-9 w-full overflow-visible" aria-hidden="true">
            <defs>
              <linearGradient id="habit-spark-sessions" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="hsl(var(--accent))" stopOpacity="0.22" />
                <stop offset="100%" stopColor="hsl(var(--accent))" stopOpacity="0" />
              </linearGradient>
            </defs>
            <polygon points={areaPoints(series.map((d) => d.completed))} fill="url(#habit-spark-sessions)" />
            <polyline
              points={sparklinePoints(series.map((d) => d.completed))}
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-accent"
            />
          </svg>
        ) : (
          <p className="mt-3 text-sm text-muted-foreground">
            {failed ? "Trend data could not be loaded." : "No data yet"}
          </p>
        )}
        <p className="mt-2 text-[11px] text-muted-foreground">
          completed sessions, {rangeLabel} · daily sparkline
        </p>
      </div>

      <div className="workspace-surface p-5">
        <p className="font-mono text-[10px] font-medium uppercase tracking-widest text-muted-foreground">
          Minutes planned
        </p>
        <p className="mt-1.5 font-mono text-3xl font-semibold tabular-nums text-foreground">
          {hasData ? minutesTotal : "—"}
        </p>
        {hasData ? (
          <svg viewBox="0 0 100 32" className="mt-3 h-9 w-full overflow-visible" aria-hidden="true">
            <defs>
              <linearGradient id="habit-spark-minutes" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="hsl(var(--warm))" stopOpacity="0.24" />
                <stop offset="100%" stopColor="hsl(var(--warm))" stopOpacity="0" />
              </linearGradient>
            </defs>
            <polygon points={areaPoints(series.map((d) => d.plannedMinutes))} fill="url(#habit-spark-minutes)" />
            <polyline
              points={sparklinePoints(series.map((d) => d.plannedMinutes))}
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-warm"
            />
          </svg>
        ) : (
          <p className="mt-3 text-sm text-muted-foreground">
            {failed ? "Trend data could not be loaded." : "No data yet"}
          </p>
        )}
        <p className="mt-2 text-[11px] text-muted-foreground">
          planned minutes, {rangeLabel} · daily sparkline
        </p>
      </div>
    </div>
  );
}
