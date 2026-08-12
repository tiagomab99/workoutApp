jest.mock('../repositories/templateRepository');

import { fireEvent, render } from '@testing-library/react-native';
import type { WorkoutTemplate } from '../db/types';
import * as templateRepository from '../repositories/templateRepository';
import { initialDomainState, useDomainStore } from '../store/domainStore';
import { initialUiState, useUiStore } from '../store/uiStore';
import { TemplateBuilderSheet } from './TemplateBuilderSheet';

const templateRepo = jest.mocked(templateRepository);

// Mounting an Animated Modal with a long preset list, plus multiple awaited
// interactions, is slower than the default 5s test timeout, especially
// under full suite parallelism — see BottomSheet.test.tsx.
const TIMEOUT = 40000;

beforeEach(() => {
  useDomainStore.setState(initialDomainState);
  useUiStore.setState(initialUiState);
  jest.clearAllMocks();
});

test(
  'creating a new template: adds an exercise, adjusts its sets, and saves',
  async () => {
    templateRepo.createTemplate.mockResolvedValue({ id: 1, name: 'Push Day A', created_at: '' });
    const { getByText, getByPlaceholderText, queryByText } = await render(<TemplateBuilderSheet visible />);

    expect(getByText('New Template')).toBeTruthy();
    expect(getByText('No exercises added yet.')).toBeTruthy();

    await fireEvent.press(getByText('Barbell Bench Press'));
    expect(queryByText('No exercises added yet.')).toBeNull();
    expect(getByText('3')).toBeTruthy(); // default target sets

    await fireEvent.press(getByText('+'));
    expect(getByText('4')).toBeTruthy();

    await fireEvent.changeText(getByPlaceholderText('Push Day A'), 'Push Day A');
    await fireEvent.press(getByText('Save Template'));

    expect(templateRepo.createTemplate).toHaveBeenCalledWith('Push Day A', [
      { exercise_name: 'Barbell Bench Press', target_sets: 4, rest_seconds: 180, position: 0 },
    ]);
    expect(useUiStore.getState().openSheet).toBeNull();
  },
  TIMEOUT
);

test(
  'the Save button is disabled until at least one exercise is added',
  async () => {
    const { getByText } = await render(<TemplateBuilderSheet visible />);

    await fireEvent.press(getByText('Save Template'));

    expect(templateRepo.createTemplate).not.toHaveBeenCalled();
  },
  TIMEOUT
);

test(
  'removing an exercise takes it out of the list and re-offers it as a preset',
  async () => {
    const { getByText, queryByText, getAllByText } = await render(<TemplateBuilderSheet visible />);

    await fireEvent.press(getByText('Barbell Bench Press'));
    await fireEvent.press(getByText('✕'));

    expect(queryByText('No exercises added yet.')).toBeTruthy();
    expect(getAllByText('Barbell Bench Press')).toHaveLength(1); // back in the preset list only
  },
  TIMEOUT
);

test(
  'editing an existing template pre-fills its name and exercises, and saves via updateTemplate',
  async () => {
    const existing: WorkoutTemplate = { id: 1, name: 'Push Day A', created_at: '2026-08-01T00:00:00.000Z' };
    useDomainStore.setState({ templates: [existing] });
    useUiStore.setState({ openSheet: 'templateBuilder', templateBuilderEditingId: 1 });
    templateRepo.getTemplateWithExercises.mockResolvedValue({
      template: existing,
      exercises: [{ id: 10, template_id: 1, exercise_name: 'Bench Press', target_sets: 3, rest_seconds: 180, position: 0 }],
    });

    const { getByText, findByText } = await render(<TemplateBuilderSheet visible />);

    expect(getByText('Edit Template')).toBeTruthy();
    expect(await findByText('Bench Press')).toBeTruthy();

    await fireEvent.press(getByText('Save Template'));

    expect(templateRepo.updateTemplate).toHaveBeenCalledWith(1, 'Push Day A', [
      { exercise_name: 'Bench Press', target_sets: 3, rest_seconds: 180, position: 0 },
    ]);
    expect(templateRepo.createTemplate).not.toHaveBeenCalled();
  },
  TIMEOUT
);
