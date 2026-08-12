import { NavigationContainer } from '@react-navigation/native';
import { fireEvent, render } from '@testing-library/react-native';
import { initialUiState, useUiStore } from '../store/uiStore';
import { BottomTabNavigator } from './BottomTabNavigator';

// Full navigator mount (icons + a nested native-stack) is slow in this
// environment — see ChevronExpandIcon.test.tsx for the same pattern.
const TIMEOUT = 20000;

function renderNav() {
  return render(
    <NavigationContainer>
      <BottomTabNavigator />
    </NavigationContainer>
  );
}

beforeEach(() => {
  useUiStore.setState(initialUiState);
});

test(
  'starts on the Dashboard tab',
  async () => {
    const { getByText } = await renderNav();
    expect(getByText('Dashboard')).toBeTruthy();
  },
  TIMEOUT
);

test(
  'switches to the Train tab',
  async () => {
    const { getByTestId, getByText } = await renderNav();
    await fireEvent.press(getByTestId('tab-train'));
    expect(getByText('Train')).toBeTruthy();
  },
  TIMEOUT
);

test(
  'switches to the Progress tab',
  async () => {
    const { getByTestId, getByText } = await renderNav();
    await fireEvent.press(getByTestId('tab-progress'));
    expect(getByText('Progress')).toBeTruthy();
  },
  TIMEOUT
);

test(
  'the Nutrition tab deep-links into Profile\'s nutrition section instead of showing its own screen',
  async () => {
    const { getByTestId, getByText } = await renderNav();
    await fireEvent.press(getByTestId('tab-nutrition'));

    expect(getByText('Nutrition')).toBeTruthy(); // NutritionSection's title, reached via Profile
    expect(useUiStore.getState()).toMatchObject({ profileSection: 'nutrition', profileReturnTab: 'Nutrition' });
  },
  TIMEOUT
);

test(
  'switches to the Profile tab and shows its menu',
  async () => {
    const { getByTestId, getByText } = await renderNav();
    await fireEvent.press(getByTestId('tab-profile'));
    expect(getByText('Profile')).toBeTruthy();
  },
  TIMEOUT
);
