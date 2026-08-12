import { weekWindow } from './dateWeek';

test('a Wednesday resolves to that week\'s Monday-Sunday bounds', () => {
  // 2026-08-12 is a Wednesday.
  expect(weekWindow(new Date(2026, 7, 12))).toEqual({ start: '2026-08-10', end: '2026-08-16' });
});

test('a Monday is its own week start', () => {
  expect(weekWindow(new Date(2026, 7, 10))).toEqual({ start: '2026-08-10', end: '2026-08-16' });
});

test('a Sunday is its own week end', () => {
  expect(weekWindow(new Date(2026, 7, 16))).toEqual({ start: '2026-08-10', end: '2026-08-16' });
});

test('a week window spanning a month boundary', () => {
  // 2026-09-01 is a Tuesday, in the week of 2026-08-31..2026-09-06.
  expect(weekWindow(new Date(2026, 8, 1))).toEqual({ start: '2026-08-31', end: '2026-09-06' });
});
