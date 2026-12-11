import { useState } from "react";
import { Link, useInRouterContext } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { HabitOSLogo } from "@/components/HabitOSLogo";
import { ObjectiveShape } from "@/components/ObjectiveShape";
import { resolveObjective } from "@/lib/objectivePalette";
import { cn } from "@/lib/utils";
import type { HeroObjective } from "@/types/dashboard";

interface LifeMapProps {
  objectives: HeroObjective[];
  unavailable?: boolean;
}

const VIEW_W = 340;
const CX = 170;
const CY = 140;
const ORBIT_R = 96;

function PrioritiesLink({ className }: { className: string }) {
  const inRouter = useInRouterContext();
  if (inRouter) {
    return (
      <Link to="/behaviors" className={className}>
        Tune priorities
        <ArrowUpRight className="h-3.5 w-3.5" />
      </Link>
    );
  }
  return (
    <a href="/behaviors" className={className}>
      Tune priorities
      <ArrowUpRight className="h-3.5 w-3.5" />
    </a>
  );
}

export function LifeMap({ objectives, unavailable = false }: LifeMapProps) {
  const [hoveredName, setHoveredName] = useState<string | null>(null);

  const emptyMessage = unavailable
    ? "This week's plans could not be loaded."
    : objectives.length === 0
      ? "No objective scores were reported for this week's plans."
      : null;

  if (emptyMessage) {
    return (
      <section aria-label="Life map" className="workspace-surface p-6">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold">Life map</h2>
          <PrioritiesLink className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline" />
        </div>
        <p className="mt-2 text-sm text-muted-foreground">{emptyMessage}</p>
      </section>
    );
  }

  return (
    <section aria-label="Life map" className="workspace-surface p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-foreground">Life map</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Each orb is an objective&apos;s share of the plans for this week, averaged across all
            seven days.
          </p>
        </div>
        <PrioritiesLink className="inline-flex shrink-0 items-center gap-1 rounded-full border border-border/80 bg-background/70 px-3 py-1 text-xs font-medium text-foreground transition-colors hover:border-accent/40 hover:text-accent" />
      </div>

      <div className="relative mx-auto mt-3 max-w-[340px]">
        <div
          aria-hidden="true"
          className="absolute inset-0 rounded-full bg-accent/8 blur-2xl motion-safe:animate-pulse"
        />
        <svg
          viewBox={`0 0 ${VIEW_W} 280`}
          className="relative w-full"
          role="img"
          aria-label="Objectives for this week"
        >
          <circle
            cx={CX}
            cy={CY}
            r={ORBIT_R}
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            strokeDasharray="3 4"
            className="text-border"
          />
          <circle cx={CX} cy={CY} r={34} fill="currentColor" className="text-accent" />
          <g transform={`translate(${CX - 12} ${CY - 12})`}>
            <HabitOSLogo width={24} height={24} className="text-accent-foreground" />
          </g>
          {objectives.map((obj, i) => {
            const objective = resolveObjective(obj.name);
            const angle = (i / objectives.length) * Math.PI * 2 - Math.PI / 2;
            const x = CX + ORBIT_R * Math.cos(angle);
            const y = CY + ORBIT_R * Math.sin(angle);
            const r = Math.max(10, Math.min(22, 10 + obj.share * 40));
            const labelX = Math.max(52, Math.min(VIEW_W - 52, x));
            const labelY = y < CY ? y - r - 7 : y + r + 13;
            const dimmed = hoveredName !== null && hoveredName !== obj.name;

            return (
              <g
                key={obj.name}
                onMouseEnter={() => setHoveredName(obj.name)}
                onMouseLeave={() => setHoveredName(null)}
                className="cursor-default transition-opacity duration-200"
                style={{ opacity: dimmed ? 0.35 : 1 }}
              >
                <line
                  x1={CX + 34 * Math.cos(angle)}
                  y1={CY + 34 * Math.sin(angle)}
                  x2={x - (r + 3) * Math.cos(angle)}
                  y2={y - (r + 3) * Math.sin(angle)}
                  stroke={objective.swatch}
                  strokeOpacity={hoveredName === obj.name ? 0.65 : 0.22}
                  strokeWidth={hoveredName === obj.name ? 1.8 : 1}
                />
                <svg
                  x={x - r}
                  y={y - r}
                  width={r * 2}
                  height={r * 2}
                  viewBox="0 0 16 16"
                  aria-hidden="true"
                >
                  <ObjectiveShape
                    shape={objective.shape}
                    color={objective.swatch}
                    stroke={objective.ink}
                    size={16}
                  />
                </svg>
                <text
                  x={labelX}
                  y={labelY}
                  textAnchor="middle"
                  className="fill-foreground text-[10px] font-medium"
                >
                  {obj.name} {Math.round(obj.share * 100)}%
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <ul className="mt-3 flex flex-wrap gap-2">
        {objectives.map((o) => {
          const objective = resolveObjective(o.name);
          const highlighted = hoveredName === o.name;
          return (
            <li key={o.name}>
              <span
                onMouseEnter={() => setHoveredName(o.name)}
                onMouseLeave={() => setHoveredName(null)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition-colors",
                  highlighted
                    ? "border-accent/50 bg-accent/10 text-foreground"
                    : "border-border/70 bg-background/60 text-muted-foreground",
                )}
              >
                <ObjectiveShape
                  shape={objective.shape}
                  color={objective.swatch}
                  stroke={objective.ink}
                  size={12}
                />
                <span>
                  {o.name}: {Math.round(o.share * 100)}%
                </span>
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
