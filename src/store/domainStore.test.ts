import type { Mesocycle, MesocycleDayProgram, TemplateExercise, WorkoutTemplate } from '../db/types';

jest.mock('../repositories/mesocycleRepository');
jest.mock('../repositories/templateRepository');
jest.mock('../repositories/sessionRepository');
jest.mock('../repositories/bodyweightRepository');
jest.mock('../repositories/lastWorkingWeightsRepository');
jest.mock('../repositories/lastSessionSetsRepository');
jest.mock('../repositories/cardioRepository');
jest.mock('../repositories/nutritionRepository');

import * as bodyweightRepository from '../repositories/bodyweightRepository';
import * as cardioRepository from '../repositories/cardioRepository';
import * as lastSessionSetsRepository from '../repositories/lastSessionSetsRepository';
import * as lastWorkingWeightsRepository from '../repositories/lastWorkingWeightsRepository';
import * as mesocycleRepository from '../repositories/mesocycleRepository';
import * as nutritionRepository from '../repositories/nutritionRepository';
import * as sessionRepository from '../repositories/sessionRepository';
import * as templateRepository from '../repositories/templateRepository';
import { initialUiState, useUiStore } from './uiStore';
import { initialDomainState, useDomainStore } from './domainStore';

const mesocycleRepo = jest.mocked(mesocycleRepository);
const templateRepo = jest.mocked(templateRepository);
const sessionRepo = jest.mocked(sessionRepository);
const bodyweightRepo = jest.mocked(bodyweightRepository);
const lastWorkingWeightsRepo = jest.mocked(lastWorkingWeightsRepository);
const lastSessionSetsRepo = jest.mocked(lastSessionSetsRepository);
const cardioRepo = jest.mocked(cardioRepository);
const nutritionRepo = jest.mocked(nutritionRepository);

const mesocycle: Mesocycle = {
  id: 1,
  name: 'Hypertrophy Block',
  goal: 'Grow',
  week: 2,
  total_weeks: 5,
  deload_week: 5,
  rir_schedule: 'hypertrophy',
  created_at: '2026-08-01T00:00:00.000Z',
  updated_at: '2026-08-01T00:00:00.000Z',
};

beforeEach(() => {
  useDomainStore.setState(initialDomainState);
  useUiStore.setState(initialUiState);
  jest.clearAllMocks();
  lastWorkingWeightsRepo.getAllLastWorkingWeights.mockResolvedValue({});
});

beforeEach(() => {
  sessionRepo.listRecentSessions.mockResolvedValue([]);
  bodyweightRepo.listBodyweightEntries.mockResolvedValue([]);
  // Progress slice reads (Plan.md §11 phase 8) — every loadInitialData/
  // finishActiveWorkout call fetches these too, so they need a default even
  // in tests that don't care about Progress data.
  sessionRepo.listExerciseResultsHistory.mockResolvedValue([]);
  sessionRepo.listSessionSetsInDateRange.mockResolvedValue([]);
  nutritionRepo.getNutritionGoals.mockResolvedValue(null);
  nutritionRepo.listNutritionEntries.mockResolvedValue([]);
  cardioRepo.listCardioSessions.mockResolvedValue([]);
});

test('loadInitialData loads the mesocycle, its current-week day programs, templates, sessions, and bodyweight', async () => {
  const dayPrograms: MesocycleDayProgram[] = [{ id: 1, week: 2, day_index: 0, template_id: 5 }];
  mesocycleRepo.getMesocycle.mockResolvedValue(mesocycle);
  mesocycleRepo.getDayPrograms.mockResolvedValue(dayPrograms);
  templateRepo.listTemplates.mockResolvedValue([]);
  sessionRepo.listRecentSessions.mockResolvedValue([
    { id: 1, date: '2026-08-12', template_id: null, total_sets: 10, avg_rir: 2, duration_min: 45, auto_reg_delta: 0, created_at: '' },
  ]);
  bodyweightRepo.listBodyweightEntries.mockResolvedValue([{ id: 1, weight: 80, date: '2026-08-12', created_at: '' }]);

  await useDomainStore.getState().loadInitialData();

  expect(mesocycleRepo.getDayPrograms).toHaveBeenCalledWith(2);
  expect(sessionRepo.listRecentSessions).toHaveBeenCalledWith(12);
  expect(bodyweightRepo.listBodyweightEntries).toHaveBeenCalledWith(30);
  const state = useDomainStore.getState();
  expect(state.mesocycle).toEqual(mesocycle);
  expect(state.dayPrograms).toEqual(dayPrograms);
  expect(state.recentSessions).toHaveLength(1);
  expect(state.bodyweightEntries).toHaveLength(1);
  expect(state.isLoaded).toBe(true);
});

