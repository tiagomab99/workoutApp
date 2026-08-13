import { render } from '@testing-library/react-native';
import { BackHandler } from 'react-native';
import { initialUiState, useUiStore } from '../store/uiStore';
import { OverlayHost } from './OverlayHost';

// Mounts two always-present Animated Modals (one with a long preset list);
// slower than the default 5s test timeout, especially under full suite
// parallelism — see BottomSheet.test.tsx.
const TIMEOUT = 40000;

let addEventListenerSpy: jest.SpiedFunction<typeof BackHandler.addEventListener>;

beforeEach(() => {
  useUiStore.setState(initialUiState);
  addEventListenerSpy = jest.spyOn(BackHandler, 'addEventListener');
});

afterEach(() => {
  addEventListenerSpy.mockRestore();
});

// Fires the most recently registered 'hardwareBackPress' handler and
// returns what it reported (handled vs. "let the default behavior run") —
// BackHandler's own iOS/test-environment stub never dispatches a real
// event, so intercepting the registered callback directly is the only way
// to exercise this without a real Android device (Plan.md §5).
function pressHardwareBack(): boolean | null | undefined {
  const lastCall = addEventListenerSpy.mock.calls[addEventListenerSpy.mock.calls.length - 1];
  // The handler (OverlayHost.tsx) never reads the event object, so a real
  // HardwareBackPressEvent instance isn't needed here — only its identity
  // as "the last registered handler" matters.
  return lastCall[1]({} as never);
}

test(
  'shows none of the sheets\' content when nothing is open',
  async () => {
    const { queryByText } = await render(<OverlayHost />);
    // RN's Modal doesn't render its children into the queryable tree while
    // visible={false} — confirmed empirically (not just "assumed hidden").
    expect(queryByText('New Mesocycle')).toBeNull();
    expect(queryByText('New Template')).toBeNull();
    expect(queryByText('Daily Checkin')).toBeNull();
    expect(queryByText('Add Exercise')).toBeNull();
    expect(queryByText('Edit Goals')).toBeNull();
    expect(queryByText('Rest')).toBeNull(); // RestTimerOverlay, gated on restTimer.active
  },
  TIMEOUT
);

test(
  'shows only the mesocycle setup sheet when it is the open sheet',
  async () => {
    useUiStore.setState({ openSheet: 'mesocycleSetup' });
    const { getByText, queryByText } = await render(<OverlayHost />);
    expect(getByText('New Mesocycle')).toBeTruthy();
    expect(queryByText('New Template')).toBeNull();
  },
  TIMEOUT
);

test(
  'shows only the template builder sheet when it is the open sheet',
  async () => {
    useUiStore.setState({ openSheet: 'templateBuilder' });
    const { getByText, queryByText } = await render(<OverlayHost />);
    expect(getByText('New Template')).toBeTruthy();
    expect(queryByText('New Mesocycle')).toBeNull();
  },
  TIMEOUT
);

test(
  'shows only the checkin sheet when it is the open sheet',
  async () => {
    useUiStore.setState({ openSheet: 'checkin' });
    const { getByText, queryByText } = await render(<OverlayHost />);
    expect(getByText('Daily Checkin')).toBeTruthy();
    expect(queryByText('New Mesocycle')).toBeNull();
  },
  TIMEOUT
);

test(
  'shows only the add-exercise sheet when it is the open sheet',
  async () => {
    useUiStore.setState({ openSheet: 'addExercise' });
    const { getByText, queryByText } = await render(<OverlayHost />);
    expect(getByText('Add Exercise')).toBeTruthy();
    expect(queryByText('New Mesocycle')).toBeNull();
  },
  TIMEOUT
);

test(
  'shows only the goals editor sheet when it is the open sheet',
  async () => {
    useUiStore.setState({ openSheet: 'goalsEditor' });
    const { getByText, queryByText } = await render(<OverlayHost />);
    expect(getByText('Edit Goals')).toBeTruthy();
    expect(queryByText('New Mesocycle')).toBeNull();
  },
  TIMEOUT
);

test(
  'shows the rest timer overlay whenever the timer is active, independent of openSheet',
  async () => {
    useUiStore.getState().startRestTimer(180, null);
    const { getByText } = await render(<OverlayHost />);
    expect(getByText('Rest')).toBeTruthy();
  },
  TIMEOUT
);

test(
  'hardware back closes an open sheet and reports the press as handled',
  async () => {
    useUiStore.setState({ openSheet: 'addExercise' });
    await render(<OverlayHost />);

    const handled = pressHardwareBack();

    expect(handled).toBe(true);
    expect(useUiStore.getState().openSheet).toBeNull();
  },
  TIMEOUT
);

test(
  'hardware back skips an active rest timer and reports the press as handled',
  async () => {
    useUiStore.getState().startRestTimer(180, null);
    await render(<OverlayHost />);

    const handled = pressHardwareBack();

    expect(handled).toBe(true);
    expect(useUiStore.getState().restTimer.active).toBe(false);
  },
  TIMEOUT
);

test(
  'hardware back is a no-op (unhandled) when nothing is open',
  async () => {
    await render(<OverlayHost />);
    expect(pressHardwareBack()).toBe(false);
  },
  TIMEOUT
);

test(
  'hardware back prioritizes the rest timer over a sheet if somehow both are open',
  async () => {
    useUiStore.setState({ openSheet: 'addExercise' });
    useUiStore.getState().startRestTimer(180, null);
    await render(<OverlayHost />);

    pressHardwareBack();

    expect(useUiStore.getState().restTimer.active).toBe(false);
    expect(useUiStore.getState().openSheet).toBe('addExercise'); // untouched — only one back-press consumed
  },
  TIMEOUT
);
