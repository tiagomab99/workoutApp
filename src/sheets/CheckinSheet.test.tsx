jest.mock('../navigation/navigationRef', () => ({
  navigationRef: { isReady: jest.fn(() => true), navigate: jest.fn() },
}));

import { fireEvent, render } from '@testing-library/react-native';
import { navigationRef } from '../navigation/navigationRef';
import { initialUiState, useUiStore } from '../store/uiStore';
import { CheckinSheet } from './CheckinSheet';

const navRef = navigationRef as unknown as { isReady: jest.Mock; navigate: jest.Mock };

// Mounting an Animated Modal plus multiple stepper interactions takes
// noticeably longer than the default 5s test timeout — see BottomSheet.test.tsx.
const TIMEOUT = 40000;

beforeEach(() => {
  useUiStore.setState(initialUiState);
  jest.clearAllMocks();
});

test(
  'shows the neutral recommendation for the default draft',
  async () => {
    const { getByText } = await render(<CheckinSheet visible />);
    expect(getByText('Recovery looks typical. Proceed as planned.')).toBeTruthy();
  },
  TIMEOUT
);

test(
  'bumping soreness to 4 switches live to the reduce-volume recommendation',
  async () => {
    const { getByText, getAllByText } = await render(<CheckinSheet visible />);

    // Soreness starts at 2 (first stepper row); two presses reaches 4, which
    // crosses the ">=4" threshold (Plan.md §10).
    await fireEvent.press(getAllByText('+')[0]);
    await fireEvent.press(getAllByText('+')[0]);

    expect(getByText('High soreness or low recovery signals. Consider reducing one working set today.')).toBeTruthy();
  },
  TIMEOUT
);

test(
  'a stepper is disabled at its bound (soreness can\'t drop below 0)',
  async () => {
    const { getAllByText } = await render(<CheckinSheet visible />);
    const sorenessMinus = getAllByText('−')[0];

    await fireEvent.press(sorenessMinus); // 2 -> 1
    await fireEvent.press(sorenessMinus); // 1 -> 0
    await fireEvent.press(sorenessMinus); // clamped at 0

    expect(useUiStore.getState().checkinDraft.soreness).toBe(0);
  },
  TIMEOUT
);

test(
  'Accept navigates to the pending template\'s ActiveWorkout with the computed delta, and closes the sheet',
  async () => {
    useUiStore.getState().startCheckin(7);
    const { getByText } = await render(<CheckinSheet visible />);

    await fireEvent.press(getByText('Accept'));

    expect(navRef.navigate).toHaveBeenCalledWith('Train', {
      screen: 'ActiveWorkout',
      params: { templateId: 7, checkinDelta: 0 },
    });
    expect(useUiStore.getState().openSheet).toBeNull();
  },
  TIMEOUT
);

test(
  'Accept does nothing when there is no pending template',
  async () => {
    const { getByText } = await render(<CheckinSheet visible />);
    await fireEvent.press(getByText('Accept'));
    expect(navRef.navigate).not.toHaveBeenCalled();
  },
  TIMEOUT
);
