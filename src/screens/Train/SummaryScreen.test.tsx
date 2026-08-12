const mockNavigate = jest.fn();
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({ navigate: mockNavigate }),
}));

import { fireEvent, render } from '@testing-library/react-native';
import type { Mesocycle } from '../../db/types';
import { initialDomainState, useDomainStore } from '../../store/domainStore';
import { initialUiState, useUiStore, type WorkoutSummary } from '../../store/uiStore';
import { SummaryScreen } from './SummaryScreen';

const mesocycle: Mesocycle = {
  id: 1,
  name: 'Hypertrophy Block',
  goal: 'Grow',
  week: 3,
  total_weeks: 5,
  deload_week: 5,
  rir_schedule: 'hypertrophy',
  created_at: '',
  updated_at: '',
};

const summary: WorkoutSummary = {
  exercises: [
    { exerciseName: 'Bench Press', loggedSets: [], best1RM: 143.333, recommendation: '+2.5 kg', nextWorkingWeight: 100 },
    { exerciseName: 'Face Pull', loggedSets: [], best1RM: null, recommendation: 'No sets logged', nextWorkingWeight: 0 },
  ],
  totalSets: 5,
  avgRir: 2,
  durationMin: 42,
  date: '2026-08-12',
};

// Mounting this screen (stat cards + per-exercise cards) is slower than the
// default 5s test timeout — see TrainHomeScreen.test.tsx.
const TIMEOUT = 20000;

beforeEach(() => {
  useDomainStore.setState(initialDomainState);
  useUiStore.setState(initialUiState);
  mockNavigate.mockClear();
});

test(
  'with no summary yet: shows the empty state',
  async () => {
    const { getByText } = await render(<SummaryScreen />);
    expect(getByText('No workout summary available.')).toBeTruthy();
  },
  TIMEOUT
);

test(
  'shows totals, next mesocycle week, and each exercise\'s est-1RM/recommendation',
  async () => {
    useDomainStore.setState({ mesocycle });
    useUiStore.setState({ workoutSummary: summary });

    const { getByText } = await render(<SummaryScreen />);

    expect(getByText('5')).toBeTruthy(); // total sets
    expect(getByText('42')).toBeTruthy(); // duration
    expect(getByText('Next up: Week 3 of 5')).toBeTruthy();
    expect(getByText('Bench Press')).toBeTruthy();
    expect(getByText('Est. 1RM: 143.3 kg')).toBeTruthy();
    expect(getByText('+2.5 kg')).toBeTruthy();
    expect(getByText('Face Pull')).toBeTruthy();
    expect(getByText('Est. 1RM: —')).toBeTruthy();
    expect(getByText('No sets logged')).toBeTruthy();
  },
  TIMEOUT
);

test(
  'Done navigates back to Train Home',
  async () => {
    useUiStore.setState({ workoutSummary: summary });
    const { getByText } = await render(<SummaryScreen />);

    await fireEvent.press(getByText('Done'));

    expect(mockNavigate).toHaveBeenCalledWith('TrainHome');
  },
  TIMEOUT
);
