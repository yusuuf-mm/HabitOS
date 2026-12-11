import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { HabitOSLogo } from "@/components/HabitOSLogo";

interface AuthExperienceProps {
  children: ReactNode;
}

export function AuthExperience({ children }: AuthExperienceProps) {
  return (
    <main className="auth-screen">
      <section className="auth-story" aria-label="About HabitOS">
        <Link to="/" className="auth-brand" aria-label="HabitOS home">
          <HabitOSLogo aria-hidden="true" />
          <span>HabitOS</span>
        </Link>

        <div className="auth-story-copy">
          <p className="auth-eyebrow">A little more intention, every day</p>
          <h2>A little better, every day.</h2>
          <p className="auth-story-description">
            Build meaningful habits. Understand your behaviours. Make progress at your own pace.
          </p>
        </div>

        <figure className="auth-artwork">
          <img
            src="/auth-workspace.png"
            alt="A person taking a quiet moment to write at a desk surrounded by plants."
          />
          <figcaption>Small steps. Meaningful change.</figcaption>
        </figure>
      </section>

      <section className="auth-form-panel" aria-label="Account access">
        <div className="auth-form-content">{children}</div>
      </section>
    </main>
  );
}
