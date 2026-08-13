jest.mock('../../../repositories/nutritionRepository');

import { fireEvent, render } from '@testing-library/react-native';
import * as nutritionRepository from '../../../repositories/nutritionRepository';
import { initialDomainState, useDomainStore } from '../../../store/domainStore';
import { NutritionSection } from './NutritionSection';

const nutritionRepo = jest.mocked(nutritionRepository);

beforeEach(() => {
  useDomainStore.setState(initialDomainState);
  jest.clearAllMocks();
});

test('renders the Nutrition title and calls onBack', async () => {
  const onBack = jest.fn();
  const { getByText } = await render(<NutritionSection onBack={onBack} />);
  expect(getByText('Nutrition')).toBeTruthy();

  await fireEvent.press(getByText('←'));
  expect(onBack).toHaveBeenCalled();
});

test('a fresh install shows the empty meal log and no-goals prompt', async () => {
  const { getByText } = await render(<NutritionSection onBack={() => {}} />);
  expect(getByText('No meals logged today')).toBeTruthy();
  expect(getByText('No goals set yet')).toBeTruthy();
});

test('shows goals progress against today\'s consumed totals once both exist', async () => {
  useDomainStore.setState({
    nutritionGoals: { id: 1, calories: 2200, protein: 180, carbs: 220 },
    todayNutritionEntries: [{ id: 1, date: '2026-08-13', meal: 'Lunch', calories: 600, protein: 40, carbs: 60, fat: 20, created_at: '' }],
  });

  const { getByText, queryByText } = await render(<NutritionSection onBack={() => {}} />);

  expect(getByText('600 / 2200 kcal · 40 / 180g protein · 60 / 220g carbs')).toBeTruthy();
  expect(getByText('Lunch')).toBeTruthy();
  expect(queryByText('No meals logged today')).toBeNull();
});

test('Log Meal is disabled until a meal name and calories are entered, then writes through and clears the form', async () => {
  // Pins "today" so the written date is deterministic regardless of the real
  // wall-clock date the suite happens to run on.
  jest.useFakeTimers({ advanceTimers: false }).setSystemTime(new Date('2026-08-13T10:00:00.000Z'));
  nutritionRepo.addNutritionEntry.mockResolvedValue({
    id: 1,
    date: '2026-08-13',
    meal: 'Snack',
    calories: 200,
    protein: 10,
    carbs: 20,
    fat: 5,
    created_at: '',
  });

  const { getByText, getByPlaceholderText } = await render(<NutritionSection onBack={() => {}} />);

  await fireEvent.press(getByText('Log Meal'));
  expect(nutritionRepo.addNutritionEntry).not.toHaveBeenCalled();

  await fireEvent.changeText(getByPlaceholderText('Meal name'), 'Snack');
  await fireEvent.changeText(getByPlaceholderText('kcal'), '200');
  await fireEvent.changeText(getByPlaceholderText('g protein'), '10');
  await fireEvent.changeText(getByPlaceholderText('g carbs'), '20');
  await fireEvent.changeText(getByPlaceholderText('g fat'), '5');
  await fireEvent.press(getByText('Log Meal'));

  expect(nutritionRepo.addNutritionEntry).toHaveBeenCalledWith({
    date: '2026-08-13',
    meal: 'Snack',
    calories: 200,
    protein: 10,
    carbs: 20,
    fat: 5,
  });
  expect(getByPlaceholderText('Meal name').props.value).toBe('');
  jest.useRealTimers();
});

test('deleting a meal removes it via the repository', async () => {
  useDomainStore.setState({
    todayNutritionEntries: [{ id: 1, date: '2026-08-13', meal: 'Lunch', calories: 600, protein: 40, carbs: 60, fat: 20, created_at: '' }],
  });

  const { getByText } = await render(<NutritionSection onBack={() => {}} />);
  await fireEvent.press(getByText('✕'));

  expect(nutritionRepo.deleteNutritionEntry).toHaveBeenCalledWith(1);
});
