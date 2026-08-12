import { sparklinePoints } from './sparkline';

test('normalizes values across the min/max range, y flipped so the max sits at the top', () => {
  expect(sparklinePoints([10, 20, 30], 100, 50)).toBe('0,50 50,25 100,0');
});

test('an empty series produces an empty string', () => {
  expect(sparklinePoints([], 100, 50)).toBe('');
});

test('a single value draws a flat line across the full width', () => {
  expect(sparklinePoints([42], 100, 50)).toBe('0,25 100,25');
});

test('an all-equal series draws a flat line without dividing by zero', () => {
  expect(sparklinePoints([5, 5, 5], 100, 50)).toBe('0,25 50,25 100,25');
});
