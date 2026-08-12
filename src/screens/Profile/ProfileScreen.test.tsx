import { fireEvent, render } from '@testing-library/react-native';

const mockNavigate = jest.fn();
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({ navigate: mockNavigate }),
}));

import { initialUiState, useUiStore } from '../../store/uiStore';
import { ProfileScreen } from './ProfileScreen';

beforeEach(() => {
  useUiStore.setState(initialUiState);
  mockNavigate.mockClear();
});

test('shows the menu by default', async () => {
  const { getByText } = await render(<ProfileScreen />);
  expect(getByText('Profile')).toBeTruthy();
  expect(getByText('Nutrition')).toBeTruthy();
});

test('selecting a menu row switches to that section', async () => {
  const { getByText } = await render(<ProfileScreen />);
  await fireEvent.press(getByText('Cardio'));
  expect(useUiStore.getState().profileSection).toBe('cardio');
});

test('back from a section entered via the menu returns to the menu without changing tabs', async () => {
  useUiStore.getState().goToProfileSection('cardio', 'Profile');
  const { getByText } = await render(<ProfileScreen />);

  await fireEvent.press(getByText('←'));

  expect(mockNavigate).not.toHaveBeenCalled();
  expect(useUiStore.getState().profileSection).toBe('menu');
});

test('back from a section entered via a cross-tab deep link switches tabs and returns to the menu', async () => {
  useUiStore.getState().goToProfileSection('nutrition', 'Nutrition');
  const { getByText } = await render(<ProfileScreen />);

  await fireEvent.press(getByText('←'));

  expect(mockNavigate).toHaveBeenCalledWith('Nutrition');
  expect(useUiStore.getState()).toMatchObject({ profileSection: 'menu', profileReturnTab: 'Profile' });
});
