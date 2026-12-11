import { useState } from "react";
import { ArrowRight, Clock3, LayoutGrid, List, Sparkles } from "lucide-react";
import heroDay from "@/data/heroDay.json";

type PreviewMode = "schedule" | "map";

export function LandingDayPreview() {
  const [mode, setMode] = useState<PreviewMode>("schedule");
  const [selectedSession, setSelectedSession] = useState(heroDay.sessions[0]);

  return (
    <section className="landing-preview" aria-labelledby="sample-day-title">
      <div className="landing-preview-topline">
        <span className="landing-preview-mark" aria-hidden="true">
          <Sparkles size={15} strokeWidth={1.7} />
        </span>
        <span>HabitOS day planner</span>
        <span className="landing-preview-sample">Example day · {heroDay.sessions.length} sessions</span>
      </div>

      <div className="landing-preview-heading">
        <div>
          <p className="landing-eyebrow">A plan with room to breathe</p>
          <h2 id="sample-day-title">One day, thoughtfully arranged.</h2>
        </div>
        <div className="landing-preview-switch" role="group" aria-label="Choose a day preview">
          <button
            type="button"
            className={mode === "schedule" ? "is-active" : ""}
            aria-pressed={mode === "schedule"}
            onClick={() => setMode("schedule")}
          >
            <List size={15} aria-hidden="true" />
            <span>Plan</span>
          </button>
          <button
            type="button"
            className={mode === "map" ? "is-active" : ""}
            aria-pressed={mode === "map"}
            onClick={() => setMode("map")}
          >
            <LayoutGrid size={15} aria-hidden="true" />
            <span>Day map</span>
          </button>
        </div>
      </div>

      {mode === "schedule" ? (
        <div className="landing-session-list" aria-label="Example scheduled behaviors">
          {heroDay.sessions.map((session) => (
            <button
              key={`${session.name}-${session.start}`}
              type="button"
              className={`landing-session-row ${
                selectedSession.name === session.name ? "is-selected" : ""
              }`}
              aria-pressed={selectedSession.name === session.name}
              onClick={() => setSelectedSession(session)}
            >
              <span className="landing-session-dot" aria-hidden="true" />
              <span className="landing-session-name">{session.name}</span>
              <span className="landing-session-time">
                <Clock3 size={13} aria-hidden="true" />
                {session.start}
              </span>
              <span className="landing-session-duration">{session.minutes} min</span>
            </button>
          ))}
        </div>
      ) : (
        <div className="landing-day-map" aria-label="Example day divided into 15-minute blocks">
          <div className="landing-day-map-grid" aria-hidden="true">
            {heroDay.cells.map((cell) => (
              <span
                key={cell.period}
                className={`landing-time-cell landing-time-cell-${cell.kind}`}
                title={cell.label ?? cell.kind}
              />
            ))}
          </div>
          <div className="landing-day-map-labels" aria-hidden="true">
            <span>12 am</span>
            <span>6 am</span>
            <span>12 pm</span>
            <span>6 pm</span>
            <span>12 am</span>
          </div>
          <p className="landing-map-caption">
            <span className="landing-map-legend" aria-hidden="true" />
            Each small mark represents 15 minutes
          </p>
          <div className="landing-map-sessions" aria-label="Example scheduled behaviors">
            {heroDay.sessions.map((session) => (
              <button
                type="button"
                key={`${session.name}-${session.start}`}
                className={`landing-map-session ${
                  selectedSession.name === session.name ? "is-selected" : ""
                }`}
                aria-pressed={selectedSession.name === session.name}
                onClick={() => setSelectedSession(session)}
              >
                <span className="landing-session-dot" aria-hidden="true" />
                {session.name}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="landing-session-detail" aria-live="polite">
        <div className="landing-session-detail-copy">
          <span className="landing-session-detail-label">Selected from the example</span>
          <strong>{selectedSession.name}</strong>
          <span>
            {selectedSession.start} · {selectedSession.minutes} minutes
          </span>
        </div>
        <span className="landing-session-detail-icon" aria-hidden="true">
          <ArrowRight size={17} />
        </span>
      </div>
      <p className="landing-preview-disclaimer">
        Sample schedule for illustration. Your plan is shaped by your own behaviors and priorities.
      </p>
    </section>
  );
}
