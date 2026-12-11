import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { OnboardingStudio } from "@/components/OnboardingStudio";
import { TodayFlowPanel } from "@/components/TodayFlowPanel";
import { WeekCalendar } from "@/components/WeekCalendar";
import { HelperOrb } from "@/components/HelperOrb";
import { useTheme } from "@/hooks/useTheme";
import { resolveHabitColor } from "@/lib/habitColors";
import { localISODate } from "@/lib/localDate";
import type { WeekDayData } from "@/types/dashboard";

const mockNavigate = vi.fn();

vi.mock("react-router-dom", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react-router-dom")>();
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

const {
  getObjectives,
  updateObjectiveWeight,
  getBehaviors,
  createBehavior,
  getStatus,
  runOptimization,
  previewWeek,
  applyWeek,
  getSchedule,
  markBehaviorComplete,
  markBehaviorIncomplete,
  releaseSession,
  reoptimize,
  commitDay,
  forcedInclude,
  itemsGetRange,
  itemsRemove,
} = vi.hoisted(() => ({
  getObjectives: vi.fn(),
  updateObjectiveWeight: vi.fn(),
  getBehaviors: vi.fn(),
  createBehavior: vi.fn(),
  getStatus: vi.fn(),
  runOptimization: vi.fn(),
  previewWeek: vi.fn(),
  applyWeek: vi.fn(),
  getSchedule: vi.fn(),
  markBehaviorComplete: vi.fn(),
  markBehaviorIncomplete: vi.fn(),
  releaseSession: vi.fn(),
  reoptimize: vi.fn(),
  commitDay: vi.fn(),
  forcedInclude: vi.fn(),
  itemsGetRange: vi.fn(),
  itemsRemove: vi.fn(),
}));

vi.mock("@/services/apiClient", () => ({
  apiClient: {
    behaviors: {
      getObjectives,
      updateObjectiveWeight,
      getBehaviors,
      createBehavior,
    },
    helper: {
      getStatus,
    },
    items: {
      getRange: itemsGetRange,
      remove: itemsRemove,
    },
    optimization: {
      runOptimization,
      previewWeek,
      applyWeek,
      forcedInclude,
    },
    schedule: {
      getSchedule,
      markBehaviorComplete,
      markBehaviorIncomplete,
      releaseSession,
      reoptimize,
      commitDay,
    },
  },
}));

const sampleObjectives = [
  { id: "o-health", userId: "u-1", name: "health", description: "", priority: 1, weight: 0.25, createdAt: "" },
  { id: "o-prod", userId: "u-1", name: "productivity", description: "", priority: 2, weight: 0.25, createdAt: "" },
  { id: "o-learn", userId: "u-1", name: "learning", description: "", priority: 3, weight: 0.25, createdAt: "" },
  { id: "o-mind", userId: "u-1", name: "mindfulness", description: "", priority: 4, weight: 0.25, createdAt: "" },
];

beforeEach(() => {
  vi.clearAllMocks();
  window.localStorage.clear();
  getObjectives.mockResolvedValue({ data: sampleObjectives, success: true });
  updateObjectiveWeight.mockResolvedValue({ data: sampleObjectives, success: true });
  getBehaviors.mockResolvedValue({ data: { data: [] }, success: true });
  createBehavior.mockImplementation(async (payload: { name: string }) => ({
    data: { id: `b-${payload.name}`, ...payload },
    success: true,
  }));
  getStatus.mockResolvedValue({ configured: false, fastModel: "", strongModel: "" });
  runOptimization.mockResolvedValue({
    data: {
      run: { id: "run-1" },
      schedule: {
        id: "sch-1",
        userId: "u-1",
        date: localISODate(new Date()),
        totalDuration: 60,
        objectiveScores: [],
        createdAt: "",
        scheduledBehaviors: [
          {
            id: "sb-1",
            plannedSessionId: "ps-1",
            behaviorId: "b-1",
            behavior: { id: "b-1", name: "Deep Work", objectiveImpacts: [] },
            scheduledDate: localISODate(new Date()),
            timeSlot: "morning",
            startTime: "09:00",
            endTime: "10:00",
            duration: 60,
            isCompleted: false,
          },
        ],
      },
    },
    success: true,
  });
  previewWeek.mockResolvedValue({
    data: {
      weekStart: localISODate(new Date()),
      rangeStart: localISODate(new Date()),
      rangeEnd: localISODate(new Date()),
      generatedAt: "",
      fingerprint: "fp-1",
      days: [],
      skippedDays: [],
    },
    success: true,
  });
});

describe("OnboardingStudio (MOCKED)", () => {
  it("walks through priorities, habits, and solves the first day", async () => {
    render(
      <MemoryRouter>
        <OnboardingStudio userId="u-1" userName="Alex Rivera" />
      </MemoryRouter>,
    );

    expect(await screen.findByText(/What deserves the most room in your week right now/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Deep Craft & Focus/i }));
    fireEvent.click(screen.getByRole("button", { name: /Choose starter habits/i }));

    expect(await screen.findByText(/Pick the habits you want HabitOS to find time for/i)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText(/Or add your own habit/i), {
      target: { value: "Spanish practice" },
    });
    fireEvent.click(screen.getByRole("button", { name: /^Add$/i }));
    expect(screen.getByText("Spanish practice")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /^Continue$/i }));
    expect(await screen.findByText(/Anything already fixed in your week/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Shape my first plan/i }));

    await waitFor(() => expect(createBehavior).toHaveBeenCalled());
    await waitFor(() => expect(runOptimization).toHaveBeenCalled());
    expect(await screen.findByText(/Here is how today fits together, Alex/i)).toBeInTheDocument();
    expect(screen.getByText("Deep Work")).toBeInTheDocument();
  }, 15_000);

  it("allows skipping directly to the workspace", async () => {
    render(
      <MemoryRouter>
        <OnboardingStudio userId="u-1" userName="Alex Rivera" />
      </MemoryRouter>,
    );

    fireEvent.click(await screen.findByRole("button", { name: /Skip setup/i }));
    expect(mockNavigate).toHaveBeenCalledWith("/dashboard");
  });
});

