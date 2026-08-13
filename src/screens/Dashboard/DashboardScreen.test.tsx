import { render } from '@testing-library/react-native';
import { initialDomainState, useDomainStore } from '../../store/domainStore';
import { DashboardScreen } from './DashboardScreen';

beforeEach(() => {
  useDomainStore.setState(initialDomainState);
});

test('a fresh install shows every empty state from Plan.md §12\'s smoke test', async () => {
  const { getByText } = await render(<DashboardScreen />);

  expect(getByText('No workouts logged yet')).toBeTruthy();
  expect(getByText('Log first weigh-in →')).toBeTruthy();
  expect(getByText('None yet')).toBeTruthy();
  expect(getByText('Log a workout to see your progress')).toBeTruthy();
});

test('training streak and weekly volume both read 0 with no session history', async () => {
  const { getAllByText } = await render(<DashboardScreen />);
  expect(getAllByText('0')).toHaveLength(2); // Training Streak, Weekly Volume
});

test('shows the last workout and the latest bodyweight once data exists', async () => {
  useDomainStore.setState({
    recentSessions: [
      { id: 2, date: '2026-08-12', template_id: null, total_sets: 12, avg_rir: 2, duration_min: 50, auto_reg_delta: 0, created_at: '' },
      { id: 1, date: '2026-08-10', template_id: null, total_sets: 10, avg_rir: 2, duration_min: 45, auto_reg_delta: 0, created_at: '' },
    ],
    bodyweightEntries: [{ id: 1, weight: 82.5, date: '2026-08-12', created_at: '' }],
  });

  const { getByText, queryByText } = await render(<DashboardScreen />);

  expect(getByText('2026-08-12 — 12 sets, 50 min')).toBeTruthy();
  expect(getByText('82.5 kg')).toBeTruthy();
  expect(queryByText('No workouts logged yet')).toBeNull();
  expect(queryByText('Log first weigh-in →')).toBeNull();
});

test('shows the highest est. 1RM across every exercise ever logged as the Personal Record', async () => {
  useDomainStore.setState({
    exerciseResultsHistory: [
      { exercise_name: 'Barbell Bench Press', est_1rm: 100, date: '2026-08-01' },
      { exercise_name: 'Barbell Back Squat', est_1rm: 140, date: '2026-08-05' },
    ],
  });

  const { getByText, queryByText } = await render(<DashboardScreen />);

  expect(getByText('Barbell Back Squat — 140.0 kg est. 1RM')).toBeTruthy();
  expect(queryByText('None yet')).toBeNull();
});

test('weekly volume only counts sessions within the current Mon-Sun window', async () => {
  // "today" in this environment's context is 2026-08-12 (a Wednesday), so
  // the current week is 2026-08-10..2026-08-16.
  useDomainStore.setState({
    recentSessions: [
      { id: 2, date: '2026-08-12', template_id: null, total_sets: 10, avg_rir: 2, duration_min: 45, auto_reg_delta: 0, created_at: '' },
      { id: 1, date: '2026-08-01', template_id: null, total_sets: 8, avg_rir: 2, duration_min: 40, auto_reg_delta: 0, created_at: '' },
    ],
  });

  const { getByText } = await render(<DashboardScreen />);
  expect(getByText('10')).toBeTruthy(); // Weekly Volume: only the in-window session's 10 sets
});
