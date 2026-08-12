export function est1RM(weight: number, reps: number): number {
  return weight * (1 + reps / 30);
}

export type LoggedSet = { weight: number; reps: number };

// Best (max) estimated 1RM across a session's logged sets for one exercise.
export function bestEst1RM(sets: LoggedSet[]): number | null {
  if (sets.length === 0) {
    return null;
  }
  return Math.max(...sets.map((set) => est1RM(set.weight, set.reps)));
}
