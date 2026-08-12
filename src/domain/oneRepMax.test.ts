import { bestEst1RM, est1RM } from './oneRepMax';

test('est1RM applies weight * (1 + reps/30)', () => {
  expect(est1RM(100, 10)).toBeCloseTo(133.333, 3);
  expect(est1RM(60, 0)).toBe(60);
  expect(est1RM(100, 30)).toBe(200);
});

test('bestEst1RM picks the highest estimated 1RM across sets', () => {
  const sets = [
    { weight: 100, reps: 5 }, // 116.67
    { weight: 90, reps: 10 }, // 120
    { weight: 80, reps: 15 }, // 120
  ];
  expect(bestEst1RM(sets)).toBeCloseTo(120, 5);
});

test('bestEst1RM returns null for an empty set list', () => {
  expect(bestEst1RM([])).toBeNull();
});
