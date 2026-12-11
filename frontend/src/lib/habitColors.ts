export interface HabitColorStyle {
  index: number;
  bar: string;
  ink: string;
  tint: string;
  border: string;
}

const HABIT_SLOT_COUNT = 10;

function stableHabitHash(value: string): number {
  let hash = 5381;
  for (let i = 0; i < value.length; i += 1) {
    hash = ((hash << 5) + hash + value.charCodeAt(i)) >>> 0;
  }
  return hash;
}

/**
 * Deterministic per-habit visual accent so every habit in the calendar and
 * daily timeline carries its own distinct color stripe and surface tint in
 * both light and dark modes.
 */
export function resolveHabitColor(habitName?: string | null): HabitColorStyle {
  const normalized = (habitName ?? "").trim().toLowerCase();
  const index = normalized ? stableHabitHash(normalized) % HABIT_SLOT_COUNT : 0;
  return {
    index,
    bar: `var(--habit-${index}-bar)`,
    ink: `var(--habit-${index}-ink)`,
    tint: `var(--habit-${index}-tint)`,
    border: `var(--habit-${index}-border)`,
  };
}
