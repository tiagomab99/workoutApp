import { applyAutoRegDelta, buildActiveDraftExercise, type ActiveDraftExercise } from './activeWorkoutDraft';

describe('buildActiveDraftExercise', () => {
  test('seeds targetSets rows, each pre-filled with the last working weight and blank reps/rir', () => {
    const exercise = buildActiveDraftExercise({
      exerciseName: 'Barbell Back Squat',
      muscle: 'Quads',
      type: 'compound',
      targetSets: 3,
      lastWorkingWeight: 100,
    });

    expect(exercise.region).toBe('lower');
    expect(exercise.workingWeight).toBe(100);
    expect(exercise.isExtra).toBe(false);
    expect(exercise.sets).toEqual([
      { weight: 100, reps: null, rir: null },
      { weight: 100, reps: null, rir: null },
      { weight: 100, reps: null, rir: null },
    ]);
  });

  test('with no prior working weight, seeds rows with a null weight', () => {
    const exercise = buildActiveDraftExercise({
      exerciseName: 'Barbell Bench Press',
      muscle: 'Chest',
      type: 'compound',
      targetSets: 2,
      lastWorkingWeight: null,
    });

    expect(exercise.workingWeight).toBeNull();
    expect(exercise.sets).toEqual([
      { weight: null, reps: null, rir: null },
      { weight: null, reps: null, rir: null },
    ]);
  });

  test('seeds at least one row even when targetSets is 0', () => {
    const exercise = buildActiveDraftExercise({
      exerciseName: 'Cable Fly',
      muscle: 'Chest',
      type: 'isolation',
      targetSets: 0,
      lastWorkingWeight: 20,
    });

    expect(exercise.sets).toHaveLength(1);
  });

  test('marks exercises added via AddExerciseSheet as extra', () => {
    const exercise = buildActiveDraftExercise({
      exerciseName: 'Face Pull',
      muscle: 'Rear Delts',
      type: 'isolation',
      targetSets: 3,
      lastWorkingWeight: null,
      isExtra: true,
    });

    expect(exercise.isExtra).toBe(true);
  });
});

describe('applyAutoRegDelta', () => {
  function draftWith(sets: ActiveDraftExercise['sets']): ActiveDraftExercise[] {
    return [
      { exerciseName: 'Bench Press', region: 'upper', workingWeight: 100, type: 'compound', targetSets: sets.length, isExtra: false, sets },
      { exerciseName: 'Barbell Row', region: 'upper', workingWeight: 80, type: 'compound', targetSets: 3, isExtra: false, sets: [{ weight: 80, reps: null, rir: null }] },
    ];
  }

  test('delta 0 returns the same array unchanged', () => {
    const exercises = draftWith([{ weight: 100, reps: null, rir: null }]);
    expect(applyAutoRegDelta(exercises, 0)).toBe(exercises);
  });

  test('delta -1 removes the last set of the first exercise only', () => {
    const exercises = draftWith([
      { weight: 100, reps: null, rir: null },
      { weight: 100, reps: null, rir: null },
    ]);
    const result = applyAutoRegDelta(exercises, -1);

    expect(result[0].sets).toEqual([{ weight: 100, reps: null, rir: null }]);
    expect(result[1]).toEqual(exercises[1]);
  });

  test('delta +1 duplicates the last set of the first exercise, unlogged', () => {
    const exercises = draftWith([{ weight: 100, reps: 8, rir: 2 }]);
    const result = applyAutoRegDelta(exercises, 1);

    expect(result[0].sets).toEqual([
      { weight: 100, reps: 8, rir: 2 },
      { weight: 100, reps: null, rir: null },
    ]);
  });

  test('delta -1 on an exercise with no sets is a no-op', () => {
    const exercises = draftWith([]);
    expect(applyAutoRegDelta(exercises, -1)).toBe(exercises);
  });

  test('an empty exercise list is a no-op', () => {
    expect(applyAutoRegDelta([], 1)).toEqual([]);
  });
});
