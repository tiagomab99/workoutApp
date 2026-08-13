jest.mock('../repositories/nutritionRepository');

import { fireEvent, render } from '@testing-library/react-native';
import * as nutritionRepository from '../repositories/nutritionRepository';
import { initialDomainState, useDomainStore } from '../store/domainStore';
import { initialUiState, useUiStore } from '../store/uiStore';
import { GoalsEditorSheet } from './GoalsEditorSheet';

const nutritionRepo = jest.mocked(nutritionRepository);

// Mounting an Animated Modal plus form interactions takes noticeably longer
// than the default 5s test timeout — see BottomSheet.test.tsx.
const TIMEOUT = 40000;

beforeEach(() => {
  useDomainStore.setState(initialDomainState);
  useUiStore.setState(initialUiState);
  jest.clearAllMocks();
});

test(
  'pre-fills the built-in defaults when no goals have been saved yet',
  async () => {
    const { getByDisplayValue } = await render(<GoalsEditorSheet visible />);
    expect(getByDisplayValue('2200')).toBeTruthy();
    expect(getByDisplayValue('180')).toBeTruthy();
    expect(getByDisplayValue('220')).toBeTruthy();
  },
  TIMEOUT
);

test(
  'pre-fills the existing goals when editing',
  async () => {
    useDomainStore.setState({ nutritionGoals: { id: 1, calories: 2500, protein: 200, carbs: 250 } });
    const { getByDisplayValue } = await render(<GoalsEditorSheet visible />);
    expect(getByDisplayValue('2500')).toBeTruthy();
    expect(getByDisplayValue('200')).toBeTruthy();
    expect(getByDisplayValue('250')).toBeTruthy();
  },
  TIMEOUT
);

test(
  'Save Goals writes through and closes the sheet',
  async () => {
    const { getByText, getByDisplayValue } = await render(<GoalsEditorSheet visible />);

    await fireEvent.changeText(getByDisplayValue('2200'), '2600');
    await fireEvent.press(getByText('Save Goals'));

    expect(nutritionRepo.setNutritionGoals).toHaveBeenCalledWith({ calories: 2600, protein: 180, carbs: 220 });
    expect(useUiStore.getState().openSheet).toBeNull();
  },
  TIMEOUT
);
