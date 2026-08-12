import type { Mesocycle } from '../db/types';
import type { BodyRegion } from './constants';
import { bestEst1RM } from './oneRepMax';
import { getTargetRIR, type MesocycleForRir } from './rir';

export type DraftSet = { weight: number | null; reps: number | null; rir: number | null };

export type DraftExercise = {
  exerciseName: string;
  region: BodyRegion;
  workingWeight: number | null;
  sets: DraftSet[];
};

export type WorkoutDraft = {
  // Non-cardio only — cardio sets logged in the same workout are written to
  // cardio_sessions separately and aren't part of this aggregation.
  exercises: DraftExercise[];
};

export type LoggedDraftSet = { weight: number; reps: number; rir: number | null };

export type FinishedExercise = {
  exerciseName: string;
  loggedSets: LoggedDraftSet[];
  best1RM: number | null;
  recommendation: string;
  // What to persist to last_working_weights: the weight already used this
  // session, falling back to the first logged set's weight (Plan.md §10).
  // The recommendation is informational text only — never auto-applied.
  nextWorkingWeight: number;
};

export type FinishWorkoutResult = {
  exercises: FinishedExercise[];
  nextMesocycleWeek: number;
};

export type MesocycleForFinish = MesocycleForRir & Pick<Mesocycle, 'total_weeks'>;

export function finishWorkout(draft: WorkoutDraft, mesocycle: MesocycleForFinish): FinishWorkoutResult {
  const targetRIR = getTargetRIR(mesocycle);
  const exercises = draft.exercises.map((exercise) => finishExercise(exercise, targetRIR));
  const nextMesocycleWeek = mesocycle.week >= mesocycle.total_weeks ? 1 : mesocycle.week + 1;

  return { exercises, nextMesocycleWeek };
}

function isLoggedSet(set: DraftSet): set is LoggedDraftSet {
  return set.weight !== null && set.reps !== null;
}

function finishExercise(exercise: DraftExercise, targetRIR: number): FinishedExercise {
  const loggedSets = exercise.sets.filter(isLoggedSet);
  const best1RM = bestEst1RM(loggedSets);
  const nextWorkingWeight = exercise.workingWeight ?? loggedSets[0]?.weight ?? 0;

  if (loggedSets.length === 0) {
    return { exerciseName: exercise.exerciseName, loggedSets, best1RM, recommendation: 'No sets logged', nextWorkingWeight };
  }

  const metProgressionThreshold = loggedSets.every((set) => set.reps >= 12 && (set.rir === null || set.rir <= targetRIR));
  const recommendation = metProgressionThreshold
    ? exercise.region === 'upper'
      ? '+2.5 kg'
      : '+5 kg'
    : 'same weight';

  return { exerciseName: exercise.exerciseName, loggedSets, best1RM, recommendation, nextWorkingWeight };
}