test('loadInitialData also loads Progress\'s history, exercise-result history, and this week\'s per-muscle volume', async () => {
  mesocycleRepo.getMesocycle.mockResolvedValue(null);
  templateRepo.listTemplates.mockResolvedValue([]);
  sessionRepo.listExerciseResultsHistory.mockResolvedValue([
    { exercise_name: 'Barbell Bench Press', est_1rm: 80, date: '2026-08-01' },
  ]);
  sessionRepo.listSessionSetsInDateRange.mockResolvedValue([
    { id: 1, session_id: 1, exercise_name: 'Barbell Bench Press', weight: 80, reps: 8, rir: 2, is_extra: 0, position: 0, date: '2026-08-12' },
  ]);

  await useDomainStore.getState().loadInitialData();

  expect(sessionRepo.listRecentSessions).toHaveBeenCalledWith(30);
  const state = useDomainStore.getState();
  expect(state.exerciseResultsHistory).toEqual([{ exercise_name: 'Barbell Bench Press', est_1rm: 80, date: '2026-08-01' }]);
  expect(state.weeklyVolumeByMuscle).toEqual({ Chest: 1 });
});

test('loadInitialData skips loading day programs when there is no mesocycle yet', async () => {
  mesocycleRepo.getMesocycle.mockResolvedValue(null);
  templateRepo.listTemplates.mockResolvedValue([]);

  await useDomainStore.getState().loadInitialData();

  expect(mesocycleRepo.getDayPrograms).not.toHaveBeenCalled();
  expect(useDomainStore.getState().dayPrograms).toEqual([]);
});

test('createMesocycle stores the new mesocycle and clears day programs locally', async () => {
  useDomainStore.setState({ dayPrograms: [{ id: 1, week: 1, day_index: 0, template_id: 1 }] });
  mesocycleRepo.createMesocycle.mockResolvedValue(mesocycle);

  await useDomainStore.getState().createMesocycle({
    name: 'Hypertrophy Block',
    goal: 'Grow',
    total_weeks: 5,
    deload_week: 5,
    rir_schedule: 'hypertrophy',
  });

  const state = useDomainStore.getState();
  expect(state.mesocycle).toEqual(mesocycle);
  expect(state.dayPrograms).toEqual([]);
});

test('updateMesocycle merges the patch into the existing mesocycle', async () => {
  useDomainStore.setState({ mesocycle });

  await useDomainStore.getState().updateMesocycle({
    name: 'Strength Block',
    goal: 'Get strong',
    total_weeks: 6,
    deload_week: 6,
    rir_schedule: 'strength',
  });

  expect(mesocycleRepo.updateMesocycle).toHaveBeenCalled();
  expect(useDomainStore.getState().mesocycle).toMatchObject({ name: 'Strength Block', rir_schedule: 'strength' });
});

test('setDayProgram writes through and reloads that week\'s schedule', async () => {
  const reloaded: MesocycleDayProgram[] = [{ id: 2, week: 2, day_index: 1, template_id: 9 }];
  mesocycleRepo.getDayPrograms.mockResolvedValue(reloaded);

  await useDomainStore.getState().setDayProgram(2, 1, 9);

  expect(mesocycleRepo.setDayProgram).toHaveBeenCalledWith(2, 1, 9);
  expect(useDomainStore.getState().dayPrograms).toEqual(reloaded);
});

