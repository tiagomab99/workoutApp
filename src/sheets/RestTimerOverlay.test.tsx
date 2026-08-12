import { act, fireEvent, render } from '@testing-library/react-native';
import { initialUiState, useUiStore } from '../store/uiStore';
import { RestTimerOverlay } from './RestTimerOverlay';

// Mounting an Animated Modal takes noticeably longer than the default 5s
// test timeout — see BottomSheet.test.tsx.
const TIMEOUT = 20000;

beforeEach(() => {
  useUiStore.setState(initialUiState);
});

test(
  'shows the remaining seconds and the next exercise while running',
  async () => {
    useUiStore.getState().startRestTimer(180, 'Barbell Row');
    const { getByText } = await render(<RestTimerOverlay />);

    expect(getByText('180')).toBeTruthy();
    expect(getByText('Up Next: Barbell Row')).toBeTruthy();
    expect(getByText('Pause')).toBeTruthy();
  },
  TIMEOUT
);

test(
  'omits the "Up Next" label when there is no next exercise',
  async () => {
    useUiStore.getState().startRestTimer(180, null);
    const { queryByText } = await render(<RestTimerOverlay />);
    expect(queryByText(/Up Next/)).toBeNull();
  },
  TIMEOUT
);

test(
  'Pause swaps the button to Resume; pressing it again resumes',
  async () => {
    useUiStore.getState().startRestTimer(180, null);
    const { getByText, queryByText } = await render(<RestTimerOverlay />);

    await fireEvent.press(getByText('Pause'));
    expect(useUiStore.getState().restTimer.paused).toBe(true);
    expect(queryByText('Pause')).toBeNull();

    await fireEvent.press(getByText('Resume'));
    expect(useUiStore.getState().restTimer.paused).toBe(false);
  },
  TIMEOUT
);

test(
  '+30s extends the displayed remaining time',
  async () => {
    useUiStore.getState().startRestTimer(180, null);
    const { getByText } = await render(<RestTimerOverlay />);

    await fireEvent.press(getByText('+30s'));

    expect(getByText('210')).toBeTruthy();
  },
  TIMEOUT
);

test(
  'Skip stops the timer',
  async () => {
    useUiStore.getState().startRestTimer(180, null);
    const { getByText } = await render(<RestTimerOverlay />);

    await fireEvent.press(getByText('Skip'));

    expect(useUiStore.getState().restTimer.active).toBe(false);
  },
  TIMEOUT
);

test(
  'the countdown ticks down on its own and auto-closes once it reaches zero',
  async () => {
    jest.useFakeTimers();
    useUiStore.getState().startRestTimer(1, null);
    const { getByText } = await render(<RestTimerOverlay />);
    expect(getByText('1')).toBeTruthy();

    await act(async () => {
      jest.advanceTimersByTime(1200);
    });

    expect(useUiStore.getState().restTimer.active).toBe(false);
    jest.useRealTimers();
  },
  TIMEOUT
);
