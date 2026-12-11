# HabitOS design brief

## Direction

**Calm. Clear. Quiet.**

Light theme is the morning surface: near-white page, white cards, one
green accent, hairline borders only where they separate regions. Dark
theme is the reference for hierarchy and spacing — light must match its
structure, just with light values.

## Colour rules

- **One accent (green).** Only for interactive emphasis: primary actions,
  focus rings, today/current-time markers. Never decoration.
- **Red only for errors.** Danger/destructive states only. Session blocks
  must never use red-family outlines or fills.
- **Objective colours are tints + a left bar + ink text** in session
  blocks — never full-strength fills or coloured outlines on every edge.
- **Borders only where needed.** Decorative hairlines may be faint;
  any border that identifies a control must reach 3:1 contrast
  (`--border-strong`).
- **Text:** body text ≥ 4.5:1, muted text ≥ 4.5:1, large text ≥ 3:1,
  in both themes. Minimum label size 11px; no pale micro-labels.

## Checklist every UI PR must pass

- [ ] Uses tokens only — no new one-off hex colours, px font sizes,
      spacing values, radii, or shadows outside the token files.
- [ ] Contrast checked: body/muted text ≥ 4.5:1, functional borders and
      focus rings ≥ 3:1, in **both** light and dark.
- [ ] Light **and** dark screenshots attached (1366×768 minimum; 390px
      for layout-touching changes).
- [ ] No red except errors/danger; no second accent colour introduced.
- [ ] Colour is never the only carrier of meaning (pair with text,
      shape, or position).
- [ ] Tap targets ≥ 24px (44px preferred for primary actions);
      visible focus ring on every interactive element.
- [ ] Motion honours `prefers-reduced-motion`.
- [ ] Above-the-fold check at 1366×768: greeting, Up next, Today list,
      and calendar visible without nested-scroll hunting.
