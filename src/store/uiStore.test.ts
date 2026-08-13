import type { ActiveWorkoutDraft } from './uiStore';
import { initialUiState, useUiStore } from './uiStore';

beforeEach(() => {
  useUiStore.setState(initialUiState);
});

test('starts with no sheet open and Profile at its menu', () => {
  const state = useUiStore.getState();
  expect(state.openSheet).toBeNull();
  expect(state.profileSection).toBe('menu');
  expect(state.profileReturnTab).toBe('Profile');
});

test('setOpenSheet opens and closes a sheet by name', () => {
  useUiStore.getState().setOpenSheet('mesocycleSetup');
  expect(useUiStore.getState().openSheet).toBe('mesocycleSetup');

  useUiStore.getState().setOpenSheet(null);
  expect(useUiStore.getState().openSheet).toBeNull();
});

test('openTemplateBuilder opens the sheet with no editing id for a new template', () => {
  useUiStore.getState().openTemplateBuilder(null);
  expect(useUiStore.getState()).toMatchObject({ openSheet: 'templateBuilder', templateBuilderEditingId: null });
});

test('openTemplateBuilder opens the sheet with the given id to edit an existing template', () => {
  useUiStore.getState().openTemplateBuilder(7);
  expect(useUiStore.getState()).toMatchObject({ openSheet: 'templateBuilder', templateBuilderEditingId: 7 });
});

test('starts on the Analytics sub-tab and setProgressSubTab switches it', () => {
  expect(useUiStore.getState().progressSubTab).toBe('analytics');

  useUiStore.getState().setProgressSubTab('volume');
  expect(useUiStore.getState().progressSubTab).toBe('volume');
});

test('goToProfileSection records both the target section and where to return to', () => {
  useUiStore.getState().goToProfileSection('nutrition', 'Nutrition');
  expect(useUiStore.getState()).toMatchObject({ profileSection: 'nutrition', profileReturnTab: 'Nutrition' });

  useUiStore.getState().goToProfileSection('cardio', 'Train');
  expect(useUiStore.getState()).toMatchObject({ profileSection: 'cardio', profileReturnTab: 'Train' });
});

test('exitProfileSection always resets to the menu, regardless of the return tab', () => {
  useUiStore.getState().goToProfileSection('cardio', 'Train');

  useUiStore.getState().exitProfileSection();

  expect(useUiStore.getState()).toMatchObject({ profileSection: 'menu', profileReturnTab: 'Profile' });
});

describe('checkin', () => {
  test('startCheckin resets the draft to neutral defaults, records the template, and opens the sheet', () => {
    useUiStore.getState().setCheckinField('soreness', 5);
    useUiStore.getState().startCheckin(3);

    const state = useUiStore.getState();
    expect(state.openSheet).toBe('checkin');
    expect(state.checkinTemplateId).toBe(3);
    expect(state.checkinDraft).toEqual({ soreness: 2, energy: 3, sleep: 3, motivation: 3 });
    expect(state.checkinResult).toEqual({ delta: 0, text: 'Recovery looks typical. Proceed as planned.' });
  });

  test('setCheckinField updates one field and recomputes the recommendation live', () => {
    useUiStore.getState().setCheckinField('soreness', 4);

    const state = useUiStore.getState();
    expect(state.checkinDraft).toMatchObject({ soreness: 4 });
    expect(state.checkinResult.delta).toBe(-1);
  });
});

describe('activeWorkoutDraft', () => {
  const draft: ActiveWorkoutDraft = {
    templateId: 1,
    startedAt: '2026-08-12T10:00:00.000Z',
    checkinDelta: 0,
    exercises: [
      {
        exerciseName: 'Bench Press',
        region: 'upper',
        workingWeight: 100,
        type: 'compound',
        targetSets: 2,
        isExtra: false,
        sets: [
          { weight: 100, reps: null, rir: null },
          { weight: 100, reps: null, rir: null },
        ],
      },
    ],
    cardio: null,
    lastWorkingWeights: { 'Face Pull': 15 },
  };

  test('updateSet patches only the targeted exercise/set', () => {
    useUiStore.getState().setActiveWorkoutDraft(draft);
    useUiStore.getState().updateSet('Bench Press', 0, { reps: 10, rir: 2 });

    const sets = useUiStore.getState().activeWorkoutDraft?.exercises[0].sets;
    expect(sets).toEqual([
      { weight: 100, reps: 10, rir: 2 },
      { weight: 100, reps: null, rir: null },
    ]);
  });

  test('addSet appends a new row pre-filled with the previous set\'s weight', () => {
    useUiStore.getState().setActiveWorkoutDraft(draft);
    useUiStore.getState().addSet('Bench Press');

    const sets = useUiStore.getState().activeWorkoutDraft?.exercises[0].sets;
    expect(sets).toHaveLength(3);
    expect(sets?.[2]).toEqual({ weight: 100, reps: null, rir: null });
  });

  test('addExtraExercise appends a known preset marked isExtra, pre-filled from cached last working weights', () => {
    useUiStore.getState().setActiveWorkoutDraft(draft);
    useUiStore.getState().addExtraExercise('Face Pull');

    const exercises = useUiStore.getState().activeWorkoutDraft?.exercises;
    expect(exercises).toHaveLength(2);
    expect(exercises?.[1]).toMatchObject({ exerciseName: 'Face Pull', isExtra: true, workingWeight: 15 });
  });

  test('addExtraExercise is a no-op for an exercise already in the draft', () => {
    useUiStore.getState().setActiveWorkoutDraft(draft);
    useUiStore.getState().addExtraExercise('Bench Press');

    expect(useUiStore.getState().activeWorkoutDraft?.exercises).toHaveLength(1);
  });

  test('addExtraExercise is a no-op for an unknown exercise name', () => {
    useUiStore.getState().setActiveWorkoutDraft(draft);
    useUiStore.getState().addExtraExercise('Not A Real Exercise');

    expect(useUiStore.getState().activeWorkoutDraft?.exercises).toHaveLength(1);
  });

  test('setCardioType creates a blank cardio entry, or clears it when passed null', () => {
    useUiStore.getState().setActiveWorkoutDraft(draft);

    useUiStore.getState().setCardioType('Running');
    expect(useUiStore.getState().activeWorkoutDraft?.cardio).toEqual({
      type: 'Running',
      durationMin: null,
      avgHr: null,
      distanceKm: null,
    });

    useUiStore.getState().setCardioType(null);
    expect(useUiStore.getState().activeWorkoutDraft?.cardio).toBeNull();
  });

  test('updateCardioField patches the existing cardio entry and is a no-op when there is none', () => {
    useUiStore.getState().setActiveWorkoutDraft(draft);

    useUiStore.getState().updateCardioField('durationMin', 30);
    expect(useUiStore.getState().activeWorkoutDraft?.cardio).toBeNull();

    useUiStore.getState().setCardioType('Running');
    useUiStore.getState().updateCardioField('durationMin', 30);
    expect(useUiStore.getState().activeWorkoutDraft?.cardio).toMatchObject({ durationMin: 30 });
  });
});