test('loadTemplateExercises returns the template\'s exercises without touching the templates slice', async () => {
  templateRepo.getTemplateWithExercises.mockResolvedValue({
    template: { id: 1, name: 'Push Day A', created_at: '2026-08-01T00:00:00.000Z' },
    exercises: [{ id: 10, template_id: 1, exercise_name: 'Bench Press', target_sets: 3, rest_seconds: 180, position: 0 }],
  });

  const result = await useDomainStore.getState().loadTemplateExercises(1);

  expect(result).toEqual([{ id: 10, template_id: 1, exercise_name: 'Bench Press', target_sets: 3, rest_seconds: 180, position: 0 }]);
  expect(useDomainStore.getState().templates).toEqual([]);
});

test('loadTemplateExercises returns an empty list when the template no longer exists', async () => {
  templateRepo.getTemplateWithExercises.mockResolvedValue(null);

  expect(await useDomainStore.getState().loadTemplateExercises(99)).toEqual([]);
});

test('createTemplate prepends the new template to the list', async () => {
  const existing: WorkoutTemplate = { id: 1, name: 'Push Day A', created_at: '2026-08-01T00:00:00.000Z' };
  const created: WorkoutTemplate = { id: 2, name: 'Pull Day A', created_at: '2026-08-02T00:00:00.000Z' };
  useDomainStore.setState({ templates: [existing] });
  templateRepo.createTemplate.mockResolvedValue(created);

  const result = await useDomainStore.getState().createTemplate('Pull Day A', []);

  expect(result).toEqual(created);
  expect(useDomainStore.getState().templates).toEqual([created, existing]);
});

test('updateTemplate re-fetches the full template list', async () => {
  const refreshed: WorkoutTemplate[] = [{ id: 1, name: 'Push Day A (v2)', created_at: '2026-08-01T00:00:00.000Z' }];
  templateRepo.listTemplates.mockResolvedValue(refreshed);

  await useDomainStore.getState().updateTemplate(1, 'Push Day A (v2)', []);

  expect(templateRepo.updateTemplate).toHaveBeenCalledWith(1, 'Push Day A (v2)', []);
  expect(useDomainStore.getState().templates).toEqual(refreshed);
});

test('deleteTemplate removes the template from local state', async () => {
  const keep: WorkoutTemplate = { id: 1, name: 'Push Day A', created_at: '2026-08-01T00:00:00.000Z' };
  const remove: WorkoutTemplate = { id: 2, name: 'Pull Day A', created_at: '2026-08-02T00:00:00.000Z' };
  useDomainStore.setState({ templates: [keep, remove] });

  await useDomainStore.getState().deleteTemplate(2);

  expect(templateRepo.deleteTemplate).toHaveBeenCalledWith(2);
  expect(useDomainStore.getState().templates).toEqual([keep]);
});

