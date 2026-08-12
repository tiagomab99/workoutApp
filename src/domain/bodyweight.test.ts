import { bodyweightStats } from './bodyweight';

// Ten daily entries, 2026-08-01..2026-08-10, weight rising 0.2kg/day: 80.0..81.8.
const tenDays = Array.from({ length: 10 }, (_, i) => ({
  date: `2026-08-${String(i + 1).padStart(2, '0')}`,
  weight: 80 + i * 0.2,
}));

test('latest is the most recent entry\'s weight, regardless of input order', () => {
  const shuffled = [...tenDays].reverse();
  expect(bodyweightStats(shuffled).latest).toBe(81.8);
});

test('7-day average covers only the last 7 entries when more exist', () => {
  // 2026-08-04..2026-08-10: 80.6..81.8, mean of an evenly-spaced run = midpoint.
  expect(bodyweightStats(tenDays).sevenDayAvg).toBeCloseTo(81.2, 6);
});

test('7-day average covers every entry when fewer than 7 exist', () => {
  const threeDays = tenDays.slice(0, 3); // 80.0, 80.2, 80.4
  expect(bodyweightStats(threeDays).sevenDayAvg).toBeCloseTo(80.2, 6);
});

test('change compares against the closest entry at least 7 days before latest', () => {
  // latest = 08-10 (81.8); closest entry >=7 days prior is 08-03 (80.4).
  expect(bodyweightStats(tenDays).changeVsSevenDaysAgo).toBeCloseTo(1.4, 6);
});

test('change is null when no entry is at least 7 days old', () => {
  const threeDays = tenDays.slice(0, 3);
  expect(bodyweightStats(threeDays).changeVsSevenDaysAgo).toBeNull();
});

test('an empty entry list returns all nulls', () => {
  expect(bodyweightStats([])).toEqual({ latest: null, sevenDayAvg: null, changeVsSevenDaysAgo: null });
});
