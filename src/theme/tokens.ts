// Dark-only, static design tokens ported from the source prototype (Plan.md §6).
// No ThemeProvider — screens import these directly.

export const colors = {
  bg: '#171514',
  surface: '#1f1c1b',
  surfaceInput: '#272322',
  text: '#f2efee',
  textMuted: 'rgba(242,239,238,0.5)',
  textSubtle: 'rgba(242,239,238,0.6)',
  textFaint: 'rgba(242,239,238,0.4)',
  textFainter: 'rgba(242,239,238,0.35)',
  border: 'rgba(242,239,238,0.14)',
  divider: 'rgba(242,239,238,0.08)',
  trackBg: 'rgba(242,239,238,0.1)',
  outline: 'rgba(242,239,238,0.25)',
  accent: '#ec3013',
  accentSoft: 'rgba(236,48,19,0.14)',
  accentSecondary: '#ff9783',
} as const;

// Sharp corners everywhere by default; the three non-zero values are explicit
// per-component overrides seen in the source markup (±stepper buttons, the
// weight/reps/RIR input pill, circular dots/avatars/timer ring).
export const radius = { none: 0, circle: 999, stepper: 8, inputPill: 10 } as const;

export const spacing = { xxs: 4, xs: 6, sm: 8, md: 10, base: 12, lg: 14, xl: 16, xxl: 20, xxxl: 24, section: 32 } as const;

export const typography = {
  family: { regular: 'Archivo_400Regular', semibold: 'Archivo_600SemiBold', extrabold: 'Archivo_800ExtraBold' },
  pageTitle: 26,
  sectionTitle: 22,
  summaryTitle: 24,
  sheetTitle: 18,
  sheetTitleLg: 19,
  statLarge: 22,
  statMedium: 18,
  cardTitle: 15,
  body: 13,
  bodySmall: 12,
  kicker: 10,
  timerDigits: 38,
} as const;
