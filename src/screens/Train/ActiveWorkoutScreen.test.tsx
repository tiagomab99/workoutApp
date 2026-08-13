jest.mock('../../repositories/templateRepository');
jest.mock('../../repositories/lastWorkingWeightsRepository');
jest.mock('../../repositories/sessionRepository');
jest.mock('../../repositories/lastSessionSetsRepository');
jest.mock('../../repositories/cardioRepository');
jest.mock('../../repositories/mesocycleRepository');

const mockNavigate = jest.fn();
const route = { params: { templateId: 1, checkinDelta: 0 as -1 | 0 | 1 | undefined } };
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({ navigate: mockNavigate }),
  useRoute: () => route,
}));

import { fireEvent, render, waitFor } from '@testing-library/react-native';
import type { Mesocycle, TemplateExercise } from '../../db/types';
import * as lastWorkingWeightsRepository from '../../repositories/lastWorkingWeightsRepository';
import * as mesocycleRepository from '../../repositories/mesocycleRepository';
import * as sessionRepository from '../../repositories/sessionRepository';
import * as templateRepository from '../../repositories/templateRepository';
import { initialDomainState, useDomainStore } from '../../store/domainStore';
import { initialUiState, useUiStore } from '../../store/uiStore';
import { ActiveWorkoutScreen } from './ActiveWorkoutScreen';

const templateRepo = jest.mocked(templateRepository);
const lastWorkingWeightsRepo = jest.mocked(lastWorkingWeightsRepository);
const sessionRepo = jest.mocked(sessionRepository);
const mesocycleRepo = jest.mocked(mesocycleRepository);

// Mounting this screen (multiple cards, icons, and NumberFields) is slower
// than the default 5s test timeout — see TrainHomeScreen.test.tsx.
const TIMEOUT = 30000;

const mesocycle: Mesocycle = {
  id: 1,
  name: 'Hypertrophy Block',
  goal: 'Grow',
  week: 2,
  total_weeks: 5,
  deload_week: 5,
  rir_schedule: 'hypertrophy',
  created_at: '',
  updated_at: '',
};

const templateExercises: TemplateExercise[] = [
  { id: 1, template_id: 1, exercise_name: 'Barbell Bench Press', target_sets: 2, rest_seconds: 180, position: 0 },
  { id: 2, template_id: 1, exercise_name: 'Triceps Pushdown', target_sets: 1, rest_seconds: 105, position: 1 },
];

beforeEach(() => {
  useDomainStore.setState({ ...initialDomainState, mesocycle });
  useUiStore.setState(initialUiState);
  mockNavigate.mockClear();
  route.params = { templateId: 1, checkinDelta: 0 };
  jest.clearAllMocks();

  templateRepo.getTemplateWithExercises.mockResolvedValue({
    template: { id: 1, name: 'Push Day A', created_at: '' },
    exercises: templateExercises,
  });
  lastWorkingWeightsRepo.getAllLastWorkingWeights.mockResolvedValue({ 'Barbell Bench Press': 100 });
  sessionRepo.createSession.mockResolvedValue({
    id: 99,
    date: '2026-08-12',
    template_id: 1,
    total_sets: 0,
    avg_rir: null,
    duration_min: 1,
    auto_reg_delta: 0,
    created_at: '',
  });
  sessionRepo.listRecentSessions.mockResolvedValue([]);
  // finishActiveWorkout refreshes the Progress slices (Plan.md §11 phase 8)
  // alongside the session write — these need a default even though this
  // screen doesn't render Progress data itself.
  sessionRepo.listExerciseResultsHistory.mockResolvedValue([]);
  sessionRepo.listSessionSetsInDateRange.mockResolvedValue([]);
});

test(
  'builds the draft on mount: exercise cards, seeded set rows, and a visible warm-up ramp',
  async () => {
    const { getByText } = await render(<ActiveWorkoutScreen />);

    await waitFor(() => expect(getByText('Barbell Bench Press')).toBeTruthy());
    expect(getByText('Triceps Pushdown')).toBeTruthy();
    // warmupSets(100) -> 20% of 100 = 20kg (Plan.md §10)
    expect(getByText('20 kg × 10')).toBeTruthy();
  },
  TIMEOUT
);

test(
  'logging a set enables its Save button and starts the rest timer with the next exercise\'s name',
  async () => {
    const { getByText, getAllByPlaceholderText, getByLabelText } = await render(<ActiveWorkoutScreen />);
    await waitFor(() => expect(getByText('Barbell Bench Press')).toBeTruthy());

    await fireEvent.changeText(getAllByPlaceholderText('kg')[0], '105');
    await fireEvent.changeText(getAllByPlaceholderText('reps')[0], '10');
    await fireEvent.press(getByLabelText('Save set 1 for Barbell Bench Press'));

    expect(useUiStore.getState().restTimer).toMatchObject({ active: true, total: 180, nextExerciseName: 'Triceps Pushdown' });
  },
  TIMEOUT
);

test(
  'Add Exercise opens the AddExerciseSheet',
  async () => {
    const { getByText } = await render(<ActiveWorkoutScreen />);
    await waitFor(() => expect(getByText('Barbell Bench Press')).toBeTruthy());

    await fireEvent.press(getByText('Add Exercise'));
    expect(useUiStore.getState().openSheet).toBe('addExercise');
  },
  TIMEOUT
);

test(
  'picking a cardio preset reveals its fields, tracking distance only when the preset does',
  async () => {
    const { getByText, queryByText } = await render(<ActiveWorkoutScreen />);
    await waitFor(() => expect(getByText('Barbell Bench Press')).toBeTruthy());

    await fireEvent.press(getByText('Running'));
    expect(getByText('Distance (km)')).toBeTruthy();

    await fireEvent.press(getByText('✕'));
    expect(queryByText('Distance (km)')).toBeNull();

    await fireEvent.press(getByText('Elliptical'));
    expect(queryByText('Distance (km)')).toBeNull();
  },
  TIMEOUT
);

test(
  'Finish Workout persists the session and navigates to Summary',
  async () => {
    const { getByText } = await render(<ActiveWorkoutScreen />);
    await waitFor(() => expect(getByText('Barbell Bench Press')).toBeTruthy());

    await fireEvent.press(getByText('Finish Workout'));

    await waitFor(() => expect(sessionRepo.createSession).toHaveBeenCalled());
    expect(mesocycleRepo.advanceWeek).toHaveBeenCalledWith(3);
    expect(mockNavigate).toHaveBeenCalledWith('Summary');
    expect(useUiStore.getState().activeWorkoutDraft).toBeNull();
  },
  TIMEOUT
);
