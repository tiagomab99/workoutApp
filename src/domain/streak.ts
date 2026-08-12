// `sessionDatesDesc` must be distinct calendar dates ('YYYY-MM-DD'), most
// recent first (repositories/sessionRepository.listSessionDatesDesc's
// contract). Walks backward counting consecutive calendar days from the most
// recent session — a >1-day gap breaks the streak. Doesn't require "today"
// to have a session (Plan.md §4.4): a streak from yesterday still counts.
export function trainingStreak(sessionDatesDesc: string[]): number {
  if (sessionDatesDesc.length === 0) {
    return 0;
  }

  const MS_PER_DAY = 86400000;
  let streak = 1;
  let previousMs = Date.parse(sessionDatesDesc[0]);

  for (let i = 1; i < sessionDatesDesc.length; i++) {
    const currentMs = Date.parse(sessionDatesDesc[i]);
    const dayGap = Math.round((previousMs - currentMs) / MS_PER_DAY);
    if (dayGap !== 1) {
      break;
    }
    streak += 1;
    previousMs = currentMs;
  }

  return streak;
}
