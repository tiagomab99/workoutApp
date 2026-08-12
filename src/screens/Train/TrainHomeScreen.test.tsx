jest.mock('../../repositories/mesocycleRepository');

const mockNavigate = jest.fn();
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({ navigate: mockNavigate }),
}));

import { fireEvent, render } from '@testing-library/react-native';
import type { Mesocycle, MesocycleDayProgram, WorkoutTemplate } from '../../db/types';
import * as mesocycleRepository from '../../repositories/mesocycleRepository';
import { initialDomainState, useDomainStore } from '../../store/domainStore';
import { initialUiState, useUiStore } from '../../store/uiStore';
import { TrainHomeScreen } from './TrainHomeScreen';

const mesocycleRepo = jest.mocked(mesocycleRepository);

// Rendering this screen (icons + a day-schedule grid) is slower than the
// default 5s test timeout, especially under full suite parallelism — see
// ChevronExpandIcon.test.tsx.
const TIMEOUT = 20000;

// today's day_index, Monday-first, mirroring the screen's own conversion —
// keeps the "today" assertions correct regardless of which day this runs on.
function todayDayIndex(): number {
  const jsDay = new Date().getDay();
  return jsDay === 0 ? 6 : jsDay - 1;
}

const mesocycle: Mesocycle = {
  id: 1,
  name: 'Hypertrophy Block',
  goal: 'Grow',
  week: 2,
  total_weeks: 5,
  deload_week: 5,
  rir_schedule: 'hypertrophy',
  created_at: '',
  updated_at: '',
};

const template: WorkoutTemplate = { id: 1, name: 'Push Day A', created_at: '' };

beforeEach(() => {
  useDomainStore.setState(initialDomainState);
  useUiStore.setState(initialUiState);
  mockNavigate.mockClear();
  jest.clearAllMocks();
});

test(
  'with no mesocycle: shows the empty state and opens the setup sheet on "New Mesocycle"',
  async () => {
    const { getByText } = await render(<TrainHomeScreen />);

    expect(getByText('No mesocycle set up yet')).toBeTruthy();
    await fireEvent.press(getByText('New Mesocycle'));
    expect(useUiStore.getState().openSheet).toBe('mesocycleSetup');
  },
  TIMEOUT
);

test(
  'with a mesocycle: shows its name/week and opens the setup sheet on "Edit Mesocycle"',
  async () => {
    useDomainStore.setState({ mesocycle });
    const { getByText } = await render(<TrainHomeScreen />);

    expect(getByText('Hypertrophy Block')).toBeTruthy();
    expect(getByText('Week 2 of 5 — Grow')).toBeTruthy();

    await fireEvent.press(getByText('Edit Mesocycle'));
    expect(useUiStore.getState().openSheet).toBe('mesocycleSetup');
  },
  TIMEOUT
);

test(
  'shows "Start Today\'s Workout" when today has an assigned template, and opens the Checkin sheet for it',
  async () => {
    const dayPrograms: MesocycleDayProgram[] = [{ id: 1, week: 2, day_index: todayDayIndex(), template_id: 1 }];
    useDomainStore.setState({ mesocycle, templates: [template], dayPrograms });

    const { getByText } = await render(<TrainHomeScreen />);
    await fireEvent.press(getByText("Start Today's Workout"));

    expect(mockNavigate).not.toHaveBeenCalled();
    expect(useUiStore.getState()).toMatchObject({ openSheet: 'checkin', checkinTemplateId: 1 });
  },
  TIMEOUT
);

test(
  'shows the rest-day message when today has no assigned template',
  async () => {
    useDomainStore.setState({ mesocycle, dayPrograms: [] });
    const { getByText } = await render(<TrainHomeScreen />);
    expect(getByText('Rest day — nothing scheduled for today.')).toBeTruthy();
  },
  TIMEOUT
);

test(
  'Manage Programs navigates to the Templates screen',
  async () => {
    const { getByText } = await render(<TrainHomeScreen />);
    await fireEvent.press(getByText('Manage Programs'));
    expect(mockNavigate).toHaveBeenCalledWith('Templates');
  },
  TIMEOUT
);

test(
  'Cardio deep-links into Profile\'s cardio section',
  async () => {
    const { getByText } = await render(<TrainHomeScreen />);
    await fireEvent.press(getByText('Cardio'));

    expect(useUiStore.getState()).toMatchObject({ profileSection: 'cardio', profileReturnTab: 'Train' });
    expect(mockNavigate).toHaveBeenCalledWith('Profile');
  },
  TIMEOUT
);

test(
  'assigning a template to a day writes through the mesocycle repository',
  async () => {
    useDomainStore.setState({ mesocycle, templates: [template], dayPrograms: [] });
    mesocycleRepo.getDayPrograms.mockResolvedValue([{ id: 1, week: 2, day_index: 0, template_id: 1 }]);

    const { getAllByText } = await render(<TrainHomeScreen />);
    // Monday's row is first; press its "Push Day A" chip.
    await fireEvent.press(getAllByText('Push Day A')[0]);

    expect(mesocycleRepo.setDayProgram).toHaveBeenCalledWith(2, 0, 1);
  },
  TIMEOUT
);
