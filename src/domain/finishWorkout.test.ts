import { finishWorkout, type WorkoutDraft } from './finishWorkout';

// week 1, hypertrophy schedule -> targetRIR = 3 (see rir.test.ts).
const mesocycle = { week: 1, deload_week: 5, rir_schedule: 'hypertrophy' as const, total_weeks: 5 };

function draftWith(exercise: Partial<WorkoutDraft['exercises'][number]>): WorkoutDraft {
  return {
    exercises: [
      {
        exerciseName: 'Bench Press',
        region: 'upper',
        workingWeight: 100,
        sets: [],
        ...exercise,
      },
    ],
  };
}

test('no logged sets: "No sets logged", no best 1RM, working weight carries forward unchanged', () => {
  const draft = draftWith({ sets: [{ weight: null, reps: null, rir: null }] });
  const result = finishWorkout(draft, mesocycle);

  expect(result.exercises[0]).toMatchObject({
    loggedSets: [],
    best1RM: null,
    recommendation: 'No sets logged',
    nextWorkingWeight: 100,
  });
});

test('every logged set at reps>=12 and rir<=targetRIR recommends +2.5kg for an upper-body exercise', () => {
  const draft = draftWith({
    region: 'upper',
    sets: [
      { weight: 100, reps: 12, rir: 3 },
      { weight: 100, reps: 13, rir: 2 },
    ],
  });
  const result = finishWorkout(draft, mesocycle);

  expect(result.exercises[0].recommendation).toBe('+2.5 kg');
  expect(result.exercises[0].best1RM).toBeCloseTo(143.333, 3);
});

test('the same threshold recommends +5kg for a lower-body exercise', () => {
  const draft = draftWith({ region: 'lower', sets: [{ weight: 100, reps: 12, rir: 3 }] });
  const result = finishWorkout(draft, mesocycle);

  expect(result.exercises[0].recommendation).toBe('+5 kg');
});

test('a set below 12 reps recommends the same weight', () => {
  const draft = draftWith({ sets: [{ weight: 100, reps: 10, rir: 2 }] });
  const result = finishWorkout(draft, mesocycle);

  expect(result.exercises[0].recommendation).toBe('same weight');
});

test('a set above target RIR recommends the same weight', () => {
  const draft = draftWith({ sets: [{ weight: 100, reps: 12, rir: 4 }] }); // targetRIR is 3
  const result = finishWorkout(draft, mesocycle);

  expect(result.exercises[0].recommendation).toBe('same weight');
});

test('a null RIR bypasses the RIR check (treated as meeting it)', () => {
  const draft = draftWith({ sets: [{ weight: 100, reps: 12, rir: null }] });
  const result = finishWorkout(draft, mesocycle);

  expect(result.exercises[0].recommendation).toBe('+2.5 kg');
});

test('only sets with both weight and reps present count as logged', () => {
  const draft = draftWith({
    sets: [
      { weight: 100, reps: 12, rir: 2 },
      { weight: null, reps: null, rir: null },
      { weight: 100, reps: null, rir: 1 },
    ],
  });
  const result = finishWorkout(draft, mesocycle);

  expect(result.exercises[0].loggedSets).toHaveLength(1);
});

test('nextWorkingWeight falls back to the first logged set\'s weight when no working weight was set', () => {
  const draft = draftWith({ workingWeight: null, sets: [{ weight: 80, reps: 12, rir: 1 }] });
  const result = finishWorkout(draft, mesocycle);

  expect(result.exercises[0].nextWorkingWeight).toBe(80);
});

test('nextWorkingWeight is 0 when there is no working weight and nothing was logged', () => {
  const draft = draftWith({ workingWeight: null, sets: [] });
  const result = finishWorkout(draft, mesocycle);

  expect(result.exercises[0].nextWorkingWeight).toBe(0);
});

test('advances the mesocycle to the next week', () => {
  const result = finishWorkout(draftWith({}), { ...mesocycle, week: 3 });
  expect(result.nextMesocycleWeek).toBe(4);
});

test('wraps back to week 1 after finishing the final week', () => {
  const result = finishWorkout(draftWith({}), { ...mesocycle, week: 5, total_weeks: 5 });
  expect(result.nextMesocycleWeek).toBe(1);
});
