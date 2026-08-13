export type ExerciseResultLike = { exercise_name: string; est_1rm: number | null; date: string };

export type PersonalRecord = { exerciseName: string; best1RM: number; date: string };

// Picks each exercise's best (max) est_1rm across every session ever logged
// (Plan.md §4.8: no cap on writes, only on queries) — feeds both Progress >
// Analytics' PR list and Dashboard's Personal Record card. `results` is
// expected oldest-first (sessionRepository.listExerciseResultsHistory's
// contract), so a tie keeps the date it was first achieved rather than the
// most recent repeat.
export function personalRecords(results: ExerciseResultLike[]): PersonalRecord[] {
  const best = new Map<string, PersonalRecord>();

  for (const result of results) {
    if (result.est_1rm === null) {
      continue;
    }
    const existing = best.get(result.exercise_name);
    if (!existing || result.est_1rm > existing.best1RM) {
      best.set(result.exercise_name, { exerciseName: result.exercise_name, best1RM: result.est_1rm, date: result.date });
    }
  }

  return Array.from(best.values()).sort((a, b) => b.best1RM - a.best1RM);
}
