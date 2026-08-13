import { render } from '@testing-library/react-native';
import { initialUiState, useUiStore } from '../store/uiStore';
import { OverlayHost } from './OverlayHost';

// Mounts two always-present Animated Modals (one with a long preset list);
// slower than the default 5s test timeout, especially under full suite
// parallelism — see BottomSheet.test.tsx.
const TIMEOUT = 40000;

beforeEach(() => {
  useUiStore.setState(initialUiState);
});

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
