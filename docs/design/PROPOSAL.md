# Design proposal (not applied)

Companion files: `tokens.proposed.css`, `tokens.proposed.ts`.
Measurements behind every change: `AUDIT.md`. Direction: `BRIEF.md`.

Starting values were taken from the brief (light page `#F7F5F0`, card
`#FFFFFF`, text `#1F1D1A`, muted `#6B665E`, border ~8% black, hairline
~5% black). Measured results: text 15.43:1 on page / 16.81:1 on card,
muted 5.23:1 / 5.70:1, accent 5.16:1 on card — all pass AA unchanged.
Adjustments were made only where measurements required them:

- Functional borders get `--border-strong` (`#8A857C` light = 3.67:1 on
  card, 3.37:1 on page; `#5B6B84` dark = 3.34:1 on card). The 8%/5%
  hairlines measure only 1.19:1 / 1.12:1, so they are classified
  decorative and must never be the sole boundary of a control.
- Wellness/creativity objective bars darkened (`#C98A00`, `#B8A600`
  light) because the current bars measure 2.95:1 / 2.47:1 on white.
- Objective inks on 8% tints all measure ≥ 5.9:1 (health 6.59,
  productivity 5.97, learning 6.39, wellness 6.55, social 5.92,
  financial 6.66, creativity 6.37, mindfulness 13.20) — tints stay soft.

## Mapping: existing → proposed (core tokens)

| Existing (light) | Value | Proposed | Value |
|---|---|---|---|
| `--background` | #F4F1EB | `--page` | #F7F5F0 |
| `--card` / `--popover` | #FEFDFB | `--card` / `--popover` | #FFFFFF |
| `--foreground` | #22231F | `--text` | #1F1D1A |
| `--muted-foreground` | #696359 | `--text-muted` | #6B665E |
| `--muted` (fill) | #E9E4DD | `--surface-hover` | #F3F1EC |
| `--border` | #C9BFB1 (1.79:1 on card) | `--border` hairline + `--border-strong` | #EBEBEB (decorative) + #8A857C (functional) |
| `--input` | #C4BAAB (1.70:1) | `--border-strong` | #8A857C |
| `--accent` / `--ring` | #1C7D44 | `--accent` / `--ring` | #1C7D44 (unchanged) |
| `--success` | #1F7A45 | `--success` | #1C7D44 (same green = the one accent) |
| `--warning` | #D98612 (2.80:1 graphic on card) | `--warning` text `#8A5A00` (5.93:1); tint `#FBF1DE` | darkened for text use |
| `--destructive` | #CA2B2B | `--danger` | #B3261E (6.54:1 as text/on white) |
| `--info` | #1588C1 | `--info` | #175E82 |
| `--habit-0..9` × bar/ink/tint/border | 40 hex tokens | objective tokens only (8 objectives × bar/ink/tint) | session colour comes from the habit's objective, not a 10-slot rainbow |
| `--radius: 0.75rem` + ad-hoc `rounded-sm..2xl` | mixed | `--radius-sm/md/lg/full` | 8 / 12 / 16 / 999px |
| ad-hoc text sizes (xs–4xl, 9.5/10/11px one-offs) | mixed | type scale | 11 / 12 / 14 / 16 / 20 / 24 / 32px, nothing below 11px |

Dark mapping is analogous (`--background #0B0E14`, `--card #11151C` →
`--page #0B0E14`, `--card #12161F`, `--border #2A303C` → hairline
`#2A313E` + `--border-strong #5B6B84`); dark is the reference theme, so
its hierarchy/spacing stay and only token names/values are regularized.

Objective mapping for the retired habit palettes: habit index mod 8 →
objective order (health, productivity, learning, wellness, social,
financial, creativity, mindfulness); the two extra habit slots reuse
health/productivity. Session blocks then read: white card, 3px left bar
in the objective bar colour, objective ink text, optional 8% tint wash
on hover/selected only — no coloured outline, so nothing reads as an
error.

## Redesign notes

- **Session blocks:** white fill, left accent bar (3px, objective bar
  colour), ink text at ≥5.9:1. Delete per-habit border colours; red
  hues only from the social objective bar, paired with its shape/text
  label so colour never acts alone.
- **Calendar lines:** hour lines at `--hairline` (5%); day separators at
  `--border` (8%) only between days; outer frame at `--border-strong`
  only where the grid is a functional boundary. Fewer, quieter lines.
- **Above the fold (1366×768):** greeting + plan-health strip, Up next,
  Today list, then the calendar (fitted height) visible in the first
  viewport. Life map and stats (Sessions done / Minutes planned /
  Upcoming) move below the fold.
- **Calendar height/position:** fit the grid to the viewport
  (`calc(100vh - offset)` with a floor), open scrolled to the current
  time (or 08:00 before morning), remove the page-inside-a-box nested
  scroll feel by giving the calendar the remaining page height.
- **Past days:** narrower columns for past days (about 60% width) so
  today/future get the space; today column keeps its accent header.
- **Assistant floater:** fixed bottom-right on every route (including
  dashboard), `z-index` above page content but below dialogs, with
  uniform page bottom padding (`padding-bottom` on main) so it never
  covers content, the calendar scrollbar, or mobile bottom bars.

## Ranked fix list (small PRs, token adoption first)

| # | PR | Scope | Files | Risk | Screenshot plan |
|---|---|---|---|---|---|
| 1 | Token adoption | Replace core HSL tokens with proposed light/dark values; add `--border-strong`, hairline split; keep component code unchanged | `index.css`, `tailwind.config.ts` | Low — colour values only, layout untouched | Before/after dashboard + login, light/dark, 1366×768 |
| 2 | Session blocks | Objective tint + left bar, drop habit borders/red outlines | `WeekCalendar.tsx`, `TodayFlowPanel.tsx`, `habitColors.ts` (retire), `objectivePalette.ts` | Medium — colour mapping changes visible blocks | Before/after weekly calendar light/dark |
| 3 | Calendar frame | Line reduction, viewport-fitted height, open at current time, narrow past-day columns | `WeekCalendar.tsx`, `Dashboard.tsx`, `index.css` | Medium — layout/scroll behaviour | Before/after daily/weekly/monthly at 1366×768 + 390px |
| 4 | Above-fold layout | Reorder dashboard: greeting, Up next, Today, calendar above fold; life map/stats below | `Dashboard.tsx`, `TodayFlowPanel.tsx`, `PlanHealthRail.tsx` | Medium — page composition | Before/after 1366×768 first viewport |
| 5 | Assistant floater | Fixed bottom-right dock everywhere, bottom page padding, z-index rule | `AppLayout.tsx`, `HelperOrb.tsx`, `index.css` | Low — positioning only | Before/after dashboard + schedule, desktop + 390px |
| 6 | Type floor | Replace 9.5/10px one-offs with 11px token; bump pale labels to muted/ink | `WeekCalendar.tsx`, `TodayFlowPanel.tsx`, `Dashboard.tsx`, `index.css` | Low — readability only | Before/after label-heavy views light/dark |

Each PR: tokens only for colour/spacing/radius changes (per `BRIEF.md`
checklist), no new one-off values, light+dark screenshots attached.
