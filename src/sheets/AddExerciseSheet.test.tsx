import { fireEvent, render } from '@testing-library/react-native';
import { EXERCISE_PRESETS } from '../domain/constants';
import { initialUiState, useUiStore, type ActiveWorkoutDraft } from '../store/uiStore';
import { AddExerciseSheet } from './AddExerciseSheet';

// Mounting an Animated Modal with the full preset list takes noticeably
// longer than the default 5s test timeout — see BottomSheet.test.tsx.
const TIMEOUT = 40000;

const baseDraft: ActiveWorkoutDraft = {
  templateId: 1,
  startedAt: '2026-08-12T10:00:00.000Z',
  checkinDelta: 0,
  exercises: [
    {
      exerciseName: 'Barbell Bench Press',
      region: 'upper',
      workingWeight: 100,
      type: 'compound',
      targetSets: 3,
      isExtra: false,
      sets: [],
    },
  ],
  cardio: null,
  lastWorkingWeights: {},
};

beforeEach(() => {
  useUiStore.setState(initialUiState);
});

test(
  'lists exercise presets, excluding ones already in the active-workout draft',
  async () => {
    useUiStore.getState().setActiveWorkoutDraft(baseDraft);
    const { queryByText, getByText } = await render(<AddExerciseSheet visible />);

    expect(queryByText('Barbell Bench Press')).toBeNull();
    expect(getByText('Dumbbell Curl')).toBeTruthy();
  },
  TIMEOUT
);

test(
  'tapping a preset adds it as an extra exercise to the draft and closes the sheet',
  async () => {
    useUiStore.getState().setActiveWorkoutDraft(baseDraft);
    const { getByText } = await render(<AddExerciseSheet visible />);

    await fireEvent.press(getByText('Dumbbell Curl'));

    const exercises = useUiStore.getState().activeWorkoutDraft?.exercises;
    expect(exercises).toHaveLength(2);
    expect(exercises?.[1]).toMatchObject({ exerciseName: 'Dumbbell Curl', isExtra: true });
    expect(useUiStore.getState().openSheet).toBeNull();
  },
  TIMEOUT
);

test(
  'shows an empty message once every preset is already in the draft',
  async () => {
    useUiStore.getState().setActiveWorkoutDraft({
      ...baseDraft,
      exercises: EXERCISE_PRESETS.map((preset) => ({
        exerciseName: preset.name,
        region: 'upper',
        workingWeight: null,
        type: preset.type,
        targetSets: 1,
        isExtra: false,
        sets: [],
      })),
    });

    const { getByText } = await render(<AddExerciseSheet visible />);
    expect(getByText('Every exercise is already in this workout.')).toBeTruthy();
  },
  TIMEOUT
);
