import { describe, it, expect, vi, beforeEach } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Landing from "../pages/Landing";
import heroDay from "../data/heroDay.json";

const authState = vi.hoisted(() => ({ isAuthenticated: false }));

vi.mock("@/hooks/useAuth", () => ({
  useAuth: () => ({
    user: null,
    tokens: null,
    isAuthenticated: authState.isAuthenticated,
    isLoading: false,
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
  }),
}));

function renderLanding() {
  return render(
    <MemoryRouter>
      <Landing />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  authState.isAuthenticated = false;
});

describe("Landing", () => {
  it("explains HabitOS and links signed-out visitors to registration", () => {
    renderLanding();

    expect(screen.getByRole("heading", { level: 1 }).textContent).toContain("what matters.");
    expect(screen.getByText(/Example day/)).toBeInTheDocument();
    expect(screen.getByText(new RegExp(`${heroDay.sessions.length} sessions`))).toBeInTheDocument();

    const cta = screen.getByRole("link", { name: "Start planning" });
    expect(cta).toHaveAttribute("href", "/register");
    expect(screen.getByRole("link", { name: "Sign in" })).toHaveAttribute("href", "/login");
  });

  it("lets visitors explore a sample session and switch the day view", () => {
    renderLanding();

    const deepWork = screen.getByRole("button", { name: /Deep work/ });
    fireEvent.click(deepWork);
    expect(deepWork).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("07:00 · 120 minutes")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Day map" }));
    expect(screen.getByRole("button", { name: "Day map" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByLabelText("Example day divided into 15-minute blocks")).toBeInTheDocument();
    expect(screen.getByText("Sample schedule for illustration. Your plan is shaped by your own behaviors and priorities.")).toBeInTheDocument();
  });

  it("lets visitors explore the plan-adjust cycle with an animated selection", () => {
    renderLanding();

    const cycle = within(screen.getByRole("region", { name: "HabitOS cycle" }));
    const adjust = cycle.getByRole("button", { name: "3. Adjust as life happens" });
    expect(adjust).toHaveAttribute("aria-pressed", "false");

    fireEvent.click(adjust);

    expect(adjust).toHaveAttribute("aria-pressed", "true");
    expect(cycle.getByLabelText("Current cycle explanation")).toHaveTextContent(
      "Revisit the plan when your day changes",
    );
  });

  it("mobile menu opens, shows section navigation, and closes on link click", () => {
    renderLanding();

    const openButton = screen.getByRole("button", { name: "Open menu" });
    expect(openButton).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(openButton);

    const closeButton = screen.getByRole("button", { name: "Close menu" });
    expect(closeButton).toHaveAttribute("aria-expanded", "true");

    const overlay = document.getElementById("landing-mobile-menu");
    expect(overlay).not.toBeNull();
    const mobileNav = within(overlay as HTMLElement);
    const experienceLink = mobileNav.getByRole("link", { name: "The experience" });
    expect(experienceLink).toBeVisible();
    expect(mobileNav.getByRole("link", { name: "How it works" })).toBeVisible();
    expect(mobileNav.getByRole("link", { name: "Why HabitOS" })).toBeVisible();

    fireEvent.click(experienceLink);
    expect(screen.getByRole("button", { name: "Open menu" })).toHaveAttribute("aria-expanded", "false");
  });

  it("signed-in visitors are sent to the dashboard", () => {
    authState.isAuthenticated = true;
    renderLanding();

    expect(screen.getAllByRole("link", { name: "Go to your day" })).toHaveLength(2);
    expect(screen.getByRole("link", { name: "Your day" })).toHaveAttribute("href", "/dashboard");
    expect(screen.getByRole("link", { name: "Open HabitOS" })).toHaveAttribute("href", "/dashboard");
  });
});
