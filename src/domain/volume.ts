export type SetLike = { exercise_name: string };

// Tallies logged sets per muscle group for the sets already given (callers
// pass sessionRepository.listSessionSetsInDateRange's result for the current
// Mon-Sun window — Plan.md §4.3: weekly volume is derived at read time, not
// a persisted counter). The exercise->muscle mapping is injected rather than
// imported from domain/constants directly, so this stays testable without
// the full exercise database and reusable once it lands.
export function weeklyVolume(
  sets: SetLike[],
  muscleForExercise: (exerciseName: string) => string | undefined
): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const set of sets) {
    const muscle = muscleForExercise(set.exercise_name);
    if (!muscle) {
      continue;
    }
    counts[muscle] = (counts[muscle] ?? 0) + 1;
  }
  return counts;
}
