export type BodyweightEntryLike = { date: string; weight: number };

export type BodyweightStats = {
  latest: number | null;
  sevenDayAvg: number | null;
  changeVsSevenDaysAgo: number | null; // null renders as "–" (Plan.md §4.5)
};

// "Change" is redefined vs. ~7 days ago, not vs. the first-ever entry
// (Plan.md §4.5): latest minus the closest entry that's at least 7 days
// older than the latest one, or null if no entry qualifies.
export function bodyweightStats(entries: BodyweightEntryLike[]): BodyweightStats {
  if (entries.length === 0) {
    return { latest: null, sevenDayAvg: null, changeVsSevenDaysAgo: null };
  }

  const sorted = [...entries].sort((a, b) => a.date.localeCompare(b.date));
  const latestEntry = sorted[sorted.length - 1];

  const recentWindow = sorted.slice(-7);
  const sevenDayAvg = recentWindow.reduce((sum, entry) => sum + entry.weight, 0) / recentWindow.length;

  const latestMs = Date.parse(latestEntry.date);
  const MS_PER_DAY = 86400000;
  // Ascending order: the last entry that still qualifies (>=7 days back) is
  // the closest one to 7 days ago.
  const qualifying = sorted.filter((entry) => (latestMs - Date.parse(entry.date)) / MS_PER_DAY >= 7);
  const comparisonEntry = qualifying[qualifying.length - 1] ?? null;

  return {
    latest: latestEntry.weight,
    sevenDayAvg,
    changeVsSevenDaysAgo: comparisonEntry ? latestEntry.weight - comparisonEntry.weight : null,
  };
}
