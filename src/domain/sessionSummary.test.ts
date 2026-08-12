import type { ActiveDraftExercise } from './activeWorkoutDraft';
import type { FinishWorkoutResult } from './finishWorkout';
import { buildSessionWritePayload, type FinishedSessionInput } from './sessionSummary';

const draftExercises: ActiveDraftExercise[] = [
  {
    exerciseName: 'Bench Press',
    region: 'upper',
    workingWeight: 100,
    type: 'compound',
    targetSets: 2,
    isExtra: false,
    sets: [],
  },
  {
    exerciseName: 'Face Pull',
    region: 'upper',
    workingWeight: null,
    type: 'isolation',
    targetSets: 3,
    isExtra: true,
    sets: [],
  },
];

const result: FinishWorkoutResult = {
  exercises: [
    {
      exerciseName: 'Bench Press',
      loggedSets: [
        { weight: 100, reps: 12, rir: 2 },
        { weight: 100, reps: 12, rir: null },
      ],
      best1RM: 140,
      recommendation: '+2.5 kg',
      nextWorkingWeight: 100,
    },
    {
      exerciseName: 'Face Pull',
      loggedSets: [],
      best1RM: null,
      recommendation: 'No sets logged',
      nextWorkingWeight: 0,
    },
  ],
  nextMesocycleWeek: 2,
};

const baseInput: FinishedSessionInput = {
  templateId: 1,
  date: '2026-08-12',
  startedAt: '2026-08-12T10:00:00.000Z',
  finishedAt: '2026-08-12T10:45:00.000Z',
  checkinDelta: -1,
  exercises: draftExercises,
};

test('session row carries date/template/duration/checkin delta and totals across all exercises', () => {
  const payload = buildSessionWritePayload(baseInput, result);

  expect(payload.session).toEqual({
    date: '2026-08-12',
    template_id: 1,
    total_sets: 2,
    avg_rir: 2, // only the first set had a non-null rir
    duration_min: 45,
    auto_reg_delta: -1,
  });
});

test('duration is clamped to a 1-minute minimum', () => {
  const payload = buildSessionWritePayload(
    { ...baseInput, startedAt: '2026-08-12T10:00:00.000Z', finishedAt: '2026-08-12T10:00:10.000Z' },
    result
  );
  expect(payload.session.duration_min).toBe(1);
});

test('avg_rir is null when nothing logged an rir', () => {
  const noRirResult: FinishWorkoutResult = {
    exercises: [
      { ...result.exercises[0], loggedSets: [{ weight: 100, reps: 12, rir: null }] },
      result.exercises[1],
    ],
    nextMesocycleWeek: 2,
  };
  const payload = buildSessionWritePayload(baseInput, noRirResult);
  expect(payload.session.avg_rir).toBeNull();
});

test('exerciseResults mirror finishWorkout output with position', () => {
  const payload = buildSessionWritePayload(baseInput, result);
  expect(payload.exerciseResults).toEqual([
    { exercise_name: 'Bench Press', est_1rm: 140, action_text: '+2.5 kg', sets_count: 2, position: 0 },
    { exercise_name: 'Face Pull', est_1rm: null, action_text: 'No sets logged', sets_count: 0, position: 1 },
  ]);
});

test('sets carry is_extra from the matching draft exercise and are positioned within their own exercise', () => {
  const payload = buildSessionWritePayload(baseInput, result);
  expect(payload.sets).toEqual([
    { exercise_name: 'Bench Press', weight: 100, reps: 12, rir: 2, is_extra: 0, position: 0 },
    { exercise_name: 'Bench Press', weight: 100, reps: 12, rir: null, is_extra: 0, position: 1 },
  ]);
});

test('every exercise gets a last-working-weight and last-session-sets update, even with nothing logged', () => {
  const payload = buildSessionWritePayload(baseInput, result);

  expect(payload.lastWorkingWeights).toEqual([
    { exerciseName: 'Bench Press', weight: 100 },
    { exerciseName: 'Face Pull', weight: 0 },
  ]);
  expect(payload.lastSessionSets).toEqual([
    {
      exerciseName: 'Bench Press',
      sets: [
        { position: 0, weight: 100, reps: 12, rir: 2 },
        { position: 1, weight: 100, reps: 12, rir: null },
      ],
    },
    { exerciseName: 'Face Pull', sets: [] },
  ]);
});