describe("TodayFlowPanel (MOCKED)", () => {
  const today = localISODate(new Date());
  const sampleDay: WeekDayData = {
    date: today,
    planSource: "draft",
    sessions: [
      {
        id: "s-1",
        title: "Morning Walk",
        startTime: "07:00",
        endTime: "07:30",
        duration: 30,
        behaviorName: "Morning Walk",
        objectiveName: "Health",
        completed: false,
      },
    ],
    commitments: [
      {
        date: today,
        itemId: "c-1",
        kind: "commitment",
        title: "Dentist",
        isPrivate: false,
        startTime: "10:00",
        endTime: "10:45",
        warnings: [],
      },
    ],
    deadlines: [
      {
        date: today,
        itemId: "d-1",
        kind: "deadline",
        title: "Tax form",
        isPrivate: false,
        dueOn: today,
        warnings: [],
      },
    ],
  };

  it("completes a session inline and runs re-plan + declined trade-off check", async () => {
    getSchedule.mockResolvedValue({
      data: {
        id: "run-1",
        userId: "u-1",
        date: today,
        totalDuration: 30,
        objectiveScores: [],
        createdAt: "",
        scheduledBehaviors: [],
        declines: [{ behaviorId: "b-2", behaviorName: "Strength", reason: "over_capacity" }],
      },
    });
    markBehaviorComplete.mockResolvedValue({ data: { message: "ok" } });
    forcedInclude.mockResolvedValue({
      data: {
        fits: true,
        forced: [],
        displaced: [{ behaviorId: "b-1", behaviorName: "Morning Walk", reason: "over_capacity", minutes: 30 }],
        relaxations: [],
        objectiveChange: -5,
        seconds: 0.1,
      },
    });
    const onChanged = vi.fn();

    render(
      <TodayFlowPanel
        day={sampleDay}
        onOpenBlock={vi.fn()}
        onChanged={onChanged}
      />,
    );

    expect(screen.getByText("Tax form")).toBeInTheDocument();
    expect(screen.getByText("Dentist")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Complete Morning Walk/i }));
    await waitFor(() => expect(markBehaviorComplete).toHaveBeenCalledWith("s-1"));
    expect(onChanged).toHaveBeenCalled();

    expect(await screen.findByText("Strength")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /What would it cost to fit it/i }));
    expect(await screen.findByText(/give up Morning Walk \(30 min\)/i)).toBeInTheDocument();
  });
});

