import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  ArrowLeft,
  Check,
  Clock,
  Plus,
  Sparkles,
  CalendarRange,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { HabitOSLogo } from "@/components/HabitOSLogo";
import { ObjectiveShape } from "@/components/ObjectiveShape";
import { HelperPanel } from "@/components/HelperPanel";
import { resolveObjective } from "@/lib/objectivePalette";
import { localISODate, mondayOf } from "@/lib/localDate";
import { markOnboardingSeen } from "@/lib/onboardingStorage";
import { roundedPercentages } from "@/lib/percentage";
import { apiClient } from "@/services/apiClient";
import { cn } from "@/lib/utils";
import type {
  Behavior,
  BehaviorCategory,
  BehaviorFormData,
  Objective,
  TimeSlot,
  DailySchedule,
} from "@/types";

interface ObjectiveWithWeight extends Objective {
  weight?: number;
}

interface StarterHabit {
  key: string;
  name: string;
  description: string;
  category: BehaviorCategory;
  durationMin: number;
  durationMax: number;
  energyCost: number;
  preferredTimeSlots: TimeSlot[];
  impacts: Record<string, number>;
}

const STARTER_HABITS: StarterHabit[] = [
  {
    key: "morning-walk",
    name: "Morning Walk",
    description: "Step outside before screens to wake up energy and focus.",
    category: "health",
    durationMin: 30,
    durationMax: 45,
    energyCost: 4,
    preferredTimeSlots: ["early_morning", "morning"],
    impacts: { health: 0.85, wellness: 0.55 },
  },
  {
    key: "deep-work",
    name: "Deep Work",
    description: "Protected uninterrupted focus on your most important project.",
    category: "productivity",
    durationMin: 60,
    durationMax: 90,
    energyCost: 8,
    preferredTimeSlots: ["morning", "afternoon"],
    impacts: { productivity: 1.0, learning: 0.35 },
  },
  {
    key: "reading",
    name: "Focused Reading",
    description: "Read deliberately without notifications.",
    category: "learning",
    durationMin: 30,
    durationMax: 45,
    energyCost: 3,
    preferredTimeSlots: ["evening", "flexible"],
    impacts: { learning: 0.9, mindfulness: 0.3 },
  },
  {
    key: "strength",
    name: "Strength & Movement",
    description: "Physical training session calibrated to your day.",
    category: "health",
    durationMin: 45,
    durationMax: 60,
    energyCost: 7,
    preferredTimeSlots: ["morning", "afternoon", "evening"],
    impacts: { health: 1.0, wellness: 0.4 },
  },
  {
    key: "meditation",
    name: "Mindful Reset",
    description: "Quiet breathing and mental decompression.",
    category: "mindfulness",
    durationMin: 15,
    durationMax: 15,
    energyCost: 1,
    preferredTimeSlots: ["early_morning", "night", "flexible"],
    impacts: { mindfulness: 1.0, wellness: 0.75 },
  },
  {
    key: "journaling",
    name: "Evening Reflection",
    description: "Close the day intentionally and note what worked.",
    category: "wellness",
    durationMin: 15,
    durationMax: 30,
    energyCost: 2,
    preferredTimeSlots: ["evening", "night"],
    impacts: { wellness: 0.85, mindfulness: 0.6 },
  },
];

interface SeasonPreset {
  id: string;
  label: string;
  caption: string;
  weights: Record<string, number>;
}

const SEASON_PRESETS: SeasonPreset[] = [
  {
    id: "balanced",
    label: "Balanced Rhythm",
    caption: "Steady room for health, deep work, learning, and calm.",
    weights: {
      health: 22,
      productivity: 22,
      wellness: 15,
      learning: 15,
      mindfulness: 10,
      social: 8,
      financial: 4,
      creativity: 4,
    },
  },
  {
    id: "deep-builder",
    label: "Deep Craft & Focus",
    caption: "Protect long cognitive blocks while keeping energy sustainable.",
    weights: {
      productivity: 34,
      learning: 20,
      health: 18,
      wellness: 10,
      mindfulness: 8,
      creativity: 6,
      social: 2,
      financial: 2,
    },
  },
  {
    id: "vitality",
    label: "Vitality & Reset",
    caption: "Rebuild sleep, movement, and mental breathing room first.",
    weights: {
      health: 30,
      wellness: 24,
      mindfulness: 18,
      social: 10,
      productivity: 10,
      learning: 4,
      creativity: 2,
      financial: 2,
    },
  },
];

