import { trainingStreak } from './streak';

test('no sessions is a streak of 0', () => {
  expect(trainingStreak([])).toBe(0);
});

test('a single session is a streak of 1', () => {
  expect(trainingStreak(['2026-08-12'])).toBe(1);
});

test('consecutive calendar days extend the streak', () => {
  expect(trainingStreak(['2026-08-12', '2026-08-11', '2026-08-10'])).toBe(3);
});

test('a gap of more than one day breaks the streak', () => {
  expect(trainingStreak(['2026-08-12', '2026-08-11', '2026-08-08'])).toBe(2);
});

test('the streak doesn\'t need to include today — a run ending yesterday still counts', () => {
  expect(trainingStreak(['2026-08-09', '2026-08-08', '2026-08-07'])).toBe(3);
});
