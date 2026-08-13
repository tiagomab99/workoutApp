import { fireEvent, render } from '@testing-library/react-native';
import { initialDomainState, useDomainStore } from '../../store/domainStore';
import { initialUiState, useUiStore } from '../../store/uiStore';
import { ProgressScreen } from './ProgressScreen';

beforeEach(() => {
  useDomainStore.setState(initialDomainState);
  useUiStore.setState(initialUiState);
});

test('a fresh install shows every Analytics empty state', async () => {
  const { getByText } = await render(<ProgressScreen />);

  expect(getByText('No workouts logged yet')).toBeTruthy();
  expect(getByText('No personal records yet')).toBeTruthy();
  expect(getByText('Log a workout to see 1RM trends')).toBeTruthy();
});

test('lists workout history rows and personal records once data exists', async () => {
  useDomainStore.setState({
    progressHistory: [
      { id: 1, date: '2026-08-10', template_id: null, total_sets: 12, avg_rir: 2, duration_min: 50, auto_reg_delta: 0, created_at: '' },
    ],
    exerciseResultsHistory: [
      { exercise_name: 'Barbell Bench Press', est_1rm: 80, date: '2026-08-01' },
      { exercise_name: 'Barbell Bench Press', est_1rm: 85, date: '2026-08-10' },
    ],
  });

  const { getByText, queryByText } = await render(<ProgressScreen />);

  expect(getByText('12 sets · 2.0 avg RIR · 50 min')).toBeTruthy();
  expect(getByText('85.0 kg est. 1RM')).toBeTruthy();
  expect(queryByText('No workouts logged yet')).toBeNull();
});

test('the 1RM trend chips list every PR exercise and switch the selection on press', async () => {
  useDomainStore.setState({
    exerciseResultsHistory: [
      { exercise_name: 'Barbell Back Squat', est_1rm: 140, date: '2026-08-01' },
      { exercise_name: 'Barbell Bench Press', est_1rm: 80, date: '2026-08-01' },
    ],
  });

  const { getAllByText } = await render(<ProgressScreen />);
  // Each exercise appears twice: once in the Personal Records row, once as a
  // trend chip (in that document order) — the second occurrence is the chip.
  const [, benchChip] = getAllByText('Barbell Bench Press');

  // Selecting a different exercise doesn't throw and the chip stays rendered.
  await fireEvent.press(benchChip);
  expect(getAllByText('Barbell Bench Press')).toHaveLength(2);
});

test('the Volume tab shows all 14 muscle groups, 0 sets for those untouched this week', async () => {
  useDomainStore.setState({ weeklyVolumeByMuscle: { Chest: 10 } });
  useUiStore.getState().setProgressSubTab('volume');

  const { getByText, getAllByText } = await render(<ProgressScreen />);

  expect(getByText('10 sets')).toBeTruthy(); // Chest
  expect(getAllByText('0 sets')).toHaveLength(13); // every other muscle group
});