function ThemeProbe() {
  const { theme, toggleTheme } = useTheme();
  return (
    <button type="button" onClick={toggleTheme}>
      Theme: {theme}
    </button>
  );
}

describe("Calendar views, habit colors, assistant to-dos, and dark mode (MOCKED)", () => {
  const monday = "2026-06-08";
  const weekDaysSample: WeekDayData[] = [
    {
      date: monday,
      planSource: "draft",
      sessions: [
        {
          id: "s-1",
          title: "Morning Walk",
          startTime: "07:00",
          endTime: "07:30",
          duration: 30,
          behaviorName: "Morning Walk",
          objectiveName: "Health",
          completed: false,
        },
        {
          id: "s-2",
          title: "Deep Craft",
          startTime: "09:00",
          endTime: "10:00",
          duration: 60,
          behaviorName: "Deep Craft",
          objectiveName: "Health",
          completed: false,
        },
      ],
      commitments: [],
      deadlines: [],
    },
  ];

  it("assigns distinct deterministic colors per habit even under the same objective", () => {
    expect(resolveHabitColor("Morning Walk").index).not.toBe(resolveHabitColor("Deep Craft").index);
    expect(resolveHabitColor("Morning Walk")).toEqual(resolveHabitColor("  morning walk "));
  });

  it("switches between Weekly, Daily, and Monthly calendar views and toggles height", async () => {
    itemsGetRange.mockResolvedValue([]);
    render(
      <WeekCalendar
        weekStart={new Date("2026-06-08T00:00:00")}
        days={weekDaysSample}
        selectedDate={monday}
        onSelectDate={vi.fn()}
        onOpenBlock={vi.fn()}
      />,
    );

    const expandBtn = screen.getByRole("button", { name: /expand calendar height/i });
    fireEvent.click(expandBtn);
    expect(screen.getByRole("button", { name: /compact calendar height/i })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    fireEvent.click(screen.getByRole("button", { name: /^daily$/i }));
    expect(screen.getByRole("button", { name: /^daily$/i })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("Deep Craft")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /^monthly$/i }));
    expect(await screen.findByText(/June 2026/i)).toBeInTheDocument();
  });

  it("renders assistant-captured to-dos inside the floating bottom-right dock", async () => {
    getStatus.mockResolvedValue({ configured: true, fastModel: "fast", strongModel: "strong" });
    itemsGetRange.mockResolvedValue([
      {
        date: monday,
        itemId: "item-1",
        kind: "deadline",
        title: "Submit quarterly budget",
        isPrivate: false,
        dueOn: monday,
        warnings: [],
      },
    ]);
    itemsRemove.mockResolvedValue({ deleted: true });

    render(<HelperOrb />);
    fireEvent.click(await screen.findByRole("button", { name: /plan assistant/i }));
    fireEvent.click(screen.getByRole("button", { name: /assistant to-dos/i }));

    expect(await screen.findByText("Submit quarterly budget")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /remove submit quarterly budget/i }));
    await waitFor(() => expect(itemsRemove).toHaveBeenCalledWith("item-1"));
  });

  it("toggles dark mode and persists preference cleanly", () => {
    document.documentElement.classList.remove("dark");
    render(<ThemeProbe />);
    const btn = screen.getByRole("button", { name: /Theme: light/i });
    fireEvent.click(btn);
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(window.localStorage.getItem("habitos_theme")).toBe("dark");
    expect(screen.getByRole("button", { name: /Theme: dark/i })).toBeInTheDocument();
  });
});
