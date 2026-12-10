import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  Compass,
  Menu,
  RefreshCw,
  X,
} from "lucide-react";
import { HabitOSLogo } from "@/components/HabitOSLogo";
import { LandingDayPreview } from "@/components/LandingDayPreview";
import { useAuth } from "@/hooks/useAuth";

const steps = [
  {
    icon: Compass,
    title: "Name what matters",
    description:
      "Set the behaviors and personal objectives you want your time to support.",
  },
  {
    icon: CalendarDays,
    title: "Make a plan that fits",
    description:
      "HabitOS arranges your day in 15-minute blocks around the time you have.",
  },
  {
    icon: RefreshCw,
    title: "Adjust as life happens",
    description:
      "Revisit the plan when your day changes, and keep choosing what matters next.",
  },
];

export default function Landing() {
  const { isAuthenticated } = useAuth();
  const primaryTarget = isAuthenticated ? "/dashboard" : "/register";
  const accountTarget = isAuthenticated ? "/dashboard" : "/login";
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="landing-shell">
      <a className="landing-skip-link" href="#main-content">
        Skip to content
      </a>

      <header className="landing-header">
        <div className="landing-header-inner">
          <Link to="/" className="landing-brand" aria-label="HabitOS home" onClick={closeMenu}>
            <HabitOSLogo className="size-8" />
            <span>HabitOS</span>
          </Link>

          <nav className="landing-desktop-nav" aria-label="Main navigation">
            <a href="#experience">The experience</a>
            <a href="#approach">How it works</a>
            <a href="#intentional-days">Why HabitOS</a>
          </nav>

          <div className="landing-header-actions">
            <Link className="landing-signin" to={accountTarget}>
              {isAuthenticated ? "Your day" : "Sign in"}
              <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
            <Link className="landing-button landing-button-dark landing-header-cta" to={primaryTarget}>
              {isAuthenticated ? "Open HabitOS" : "Get started"}
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <button
              ref={menuButtonRef}
              type="button"
              className="landing-menu-button"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls="landing-mobile-menu"
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
        <nav
          id="landing-mobile-menu"
          className={`landing-mobile-nav ${menuOpen ? "is-open" : ""}`}
          aria-label="Mobile navigation"
          hidden={!menuOpen}
        >
          <a href="#experience" onClick={closeMenu}>The experience</a>
          <a href="#approach" onClick={closeMenu}>How it works</a>
          <a href="#intentional-days" onClick={closeMenu}>Why HabitOS</a>
          <Link to={accountTarget} onClick={closeMenu}>
            {isAuthenticated ? "Your day" : "Sign in"}
          </Link>
          <Link className="landing-mobile-cta" to={primaryTarget} onClick={closeMenu}>
            {isAuthenticated ? "Open HabitOS" : "Get started"}
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </nav>
      </header>

      <main id="main-content">
        <section className="landing-hero" aria-labelledby="landing-title">
          <div className="landing-hero-inner">
            <div className="landing-hero-copy">
              <p className="landing-kicker">
                <span className="landing-kicker-mark" aria-hidden="true"><Check size={12} /></span>
                A little more intention, every day
              </p>
              <h1 id="landing-title">
                Make room for
                <br />
                <em>what matters.</em>
              </h1>
              <p className="landing-hero-description">
                HabitOS helps you shape a day around the habits you care about—then
                find your footing again when plans change.
              </p>
              <div className="landing-hero-actions">
                <Link className="landing-button landing-button-dark" to={primaryTarget}>
                  {isAuthenticated ? "Go to your day" : "Start planning"}
                  <ArrowRight size={17} aria-hidden="true" />
                </Link>
                <a className="landing-text-link" href="#experience">
                  Take a closer look <ArrowDown size={15} aria-hidden="true" />
                </a>
              </div>
              <p className="landing-hero-note">A thoughtful plan, not another streak to keep.</p>
            </div>

            <div id="experience" className="landing-hero-demo">
              <LandingDayPreview />
            </div>
          </div>
          <div className="landing-hero-foot" aria-hidden="true">
            <span>Space for real life</span>
            <span className="landing-hero-foot-line" />
            <span>Built one day at a time</span>
          </div>
        </section>

        <section className="landing-approach landing-section" id="approach" aria-labelledby="approach-title">
          <div className="landing-section-intro">
            <p className="landing-eyebrow">A different kind of productivity</p>
            <h2 id="approach-title">
              Less chasing a perfect routine.
              <br />
              <em>More showing up for your own.</em>
            </h2>
            <p>
              Start with the life you have. HabitOS gives your intentions a place in it,
              without asking every day to go exactly to plan.
            </p>
          </div>

          <div className="landing-steps">
            {steps.map(({ icon: Icon, title, description }) => (
              <article className="landing-step" key={title}>
                <span className="landing-step-icon" aria-hidden="true"><Icon size={20} strokeWidth={1.6} /></span>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="landing-intentional landing-section" id="intentional-days" aria-labelledby="intentional-title">
          <div className="landing-intentional-stamp" aria-hidden="true">
            <span>YOUR TIME</span>
            <span>YOUR CHOICES</span>
            <span className="landing-stamp-icon"><CalendarDays size={23} strokeWidth={1.4} /></span>
          </div>
          <div className="landing-intentional-copy">
            <p className="landing-eyebrow">The whole picture, at your pace</p>
            <h2 id="intentional-title">Progress isn&apos;t just a number.</h2>
            <p>
              See how your planned time lines up with the objectives you choose.
              Track behaviors, review your week, and adjust your priorities as they evolve.
            </p>
            <ul className="landing-value-list">
              <li><Check size={16} aria-hidden="true" /> Behaviors shaped around your own objectives</li>
              <li><Check size={16} aria-hidden="true" /> A weekly view of plans and follow-through</li>
              <li><Check size={16} aria-hidden="true" /> Optimization you can review and refine</li>
            </ul>
            <Link className="landing-inline-link" to={primaryTarget}>
              Explore your own day <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </section>

        <section className="landing-closing" aria-labelledby="closing-title">
          <div className="landing-closing-inner">
            <p className="landing-eyebrow">Begin where you are</p>
            <h2 id="closing-title">Your next good day can start small.</h2>
            <p>Give the things you care about a little more room in your day.</p>
            <Link className="landing-button landing-button-light" to={primaryTarget}>
              {isAuthenticated ? "Go to your day" : "Make a plan"}
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <Link to="/" className="landing-brand" aria-label="HabitOS home">
          <HabitOSLogo className="size-7" />
          <span>HabitOS</span>
        </Link>
        <p>Make room for what matters.</p>
        <a href="#main-content" className="landing-footer-top">
          Back to top <ArrowUpRight size={14} aria-hidden="true" />
        </a>
        <span className="landing-footer-copy">© HabitOS</span>
      </footer>
    </div>
  );
}
