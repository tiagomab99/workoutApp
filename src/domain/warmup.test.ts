import { roundToNearest2_5, warmupSets } from './warmup';

test('roundToNearest2_5 rounds to the nearest 2.5 increment', () => {
  expect(roundToNearest2_5(41.5)).toBe(42.5);
  expect(roundToNearest2_5(62.25)).toBe(62.5);
  expect(roundToNearest2_5(20)).toBe(20);
});

test('warmupSets ramps 20/50/75/90% of working weight, reps 10/5/3/1', () => {
  expect(warmupSets(100)).toEqual([
    { weight: 20, reps: 10 },
    { weight: 50, reps: 5 },
    { weight: 75, reps: 3 },
    { weight: 90, reps: 1 },
  ]);
});

test('warmupSets rounds each ramp weight to the nearest 2.5', () => {
  expect(warmupSets(83)).toEqual([
    { weight: 17.5, reps: 10 },
    { weight: 42.5, reps: 5 },
    { weight: 62.5, reps: 3 },
    { weight: 75, reps: 1 },
  ]);
});
