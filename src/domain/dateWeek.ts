// Returns the Monday–Sunday calendar week (as ISO 'YYYY-MM-DD' bounds)
// containing `referenceDate`. Used to scope weekly-volume queries (Plan.md
// §4.3) — weekly volume is derived at read time from this window, not a
// persisted counter.
export type WeekWindow = { start: string; end: string };

export function weekWindow(referenceDate: Date): WeekWindow {
  const dayOfWeek = referenceDate.getDay(); // 0=Sun..6=Sat
  const daysSinceMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;

  const monday = new Date(referenceDate);
  monday.setDate(referenceDate.getDate() - daysSinceMonday);

  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);

  return { start: toIsoDate(monday), end: toIsoDate(sunday) };
}

// Formats using local date components (not toISOString, which converts to
// UTC and can shift the calendar date near midnight in timezones behind UTC).
// Exported for other same-day writes (e.g. finishActiveWorkout's session
// date, standalone cardio/bodyweight/nutrition entries) that need the same
// local-calendar-date behavior.
export function toIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
