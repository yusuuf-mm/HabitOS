import { useState } from "react";
import type { LucideIcon } from "lucide-react";

export interface HabitCycleStep {
  icon: LucideIcon;
  title: string;
  description: string;
}

export function HabitCycle({ steps }: { steps: HabitCycleStep[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeStep = steps[activeIndex];
  const ActiveIcon = activeStep.icon;

  return (
    <div className="landing-cycle" role="region" aria-label="HabitOS cycle">
      <div className="landing-cycle-visual" aria-hidden="true">
        <svg viewBox="0 0 240 240" className="landing-cycle-orbit">
          <circle cx="120" cy="120" r="88" fill="none" stroke="currentColor" strokeWidth="1" />
          <circle cx="120" cy="32" r="3" fill="currentColor" />
          <circle cx="196" cy="164" r="3" fill="currentColor" />
          <circle cx="44" cy="164" r="3" fill="currentColor" />
          <g
            className="landing-cycle-marker"
            style={{ transform: `rotate(${activeIndex * 120}deg)` }}
          >
            <circle cx="120" cy="32" r="7" fill="currentColor" />
          </g>
        </svg>
        <div className="landing-cycle-center">
          <ActiveIcon size={23} strokeWidth={1.6} />
          <span>YOUR DAY</span>
        </div>
      </div>

      <div className="landing-cycle-controls" role="group" aria-label="Explore the HabitOS cycle">
        {steps.map((step, index) => {
          const Icon = step.icon;
          return (
            <button
              key={step.title}
              type="button"
              aria-pressed={activeIndex === index}
              aria-label={`${index + 1}. ${step.title}`}
              className={`landing-cycle-step ${activeIndex === index ? "is-active" : ""}`}
              onClick={() => setActiveIndex(index)}
            >
              <Icon size={17} strokeWidth={1.7} aria-hidden="true" />
              <span>{step.title}</span>
            </button>
          );
        })}
      </div>

      <p className="landing-cycle-description" aria-live="polite" aria-label="Current cycle explanation">
        {activeStep.description}
      </p>
    </div>
  );
}
