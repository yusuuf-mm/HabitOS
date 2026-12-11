/**
 * HabitOS proposed design tokens — TypeScript mirror of tokens.proposed.css.
 * PROPOSAL ONLY (do not import yet). Measured contrasts: see AUDIT.md.
 * Objective tints are derived in CSS with color-mix(); here they are
 * recorded as the mix percentage to apply over the theme card colour.
 */

export const lightTokens = {
  page: "#F7F5F0",
  card: "#FFFFFF",
  popover: "#FFFFFF",
  surfaceHover: "#F3F1EC",
  text: "#1F1D1A",
  textMuted: "#6B665E",
  textFaint: "#8A857C",
  border: "#EBEBEB", // decorative hairline only (~8% black)
  hairline: "#F2F2F2", // decorative only (~5% black)
  borderStrong: "#8A857C", // functional borders: 3.67:1 on card
  accent: "#1C7D44",
  accentForeground: "#FFFFFF",
  accentTintMixPercent: 8,
  ring: "#1C7D44",
  success: "#1C7D44",
  successForeground: "#FFFFFF",
  warning: "#8A5A00",
  warningForeground: "#FFFFFF",
  warningTint: "#FBF1DE",
  danger: "#B3261E",
  dangerForeground: "#FFFFFF",
  dangerTint: "#FDECEA",
  info: "#175E82",
  infoForeground: "#FFFFFF",
  objectives: {
    health: { bar: "#0072B2", ink: "#005A8F", tintMixPercent: 8 },
    productivity: { bar: "#009E73", ink: "#006B4C", tintMixPercent: 8 },
    learning: { bar: "#CC79A7", ink: "#8E3E67", tintMixPercent: 8 },
    wellness: { bar: "#C98A00", ink: "#7A5000", tintMixPercent: 8 },
    social: { bar: "#D55E00", ink: "#9C4300", tintMixPercent: 8 },
    financial: { bar: "#56B4E9", ink: "#175E82", tintMixPercent: 8 },
    creativity: { bar: "#B8A600", ink: "#6B5A00", tintMixPercent: 8 },
    mindfulness: { bar: "#52525B", ink: "#27272A", tintMixPercent: 8 },
  },
  sessionBarWidthPx: 3,
} as const;

export const darkTokens = {
  page: "#0B0E14",
  card: "#12161F",
  popover: "#161B27",
  surfaceHover: "#1A2030",
  text: "#EDF1F6",
  textMuted: "#99A2B1",
  textFaint: "#7C8598",
  border: "#2A313E",
  hairline: "#1E2532",
  borderStrong: "#5B6B84", // 3.34:1 on card
  accent: "#27BE91",
  accentForeground: "#0B0E14",
  accentTintMixPercent: 14,
  ring: "#27BE91",
  success: "#2BB673",
  successForeground: "#0B0E14",
  warning: "#F5A623",
  warningForeground: "#0B0E14",
  warningTint: "#34230D",
  danger: "#F26D5B",
  dangerForeground: "#0B0E14",
  dangerTint: "#361914",
  info: "#7CC4EE",
  infoForeground: "#0B0E14",
  objectives: {
    health: { bar: "#38A3FF", ink: "#A3D6FF", tintMixPercent: 16 },
    productivity: { bar: "#2DD4BF", ink: "#88F0E0", tintMixPercent: 16 },
    learning: { bar: "#ED64A6", ink: "#FFB4D7", tintMixPercent: 16 },
    wellness: { bar: "#F5A623", ink: "#FFD58E", tintMixPercent: 16 },
    social: { bar: "#F27457", ink: "#FFB8A8", tintMixPercent: 16 },
    financial: { bar: "#22B8CF", ink: "#92E8F2", tintMixPercent: 16 },
    creativity: { bar: "#E8D44D", ink: "#F5ECA0", tintMixPercent: 16 },
    mindfulness: { bar: "#A1A1AA", ink: "#D4D4D8", tintMixPercent: 16 },
  },
  sessionBarWidthPx: 3,
} as const;

export const typeScalePx = {
  text2xs: 11,
  textXs: 12,
  textSm: 14,
  textBase: 16,
  textLg: 20,
  textXl: 24,
  text2xl: 32,
} as const;

export const spacingPx = {
  space1: 4,
  space2: 8,
  space3: 12,
  space4: 16,
  space6: 24,
  space8: 32,
  space12: 48,
} as const;

export const radiusPx = { sm: 8, md: 12, lg: 16, full: 999 } as const;

export const motion = {
  easeOut: "cubic-bezier(0.22, 1, 0.36, 1)",
  durationFastMs: 120,
  durationBaseMs: 180,
} as const;

export type ThemeTokens = typeof lightTokens;