describe('startActiveWorkout', () => {
  const templateExercises: TemplateExercise[] = [
    { id: 1, template_id: 1, exercise_name: 'Barbell Bench Press', target_sets: 2, rest_seconds: 180, position: 0 },
    { id: 2, template_id: 1, exercise_name: 'Triceps Pushdown', target_sets: 3, rest_seconds: 105, position: 1 },
  ];

  beforeEach(() => {
    templateRepo.getTemplateWithExercises.mockResolvedValue({
      template: { id: 1, name: 'Push Day A', created_at: '2026-08-01T00:00:00.000Z' },
      exercises: templateExercises,
    });
  });

  test('seeds a draft exercise per template exercise, using EXERCISE_PRESETS for muscle/type and last working weights to pre-fill', async () => {
    lastWorkingWeightsRepo.getAllLastWorkingWeights.mockResolvedValue({ 'Barbell Bench Press': 100 });

    await useDomainStore.getState().startActiveWorkout(1, 0);

    const draft = useUiStore.getState().activeWorkoutDraft;
    expect(draft).toMatchObject({ templateId: 1, checkinDelta: 0, lastWorkingWeights: { 'Barbell Bench Press': 100 } });
    expect(draft?.exercises).toEqual([
      {
        exerciseName: 'Barbell Bench Press',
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
      {
        exerciseName: 'Triceps Pushdown',
        region: 'upper',
        workingWeight: null,
        type: 'isolation',
        targetSets: 3,
        isExtra: false,
        sets: [
          { weight: null, reps: null, rir: null },
          { weight: null, reps: null, rir: null },
          { weight: null, reps: null, rir: null },
        ],
      },
    ]);
  });

  test('applies the checkin auto-regulation delta to the built draft', async () => {
    await useDomainStore.getState().startActiveWorkout(1, -1);

    const exercises = useUiStore.getState().activeWorkoutDraft?.exercises;
    expect(exercises?.[0].sets).toHaveLength(1); // one of the 2 seeded sets removed
    expect(exercises?.[1].sets).toHaveLength(3); // untouched
  });
});

describe('finishActiveWorkout', () => {
  const draftExercise = {
    exerciseName: 'Barbell Bench Press',
    region: 'upper' as const,
    workingWeight: 100,
    type: 'compound' as const,
    targetSets: 1,
    isExtra: false,
    sets: [{ weight: 100, reps: 12, rir: 2 }],
  };

  beforeEach(() => {
    useDomainStore.setState({ mesocycle });
    // Fixes "now" 10 minutes after the draft's startedAt (2026-08-12T10:00Z)
    // so duration_min/date assertions below aren't tied to the real clock.
    jest.useFakeTimers({ advanceTimers: false }).setSystemTime(new Date('2026-08-12T10:10:00.000Z'));
    sessionRepo.createSession.mockResolvedValue({
      id: 42,
      date: '2026-08-12',
      template_id: 1,
      total_sets: 1,
      avg_rir: 2,
      duration_min: 10,
      auto_reg_delta: 0,
      created_at: '2026-08-12T00:00:00.000Z',
    });
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  test('is a no-op when there is no in-progress draft', async () => {
    await useDomainStore.getState().finishActiveWorkout();
    expect(sessionRepo.createSession).not.toHaveBeenCalled();
  });

  test('is a no-op when there is no mesocycle', async () => {
    useDomainStore.setState({ mesocycle: null });
    useUiStore.getState().setActiveWorkoutDraft({
      templateId: 1,
      startedAt: '2026-08-12T10:00:00.000Z',
      checkinDelta: 0,
      exercises: [draftExercise],
      cardio: null,
      lastWorkingWeights: {},
    });

    await useDomainStore.getState().finishActiveWorkout();
    expect(sessionRepo.createSession).not.toHaveBeenCalled();
  });

  test('persists the session, carries every exercise\'s working weight/history forward, advances the week, and stores the summary', async () => {
    useUiStore.getState().setActiveWorkoutDraft({
      templateId: 1,
      startedAt: '2026-08-12T10:00:00.000Z',
      checkinDelta: 0,
      exercises: [draftExercise],
      cardio: null,
      lastWorkingWeights: {},
    });

    await useDomainStore.getState().finishActiveWorkout();

    expect(sessionRepo.createSession).toHaveBeenCalledWith(
      expect.objectContaining({ template_id: 1, total_sets: 1, avg_rir: 2 }),
      [expect.objectContaining({ exercise_name: 'Barbell Bench Press', action_text: '+2.5 kg' })],
      [expect.objectContaining({ exercise_name: 'Barbell Bench Press', weight: 100, reps: 12, rir: 2, is_extra: 0 })]
    );
    expect(lastWorkingWeightsRepo.setLastWorkingWeight).toHaveBeenCalledWith('Barbell Bench Press', 100);
    expect(lastSessionSetsRepo.replaceLastSessionSets).toHaveBeenCalledWith('Barbell Bench Press', [
      { position: 0, weight: 100, reps: 12, rir: 2 },
    ]);
    expect(cardioRepo.addCardioSession).not.toHaveBeenCalled();
    expect(mesocycleRepo.advanceWeek).toHaveBeenCalledWith(3); // week 2 -> 3

    expect(useDomainStore.getState().mesocycle?.week).toBe(3);
    expect(useDomainStore.getState().recentSessions[0]).toMatchObject({ id: 42 });
    expect(useUiStore.getState().activeWorkoutDraft).toBeNull();
    expect(useUiStore.getState().restTimer.active).toBe(false);
    expect(useUiStore.getState().workoutSummary).toMatchObject({ totalSets: 1, avgRir: 2, durationMin: 10 });
  });

  test('refreshes the Progress slices (history/exercise-results/weekly volume) alongside the session write', async () => {
    sessionRepo.listRecentSessions.mockResolvedValue([]); // reset the default so both calls (12 and 30) agree
    sessionRepo.listExerciseResultsHistory.mockResolvedValue([
      { exercise_name: 'Barbell Bench Press', est_1rm: 130, date: '2026-08-12' },
    ]);
    useUiStore.getState().setActiveWorkoutDraft({
      templateId: 1,
      startedAt: '2026-08-12T10:00:00.000Z',
      checkinDelta: 0,
      exercises: [draftExercise],
      cardio: null,
      lastWorkingWeights: {},
    });

    await useDomainStore.getState().finishActiveWorkout();

    expect(useDomainStore.getState().exerciseResultsHistory).toEqual([
      { exercise_name: 'Barbell Bench Press', est_1rm: 130, date: '2026-08-12' },
    ]);
  });

  test('writes the embedded cardio entry (with the new session id) only when a duration was logged', async () => {
    useUiStore.getState().setActiveWorkoutDraft({
      templateId: 1,
      startedAt: '2026-08-12T10:00:00.000Z',
      checkinDelta: 0,
      exercises: [draftExercise],
      cardio: { type: 'Running', durationMin: 20, avgHr: 140, distanceKm: 3 },
      lastWorkingWeights: {},
    });

    await useDomainStore.getState().finishActiveWorkout();

    expect(cardioRepo.addCardioSession).toHaveBeenCalledWith({
      session_id: 42,
      date: '2026-08-12',
      type: 'Running',
      duration_min: 20,
      avg_hr: 140,
      distance_km: 3,
    });
  });
});

describe('nutrition actions', () => {
  beforeEach(() => {
    jest.useFakeTimers({ advanceTimers: false }).setSystemTime(new Date('2026-08-12T10:00:00.000Z'));
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  test('loadInitialData loads today\'s goals and entries', async () => {
    mesocycleRepo.getMesocycle.mockResolvedValue(null);
    templateRepo.listTemplates.mockResolvedValue([]);
    nutritionRepo.getNutritionGoals.mockResolvedValue({ id: 1, calories: 2200, protein: 180, carbs: 220 });
    nutritionRepo.listNutritionEntries.mockResolvedValue([
      { id: 1, date: '2026-08-12', meal: 'Lunch', calories: 600, protein: 40, carbs: 60, fat: 20, created_at: '' },
    ]);

    await useDomainStore.getState().loadInitialData();

    expect(nutritionRepo.listNutritionEntries).toHaveBeenCalledWith('2026-08-12');
    const state = useDomainStore.getState();
    expect(state.nutritionGoals).toEqual({ id: 1, calories: 2200, protein: 180, carbs: 220 });
    expect(state.todayNutritionEntries).toHaveLength(1);
  });

  test('logNutritionEntry appends the created entry', async () => {
    nutritionRepo.addNutritionEntry.mockResolvedValue({
      id: 1,
      date: '2026-08-12',
      meal: 'Breakfast',
      calories: 400,
      protein: 30,
      carbs: 40,
      fat: 10,
      created_at: '',
    });

    await useDomainStore.getState().logNutritionEntry({ date: '2026-08-12', meal: 'Breakfast', calories: 400, protein: 30, carbs: 40, fat: 10 });

    expect(useDomainStore.getState().todayNutritionEntries).toEqual([
      { id: 1, date: '2026-08-12', meal: 'Breakfast', calories: 400, protein: 30, carbs: 40, fat: 10, created_at: '' },
    ]);
  });

  test('deleteNutritionEntry removes the entry from local state', async () => {
    useDomainStore.setState({
      todayNutritionEntries: [{ id: 1, date: '2026-08-12', meal: 'Breakfast', calories: 400, protein: 30, carbs: 40, fat: 10, created_at: '' }],
    });

    await useDomainStore.getState().deleteNutritionEntry(1);

    expect(nutritionRepo.deleteNutritionEntry).toHaveBeenCalledWith(1);
    expect(useDomainStore.getState().todayNutritionEntries).toEqual([]);
  });

  test('saveNutritionGoals writes through and stores the singleton row locally', async () => {
    await useDomainStore.getState().saveNutritionGoals({ calories: 2400, protein: 190, carbs: 240 });

    expect(nutritionRepo.setNutritionGoals).toHaveBeenCalledWith({ calories: 2400, protein: 190, carbs: 240 });
    expect(useDomainStore.getState().nutritionGoals).toEqual({ id: 1, calories: 2400, protein: 190, carbs: 240 });
  });
});

describe('bodyweight actions', () => {
  test('logBodyweight prepends the created entry, capped at the recent-bodyweight limit', async () => {
    bodyweightRepo.addBodyweightEntry.mockResolvedValue({ id: 31, weight: 81.5, date: '2026-08-12', created_at: '' });
    useDomainStore.setState({
      bodyweightEntries: Array.from({ length: 30 }, (_, i) => ({ id: i, weight: 80, date: '2026-07-01', created_at: '' })),
    });

    await useDomainStore.getState().logBodyweight(81.5, '2026-08-12');

    expect(bodyweightRepo.addBodyweightEntry).toHaveBeenCalledWith(81.5, '2026-08-12');
    const entries = useDomainStore.getState().bodyweightEntries;
    expect(entries).toHaveLength(30); // capped, not 31
    expect(entries[0]).toEqual({ id: 31, weight: 81.5, date: '2026-08-12', created_at: '' });
  });

  test('deleteBodyweightEntry removes the entry from local state', async () => {
    useDomainStore.setState({ bodyweightEntries: [{ id: 1, weight: 80, date: '2026-08-01', created_at: '' }] });

    await useDomainStore.getState().deleteBodyweightEntry(1);

    expect(bodyweightRepo.deleteBodyweightEntry).toHaveBeenCalledWith(1);
    expect(useDomainStore.getState().bodyweightEntries).toEqual([]);
  });
});

describe('cardio actions', () => {
  test('logCardioSession prepends the created standalone session', async () => {
    cardioRepo.addCardioSession.mockResolvedValue({
      id: 5,
      session_id: null,
      date: '2026-08-12',
      type: 'Running',
      duration_min: 30,
      avg_hr: 150,
      distance_km: 5,
      created_at: '',
    });

    await useDomainStore.getState().logCardioSession({
      session_id: null,
      date: '2026-08-12',
      type: 'Running',
      duration_min: 30,
      avg_hr: 150,
      distance_km: 5,
    });

    expect(useDomainStore.getState().cardioSessions[0]).toMatchObject({ id: 5, type: 'Running' });
  });

  test('deleteCardioSession removes the session from local state', async () => {
    useDomainStore.setState({
      cardioSessions: [{ id: 5, session_id: null, date: '2026-08-12', type: 'Running', duration_min: 30, avg_hr: null, distance_km: null, created_at: '' }],
    });

    await useDomainStore.getState().deleteCardioSession(5);

    expect(cardioRepo.deleteCardioSession).toHaveBeenCalledWith(5);
    expect(useDomainStore.getState().cardioSessions).toEqual([]);
  });
});
