import type { MuscleGroup } from './constants';
import { regionForMuscle } from './constants';
import type { DraftExercise, DraftSet } from './finishWorkout';
import type { ExerciseType } from './restSeconds';

// Extends finishWorkout's DraftExercise with the fields the active-workout UI
// needs but the finish-time aggregation doesn't: `type` (warmup ramp / rest
// seconds lookup), `targetSets` (how many rows to seed), and `isExtra`
// (exercises added mid-session via AddExerciseSheet, carried through to each
// of their session_sets rows, Plan.md §2).
export type ActiveDraftExercise = DraftExercise & {
  type: ExerciseType;
  targetSets: number;
  isExtra: boolean;
};

export type ActiveExerciseSeed = {
  exerciseName: string;
  muscle: MuscleGroup;
  type: ExerciseType;
  targetSets: number;
  lastWorkingWeight: number | null;
  isExtra?: boolean;
};

// Builds one exercise's initial in-progress state: `targetSets` empty rows,
// weight pre-filled from the last time this exercise was logged (reps/RIR
// always start blank — only the weight is meant to carry forward).
export function buildActiveDraftExercise(seed: ActiveExerciseSeed): ActiveDraftExercise {
  const sets: DraftSet[] = Array.from({ length: Math.max(seed.targetSets, 1) }, () => ({
    weight: seed.lastWorkingWeight,
    reps: null,
    rir: null,
  }));

  return {
    exerciseName: seed.exerciseName,
    region: regionForMuscle(seed.muscle),
    workingWeight: seed.lastWorkingWeight,
    type: seed.type,
    targetSets: seed.targetSets,
    isExtra: seed.isExtra ?? false,
    sets,
  };
}

// Auto-regulation delta (Plan.md §4.1): -1 removes the last working set of
// the first exercise in the built draft; +1 duplicates it (new row, same
// prefilled weight, left unlogged). 0 is a no-op. Every branch is a fresh
// array/object — the input is never mutated.
export function applyAutoRegDelta(
  exercises: ActiveDraftExercise[],
  delta: -1 | 0 | 1
): ActiveDraftExercise[] {
  if (delta === 0 || exercises.length === 0) {
    return exercises;
  }

  const [first, ...rest] = exercises;
  if (first.sets.length === 0) {
    return exercises;
  }

  const lastSet = first.sets[first.sets.length - 1];
  const updatedSets =
    delta === -1 ? first.sets.slice(0, -1) : [...first.sets, { weight: lastSet.weight, reps: null, rir: null }];

  return [{ ...first, sets: updatedSets }, ...rest];
}
