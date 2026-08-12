import { colors, radius, spacing, typography } from './tokens';

// Values are transcribed verbatim from Plan.md §6 — this test guards against
// silent drift from the spec, not just "some value exists".

test('colors match the source design system exactly', () => {
  expect(colors).toEqual({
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
  });
});

test('radius is sharp-cornered everywhere except the three named exceptions', () => {
  expect(radius).toEqual({ none: 0, circle: 999, stepper: 8, inputPill: 10 });
});

test('spacing follows the documented scale', () => {
  expect(spacing).toEqual({ xxs: 4, xs: 6, sm: 8, md: 10, base: 12, lg: 14, xl: 16, xxl: 20, xxxl: 24, section: 32 });
});

test('typography exposes the three bundled Archivo weights and documented sizes', () => {
  expect(typography.family).toEqual({
    regular: 'Archivo_400Regular',
    semibold: 'Archivo_600SemiBold',
    extrabold: 'Archivo_800ExtraBold',
  });
  expect(typography).toMatchObject({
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
  });
});
