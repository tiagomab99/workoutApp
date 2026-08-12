import type { SessionExerciseResultInput, SessionSetInput, WorkoutSessionInput } from '../db/types';
import type { ActiveDraftExercise } from './activeWorkoutDraft';
import type { FinishWorkoutResult } from './finishWorkout';

export type FinishedSessionInput = {
  templateId: number | null;
  date: string; // ISO 'YYYY-MM-DD', matches workout_sessions.date (Plan.md §2)
  startedAt: string; // ISO timestamp, workout-start
  finishedAt: string; // ISO timestamp, "Finish Workout" press
  checkinDelta: -1 | 0 | 1 | null;
  // Same order as finishWorkout's draft.exercises / result.exercises — needed
  // here only for each exercise's `isExtra` flag, which finishWorkout's
  // result doesn't carry (Plan.md §2's is_extra column).
  exercises: ActiveDraftExercise[];
};

export type LastWorkingWeightUpdate = { exerciseName: string; weight: number };
export type LastSessionSetsUpdate = {
  exerciseName: string;
  sets: { position: number; weight: number; reps: number; rir: number | null }[];
};

export type SessionWritePayload = {
  session: WorkoutSessionInput;
  exerciseResults: SessionExerciseResultInput[];
  sets: SessionSetInput[];
  // finishWorkout (Plan.md §10) says every exercise carries a working weight
  // forward and gets its set-history replaced, regardless of whether
  // anything was logged this session — so these two arrays always have one
  // entry per exercise, same as exerciseResults.
  lastWorkingWeights: LastWorkingWeightUpdate[];
  lastSessionSets: LastSessionSetsUpdate[];
};

const MIN_DURATION_MIN = 1;

// Combines the domain's finishWorkout() result with the raw draft (for the
// is_extra flag) into exactly the shapes sessionRepository/lastWorkingWeights
// Repository/lastSessionSetsRepository expect — kept pure and separate from
// domainStore.finishActiveWorkout so the write-payload logic is unit-testable
// without mocking SQLite.
export function buildSessionWritePayload(input: FinishedSessionInput, result: FinishWorkoutResult): SessionWritePayload {
  const exerciseResults: SessionExerciseResultInput[] = [];
  const sets: SessionSetInput[] = [];
  const lastWorkingWeights: LastWorkingWeightUpdate[] = [];
  const lastSessionSets: LastSessionSetsUpdate[] = [];
  let totalSets = 0;
  let rirSum = 0;
  let rirCount = 0;

  result.exercises.forEach((finished, index) => {
    const draftExercise = input.exercises[index];

    exerciseResults.push({
      exercise_name: finished.exerciseName,
      est_1rm: finished.best1RM,
      action_text: finished.recommendation,
      sets_count: finished.loggedSets.length,
      position: index,
    });

    finished.loggedSets.forEach((set, position) => {
      sets.push({
        exercise_name: finished.exerciseName,
        weight: set.weight,
        reps: set.reps,
        rir: set.rir,
        is_extra: draftExercise.isExtra ? 1 : 0,
        position,
      });
      totalSets += 1;
      if (set.rir !== null) {
        rirSum += set.rir;
        rirCount += 1;
      }
    });

    lastWorkingWeights.push({ exerciseName: finished.exerciseName, weight: finished.nextWorkingWeight });
    lastSessionSets.push({
      exerciseName: finished.exerciseName,
      sets: finished.loggedSets.map((set, position) => ({ position, weight: set.weight, reps: set.reps, rir: set.rir })),
    });
  });

  const durationMin = Math.max(
    MIN_DURATION_MIN,
    Math.round((new Date(input.finishedAt).getTime() - new Date(input.startedAt).getTime()) / 60000)
  );

  return {
    session: {
      date: input.date,
      template_id: input.templateId,
      total_sets: totalSets,
      avg_rir: rirCount === 0 ? null : rirSum / rirCount,
      duration_min: durationMin,
      auto_reg_delta: input.checkinDelta,
    },
    exerciseResults,
    sets,
    lastWorkingWeights,
    lastSessionSets,
  };
}