const TIME_SLOT_OPTIONS: { value: TimeSlot; label: string }[] = [
  { value: "morning", label: "Morning" },
  { value: "afternoon", label: "Afternoon" },
  { value: "evening", label: "Evening" },
  { value: "flexible", label: "Flexible" },
];

interface OnboardingStudioProps {
  userId?: string | null;
  userName?: string | null;
}

export function OnboardingStudio({ userId, userName }: OnboardingStudioProps) {
  const navigate = useNavigate();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [objectives, setObjectives] = useState<ObjectiveWithWeight[]>([]);
  const [weightsDraft, setWeightsDraft] = useState<Record<string, number>>({});
  const [activePreset, setActivePreset] = useState<string | null>(null);
  const [existingBehaviors, setExistingBehaviors] = useState<Behavior[]>([]);

  const [selectedStarters, setSelectedStarters] = useState<Record<string, boolean>>({
    "morning-walk": true,
    "deep-work": true,
    meditation: true,
  });
  const [customHabits, setCustomHabits] = useState<StarterHabit[]>([]);
  const [customName, setCustomName] = useState("");
  const [customMinutes, setCustomMinutes] = useState(30);
  const [customSlot, setCustomSlot] = useState<TimeSlot>("morning");
  const [customCategory, setCustomCategory] = useState<BehaviorCategory>("productivity");

  const [helperConfigured, setHelperConfigured] = useState(false);
  const [solving, setSolving] = useState(false);
  const [solveError, setSolveError] = useState<string | null>(null);
  const [solvedSchedule, setSolvedSchedule] = useState<DailySchedule | null>(null);
  const [plannedWeekDays, setPlannedWeekDays] = useState<number>(0);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [objRes, behRes, helperRes] = await Promise.all([
          apiClient.behaviors.getObjectives(),
          apiClient.behaviors.getBehaviors(),
          apiClient.helper.getStatus().catch(() => ({ configured: false, fastModel: "", strongModel: "" })),
        ]);
        if (cancelled) return;
        const objs = (objRes.data ?? []) as ObjectiveWithWeight[];
        setObjectives(objs);
        const pcts = roundedPercentages(objs.map((o) => o.weight ?? 1 / Math.max(objs.length, 1)));
        setWeightsDraft(Object.fromEntries(objs.map((o, i) => [o.id, pcts[i]])));
        setExistingBehaviors(behRes.data?.data ?? []);
        setHelperConfigured(helperRes.configured === true);
      } catch (err) {
        if (!cancelled) {
          setLoadError((err as { message?: string }).message ?? "Could not load your setup options.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const applyPreset = (preset: SeasonPreset) => {
    setActivePreset(preset.id);
    const next: Record<string, number> = {};
    for (const obj of objectives) {
      const key = obj.name.trim().toLowerCase();
      next[obj.id] = preset.weights[key] ?? Math.round(100 / Math.max(objectives.length, 1));
    }
    const normalized = roundedPercentages(objectives.map((o) => next[o.id] ?? 0));
    setWeightsDraft(Object.fromEntries(objectives.map((o, i) => [o.id, normalized[i]])));
  };

  const boostObjective = (objectiveId: string, delta: number) => {
    setActivePreset(null);
    const current = { ...weightsDraft };
    const prevVal = current[objectiveId] ?? 0;
    const nextVal = Math.max(2, Math.min(60, prevVal + delta));
    current[objectiveId] = nextVal;
    const normalized = roundedPercentages(objectives.map((o) => current[o.id] ?? 0));
    setWeightsDraft(Object.fromEntries(objectives.map((o, i) => [o.id, normalized[i]])));
  };

  const addCustomHabit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customName.trim();
    if (!trimmed) return;
    const key = `custom-${Date.now()}`;
    const mins = Math.max(15, Math.min(180, Math.round(customMinutes / 15) * 15));
    const habit: StarterHabit = {
      key,
      name: trimmed,
      description: "Added during initial rhythm setup.",
      category: customCategory,
      durationMin: mins,
      durationMax: mins,
      energyCost: 5,
      preferredTimeSlots: [customSlot],
      impacts: { [customCategory]: 0.9 },
    };
    setCustomHabits((prev) => [...prev, habit]);
    setSelectedStarters((prev) => ({ ...prev, [key]: true }));
    setCustomName("");
  };

  const allHabitOptions = useMemo(() => [...STARTER_HABITS, ...customHabits], [customHabits]);

  const selectedHabitList = useMemo(
    () => allHabitOptions.filter((h) => selectedStarters[h.key]),
    [allHabitOptions, selectedStarters],
  );

  const selectedMinutes = useMemo(
    () => selectedHabitList.reduce((sum, h) => sum + h.durationMin, 0),
    [selectedHabitList],
  );

  const skipToWorkspace = () => {
    markOnboardingSeen(userId);
    navigate("/dashboard");
  };

  const saveWeightsToServer = async () => {
    // Update top changed objective(s) — backend renormalizes remaining weights.
    const sorted = [...objectives].sort(
      (a, b) => (weightsDraft[b.id] ?? 0) - (weightsDraft[a.id] ?? 0),
    );
    for (const obj of sorted.slice(0, 3)) {
      const target = (weightsDraft[obj.id] ?? 0) / 100;
      try {
        await apiClient.behaviors.updateObjectiveWeight(obj.id, target);
      } catch {
        // Non-blocking: keep remaining setup flowing
      }
    }
  };

  const handleSolveFirstPlan = async () => {
    setSolving(true);
    setSolveError(null);
    try {
      await saveWeightsToServer();

      const existingNames = new Set(existingBehaviors.map((b) => b.name.trim().toLowerCase()));
      const objByName = new Map(objectives.map((o) => [o.name.trim().toLowerCase(), o]));

      const created: Behavior[] = [];
      for (const starter of selectedHabitList) {
        if (existingNames.has(starter.name.trim().toLowerCase())) continue;
        const objectiveImpacts = Object.entries(starter.impacts)
          .map(([objName, impactScore]) => {
            const match = objByName.get(objName);
            if (!match) return null;
            return {
              objectiveId: match.id,
              objectiveName: match.name,
              impactScore,
            };
          })
          .filter((x): x is NonNullable<typeof x> => x !== null);

        const payload: BehaviorFormData = {
          name: starter.name,
          description: starter.description,
          category: starter.category,
          energyCost: starter.energyCost,
          durationMin: starter.durationMin,
          durationMax: starter.durationMax,
          preferredTimeSlots: starter.preferredTimeSlots,
          objectiveImpacts,
          isActive: true,
          frequency: "daily",
        };
        const res = await apiClient.behaviors.createBehavior(payload);
        created.push(res.data);
      }

      if (created.length > 0) {
        setExistingBehaviors((prev) => [...created, ...prev]);
      }

      const todayStr = localISODate(new Date());
      const weekStartStr = localISODate(mondayOf(new Date()));

      // Solve today so the user immediately has a living schedule on screen.
      const todayResult = await apiClient.optimization.runOptimization({ targetDate: todayStr });
      setSolvedSchedule(todayResult.data.schedule);

      // Also preview & apply the rest of the week when possible.
      try {
        const preview = await apiClient.optimization.previewWeek(weekStartStr);
        const applicable = (preview.data.days ?? []).filter((d) => d.available);
        if (applicable.length > 0) {
          const applied = await apiClient.optimization.applyWeek({
            weekStart: preview.data.weekStart,
            fingerprint: preview.data.fingerprint,
            dates: applicable.map((d) => d.date),
            expectedResults: Object.fromEntries(
              applicable.map((d) => [d.date, d.resultHash ?? ""]),
            ),
          });
          setPlannedWeekDays(applied.data.appliedDays);
        }
      } catch {
        // Week apply is a bonus on top of today's solved schedule.
      }

      markOnboardingSeen(userId);
    } catch (err) {
      setSolveError(
        (err as { message?: string }).message ??
          "We could not generate your first plan right now. You can adjust durations or enter your workspace directly.",
      );
    } finally {
      setSolving(false);
    }
  };

  const firstName = userName?.trim().split(/\s+/)[0] || "there";

  return (
    <div className="min-h-[100dvh] bg-background text-foreground">
      {/* Calm studio header */}
      <header className="border-b border-border/70 bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-8">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-accent/12 text-accent ring-1 ring-accent/25">
              <HabitOSLogo className="h-4.5 w-4.5" />
            </span>
            <span className="font-semibold tracking-tight">HabitOS</span>
          </Link>

          <div className="flex items-center gap-4">
            <span className="hidden font-mono text-xs text-muted-foreground sm:inline">
              Step {step} of 3
            </span>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={skipToWorkspace}
              className="rounded-full text-xs text-muted-foreground hover:text-foreground"
            >
              Skip setup &amp; explore workspace
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-8 sm:py-14">
        {/* Progress rail */}
        <div className="mb-10 flex items-center gap-2" aria-label="Onboarding progress">
          {[1, 2, 3].map((idx) => (
            <div
              key={idx}
              className={cn(
                "h-1.5 flex-1 rounded-full transition-colors duration-300",
                idx <= step ? "bg-accent" : "bg-border",
              )}
            />
          ))}
        </div>

        {loading ? (
          <div className="py-16 text-center">
            <p className="font-display text-3xl text-foreground">Preparing your studio...</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Loading your life objectives and planner availability.
            </p>
          </div>
        ) : loadError ? (
          <div role="alert" className="workspace-surface p-6">
            <p className="flex items-center gap-2 font-medium text-destructive">
              <AlertCircle className="h-4 w-4" />
              {loadError}
            </p>
            <Button onClick={skipToWorkspace} className="mt-4 rounded-full">
              Continue to workspace
            </Button>
          </div>
        ) : solvedSchedule ? (
          /* Beat 4 — Live Solved Reveal */
          <section className="reveal-stagger space-y-8" aria-label="First plan ready">
            <div className="max-w-2xl space-y-3">
              <span className="inline-flex items-center gap-2 rounded-full bg-accent/10 px-3 py-1 text-xs font-medium text-accent">
                <Sparkles className="h-3.5 w-3.5" />
                Your first schedule is solved
              </span>
              <h1 className="font-display text-4xl text-foreground sm:text-5xl">
                Here is how today fits together, {firstName}.
              </h1>
              <p className="text-base text-muted-foreground">
                The solver placed {solvedSchedule.scheduledBehaviors.length} session
                {solvedSchedule.scheduledBehaviors.length === 1 ? "" : "s"} (
                {solvedSchedule.totalDuration} min) into 15-minute blocks
                {plannedWeekDays > 0 ? ` and mapped ${plannedWeekDays} days ahead` : ""}.
                Whenever life shifts, you can re-plan without losing what you already started.
              </p>
            </div>

            <div className="workspace-surface p-6">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-foreground">Today&apos;s placed sessions</h2>
                <span className="font-mono text-xs text-muted-foreground">
                  {localISODate(new Date())}
                </span>
              </div>

              {solvedSchedule.scheduledBehaviors.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No sessions fit into the remaining hours today, and your habits are saved for tomorrow and your week plan.
                </p>
              ) : (
                <ol className="space-y-2.5">
                  {solvedSchedule.scheduledBehaviors.map((sb, i) => {
                    const topImpact = sb.behavior?.objectiveImpacts?.reduce(
                      (best, cur) =>
                        !best || cur.impactScore > best.impactScore ? cur : best,
                      undefined as (typeof sb.behavior.objectiveImpacts)[number] | undefined,
                    );
                    const style = resolveObjective(topImpact?.objectiveName ?? sb.behavior?.category);
                    return (
                      <li
                        key={sb.id}
                        style={{ "--stagger": i } as React.CSSProperties}
                        className="reveal-stagger flex items-center justify-between gap-4 rounded-xl border px-4 py-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                            style={{ backgroundColor: style.tint, color: style.ink }}
                          >
                            <ObjectiveShape shape={style.shape} color="currentColor" size={14} />
                          </span>
                          <div className="min-w-0">
                            <p className="truncate font-medium text-foreground">
                              {sb.behavior?.name ?? "Session"}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {style.label} · {sb.duration} min
                            </p>
                          </div>
                        </div>
                        <span className="shrink-0 font-mono text-xs font-medium text-foreground">
                          {sb.startTime}–{sb.endTime}
                        </span>
                      </li>
                    );
                  })}
                </ol>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Button
                size="lg"
                onClick={skipToWorkspace}
                className="tactile-press gap-2 rounded-full bg-primary px-7 text-primary-foreground hover:bg-primary/90"
              >
                Enter your workspace
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={() => navigate("/behaviors")}
                className="rounded-full"
              >
                Fine-tune habits
              </Button>
            </div>
          </section>
        ) : step === 1 ? (
          /* Beat 1 — Priorities */
          <section className="reveal-stagger space-y-8" aria-label="Step 1: What matters most">
            <div className="max-w-2xl space-y-3">
              <p className="font-mono text-xs uppercase tracking-widest text-accent">
                Welcome, {firstName}
              </p>
              <h1 className="font-display text-4xl text-foreground sm:text-5xl">
                What deserves the most room in your week right now?
              </h1>
              <p className="text-base text-muted-foreground">
                HabitOS balances your day across eight life objectives. Pick a starting rhythm or
                nudge the priorities that matter most in this season.
              </p>
            </div>

            {/* Season Presets */}
            <div className="grid gap-3 md:grid-cols-3">
              {SEASON_PRESETS.map((preset) => {
                const active = activePreset === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyPreset(preset)}
                    className={cn(
                      "tactile-press rounded-2xl border p-4 text-left transition-all",
                      active
                        ? "border-accent bg-accent/8 ring-1 ring-accent/30"
                        : "border-border bg-card/70 hover:border-accent/40",
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-foreground">{preset.label}</span>
                      {active && <Check className="h-4 w-4 text-accent" />}
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                      {preset.caption}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* 8 Objective Weight Pills */}
            <div className="workspace-surface p-5 sm:p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-foreground">Your 8 life objectives</h2>
                <span className="text-xs text-muted-foreground">
                  Adjusts how the solver weighs competing habits (totals 100%)
                </span>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {objectives.map((obj) => {
                  const style = resolveObjective(obj.name);
                  const pct = weightsDraft[obj.id] ?? 0;
                  return (
                    <div
                      key={obj.id}
                      className="flex flex-col justify-between rounded-xl border border-border/80 bg-background/70 p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span
                            className="flex h-7 w-7 items-center justify-center rounded-lg"
                            style={{ backgroundColor: style.tint, color: style.ink }}
                          >
                            <ObjectiveShape shape={style.shape} color="currentColor" size={13} />
                          </span>
                          <span className="text-sm font-medium capitalize text-foreground">
                            {obj.name}
                          </span>
                        </div>
                        <span className="font-mono text-sm font-semibold tabular-nums text-foreground">
                          {pct}%
                        </span>
                      </div>

                      <div className="mt-3 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => boostObjective(obj.id, -5)}
                          aria-label={`Decrease ${obj.name} weight`}
                          className="tactile-press flex h-7 w-7 items-center justify-center rounded-lg border border-border text-xs font-medium hover:bg-secondary"
                        >
                          −
                        </button>
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-secondary">
                          <div
                            className="h-full rounded-full transition-all duration-300"
                            style={{
                              width: `${Math.min(100, pct * 2)}%`,
                              backgroundColor: style.swatch,
                            }}
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => boostObjective(obj.id, 5)}
                          aria-label={`Increase ${obj.name} weight`}
                          className="tactile-press flex h-7 w-7 items-center justify-center rounded-lg border border-border text-xs font-medium hover:bg-secondary"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <p className="text-xs text-muted-foreground">
                You can rebalance these anytime in Habits &amp; Priorities.
              </p>
              <Button
                type="button"
                size="lg"
                onClick={() => setStep(2)}
                className="tactile-press gap-2 rounded-full bg-primary px-7 text-primary-foreground"
              >
                Choose starter habits
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </section>
        ) : step === 2 ? (
          /* Beat 2 — Seed Habits */
          <section className="reveal-stagger space-y-8" aria-label="Step 2: Choose your habits">
            <div className="max-w-2xl space-y-3">
              <p className="font-mono text-xs uppercase tracking-widest text-accent">
                Flexible building blocks
              </p>
              <h1 className="font-display text-4xl text-foreground sm:text-5xl">
                Pick the habits you want HabitOS to find time for.
              </h1>
              <p className="text-base text-muted-foreground">
                Unlike a static calendar, habits float inside your preferred windows so the
                solver can move them cleanly when meetings or errands shift.
              </p>
            </div>

            {existingBehaviors.length > 0 && (
              <div className="rounded-xl border border-accent/25 bg-accent/6 px-4 py-3 text-sm text-foreground">
                You already have <strong>{existingBehaviors.length}</strong> saved habit
                {existingBehaviors.length === 1 ? "" : "s"}. Any new ones you select here will be
                added alongside them.
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {allHabitOptions.map((habit) => {
                const picked = Boolean(selectedStarters[habit.key]);
                const style = resolveObjective(habit.category);
                return (
                  <button
                    key={habit.key}
                    type="button"
                    aria-pressed={picked}
                    onClick={() =>
                      setSelectedStarters((prev) => ({ ...prev, [habit.key]: !prev[habit.key] }))
                    }
                    className={cn(
                      "tactile-press flex flex-col justify-between rounded-2xl border p-4 text-left transition-all",
                      picked
                        ? "border-accent bg-card ring-1 ring-accent/35 shadow-sm"
                        : "border-border/80 bg-card/55 opacity-85 hover:opacity-100 hover:border-border",
                    )}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <span
                          className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium"
                          style={{ backgroundColor: style.tint, color: style.ink }}
                        >
                          <ObjectiveShape shape={style.shape} color="currentColor" size={10} />
                          {style.label}
                        </span>
                        <span
                          className={cn(
                            "flex h-5 w-5 items-center justify-center rounded-full border transition-colors",
                            picked
                              ? "border-accent bg-accent text-accent-foreground"
                              : "border-border bg-background",
                          )}
                        >
                          {picked && <Check className="h-3 w-3" />}
                        </span>
                      </div>

                      <h3 className="mt-3 font-medium text-foreground">{habit.name}</h3>
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                        {habit.description}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center gap-3 border-t border-border/60 pt-2.5 font-mono text-[11px] text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {habit.durationMin === habit.durationMax
                          ? `${habit.durationMin}m`
                          : `${habit.durationMin}–${habit.durationMax}m`}
                      </span>
                      <span className="capitalize">
                        {habit.preferredTimeSlots.map((s) => s.replace("_", " ")).join(", ")}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Inline custom habit */}
            <form
              onSubmit={addCustomHabit}
              className="workspace-surface flex flex-col gap-3 p-4 sm:flex-row sm:items-end"
            >
              <div className="flex-1 space-y-1.5">
                <label htmlFor="custom-habit-name" className="text-xs font-medium text-foreground">
                  Or add your own habit
                </label>
                <Input
                  id="custom-habit-name"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder="e.g. Spanish practice, Sketchbook, Guitar"
                  className="bg-background"
                />
              </div>
              <div className="flex flex-wrap items-end gap-2">
                <div className="space-y-1.5">
                  <label htmlFor="custom-habit-mins" className="text-xs font-medium text-foreground">
                    Minutes
                  </label>
                  <select
                    id="custom-habit-mins"
                    value={customMinutes}
                    onChange={(e) => setCustomMinutes(Number(e.target.value))}
                    className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                  >
                    {[15, 30, 45, 60, 90].map((m) => (
                      <option key={m} value={m}>
                        {m} min
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="custom-habit-slot" className="text-xs font-medium text-foreground">
                    Window
                  </label>
                  <select
                    id="custom-habit-slot"
                    value={customSlot}
                    onChange={(e) => setCustomSlot(e.target.value as TimeSlot)}
                    className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                  >
                    {TIME_SLOT_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="custom-habit-cat" className="text-xs font-medium text-foreground">
                    Objective
                  </label>
                  <select
                    id="custom-habit-cat"
                    value={customCategory}
                    onChange={(e) => setCustomCategory(e.target.value as BehaviorCategory)}
                    className="h-10 rounded-md border border-input bg-background px-3 text-sm capitalize"
                  >
                    {["productivity", "health", "learning", "wellness", "mindfulness", "creativity", "social", "financial"].map(
                      (c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ),
                    )}
                  </select>
                </div>
                <Button type="submit" variant="outline" className="gap-1.5">
                  <Plus className="h-4 w-4" />
                  Add
                </Button>
              </div>
            </form>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setStep(1)}
                className="gap-2 rounded-full"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </Button>

              <div className="flex flex-wrap items-center gap-4">
                <span className="font-mono text-xs text-muted-foreground">
                  {selectedHabitList.length} selected · ~{selectedMinutes} min/day
                </span>
                <Button
                  type="button"
                  size="lg"
                  disabled={selectedHabitList.length === 0 && existingBehaviors.length === 0}
                  onClick={() => setStep(3)}
                  className="tactile-press gap-2 rounded-full bg-primary px-7 text-primary-foreground"
                >
                  Continue
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </section>
        ) : (
          /* Beat 3 — Commitments + Solve */
          <section className="reveal-stagger space-y-8" aria-label="Step 3: Anchor and solve">
            <div className="max-w-2xl space-y-3">
              <p className="font-mono text-xs uppercase tracking-widest text-accent">
                Real-life context
              </p>
              <h1 className="font-display text-4xl text-foreground sm:text-5xl">
                Anything already fixed in your week?
              </h1>
              <p className="text-base text-muted-foreground">
                {helperConfigured
                  ? "Tell the Plan Assistant in plain words — appointments, errands, or deadlines — and it will anchor them so your habits fit around real life. Or jump straight to solving."
                  : "HabitOS is ready to solve your selected habits into 15-minute blocks. You can add fixed appointments anytime from the workspace."}
              </p>
            </div>

            {helperConfigured && (
              <div className="max-w-2xl">
                <HelperPanel date={localISODate(new Date())} />
              </div>
            )}

            {solveError && (
              <div role="alert" className="rounded-xl border border-destructive/30 bg-destructive/8 p-4 text-sm text-destructive">
                {solveError}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border/75 pt-6">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setStep(2)}
                disabled={solving}
                className="gap-2 rounded-full"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </Button>

              <Button
                type="button"
                size="lg"
                disabled={solving}
                onClick={() => void handleSolveFirstPlan()}
                className="tactile-press gap-2 rounded-full bg-accent px-8 text-accent-foreground hover:bg-accent/90"
              >
                <CalendarRange className="h-4 w-4" />
                {solving ? "Shaping your first plan..." : "Shape my first plan"}
              </Button>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