describe('restTimer', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('startRestTimer sets the running state from the given duration and next-exercise label', () => {
    jest.spyOn(Date, 'now').mockReturnValue(1_000_000);
    useUiStore.getState().startRestTimer(180, 'Barbell Row');

    expect(useUiStore.getState().restTimer).toEqual({
      active: true,
      endAt: 1_000_000 + 180_000,
      remaining: 180,
      total: 180,
      paused: false,
      nextExerciseName: 'Barbell Row',
    });
  });

  test('pauseRestTimer freezes remaining time and clears endAt', () => {
    jest.spyOn(Date, 'now').mockReturnValue(0);
    useUiStore.getState().startRestTimer(180, null);

    jest.spyOn(Date, 'now').mockReturnValue(60_000); // 60s elapsed
    useUiStore.getState().pauseRestTimer();

    expect(useUiStore.getState().restTimer).toMatchObject({ paused: true, remaining: 120, endAt: null });
  });

  test('resumeRestTimer recomputes endAt from the frozen remaining time', () => {
    jest.spyOn(Date, 'now').mockReturnValue(0);
    useUiStore.getState().startRestTimer(180, null);
    jest.spyOn(Date, 'now').mockReturnValue(60_000);
    useUiStore.getState().pauseRestTimer();

    jest.spyOn(Date, 'now').mockReturnValue(90_000);
    useUiStore.getState().resumeRestTimer();

    expect(useUiStore.getState().restTimer).toMatchObject({ paused: false, endAt: 90_000 + 120_000, remaining: 120 });
  });

  test('addRestTimerSeconds extends both remaining and total while running', () => {
    jest.spyOn(Date, 'now').mockReturnValue(0);
    useUiStore.getState().startRestTimer(180, null);

    useUiStore.getState().addRestTimerSeconds(30);

    expect(useUiStore.getState().restTimer).toMatchObject({ total: 210, remaining: 210, endAt: 210_000 });
  });

  test('addRestTimerSeconds extends both remaining and total while paused', () => {
    jest.spyOn(Date, 'now').mockReturnValue(0);
    useUiStore.getState().startRestTimer(180, null);
    useUiStore.getState().pauseRestTimer();

    useUiStore.getState().addRestTimerSeconds(30);

    expect(useUiStore.getState().restTimer).toMatchObject({ total: 210, remaining: 210, paused: true });
  });

  test('skipRestTimer resets to idle', () => {
    useUiStore.getState().startRestTimer(180, null);
    useUiStore.getState().skipRestTimer();

    expect(useUiStore.getState().restTimer.active).toBe(false);
  });

  test('tickRestTimer recomputes remaining from Date.now(), and auto-resets once it reaches zero', () => {
    jest.spyOn(Date, 'now').mockReturnValue(0);
    useUiStore.getState().startRestTimer(10, null);

    jest.spyOn(Date, 'now').mockReturnValue(4_000);
    useUiStore.getState().tickRestTimer();
    expect(useUiStore.getState().restTimer.remaining).toBe(6);

    jest.spyOn(Date, 'now').mockReturnValue(11_000);
    useUiStore.getState().tickRestTimer();
    expect(useUiStore.getState().restTimer.active).toBe(false);
  });

  test('tickRestTimer is a no-op while paused', () => {
    jest.spyOn(Date, 'now').mockReturnValue(0);
    useUiStore.getState().startRestTimer(10, null);
    useUiStore.getState().pauseRestTimer();

    jest.spyOn(Date, 'now').mockReturnValue(9_000);
    useUiStore.getState().tickRestTimer();

    expect(useUiStore.getState().restTimer.remaining).toBe(10);
  });
});

test('setWorkoutSummary stores (or clears) the finished-workout result for SummaryScreen', () => {
  useUiStore.getState().setWorkoutSummary({
    exercises: [],
    totalSets: 6,
    avgRir: 2,
    durationMin: 40,
    date: '2026-08-12',
  });
  expect(useUiStore.getState().workoutSummary).toMatchObject({ totalSets: 6, durationMin: 40 });

  useUiStore.getState().setWorkoutSummary(null);
  expect(useUiStore.getState().workoutSummary).toBeNull();
});
