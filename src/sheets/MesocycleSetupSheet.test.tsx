jest.mock('../repositories/mesocycleRepository');

import { fireEvent, render } from '@testing-library/react-native';
import type { Mesocycle } from '../db/types';
import * as mesocycleRepository from '../repositories/mesocycleRepository';
import { initialDomainState, useDomainStore } from '../store/domainStore';
import { initialUiState, useUiStore } from '../store/uiStore';
import { MesocycleSetupSheet } from './MesocycleSetupSheet';

const mesocycleRepo = jest.mocked(mesocycleRepository);

// Mounting an Animated Modal plus multiple awaited form interactions takes
// noticeably longer than the default 5s test timeout, especially under full
// suite parallelism — see BottomSheet.test.tsx.
const TIMEOUT = 40000;

const existingMesocycle: Mesocycle = {
  id: 1,
  name: 'Hypertrophy Block',
  goal: 'Grow',
  week: 2,
  total_weeks: 5,
  deload_week: 5,
  rir_schedule: 'hypertrophy',
  created_at: '2026-08-01T00:00:00.000Z',
  updated_at: '2026-08-01T00:00:00.000Z',
};

beforeEach(() => {
  useDomainStore.setState(initialDomainState);
  useUiStore.setState(initialUiState);
  jest.clearAllMocks();
});

test(
  'with no existing mesocycle: titled "New Mesocycle" and saves via createMesocycle',
  async () => {
    mesocycleRepo.createMesocycle.mockResolvedValue(existingMesocycle);
    const { getByText, getByPlaceholderText } = await render(<MesocycleSetupSheet visible />);

    expect(getByText('New Mesocycle')).toBeTruthy();

    await fireEvent.changeText(getByPlaceholderText('Hypertrophy Block'), 'My Block');
    await fireEvent.press(getByText('Save Mesocycle'));

    expect(mesocycleRepo.createMesocycle).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'My Block', total_weeks: 4, deload_week: 4, rir_schedule: 'hypertrophy' })
    );
    expect(mesocycleRepo.updateMesocycle).not.toHaveBeenCalled();
    expect(useUiStore.getState().openSheet).toBeNull();
  },
  TIMEOUT
);

test(
  'with an existing mesocycle: titled "Edit Mesocycle", pre-filled, and saves via updateMesocycle',
  async () => {
    useDomainStore.setState({ mesocycle: existingMesocycle });
    const { getByText, getByDisplayValue, getAllByDisplayValue } = await render(<MesocycleSetupSheet visible />);

    expect(getByText('Edit Mesocycle')).toBeTruthy();
    expect(getByDisplayValue('Hypertrophy Block')).toBeTruthy();
    expect(getAllByDisplayValue('5')).toHaveLength(2); // total_weeks and deload_week both 5

    await fireEvent.press(getByText('Save Mesocycle'));

    expect(mesocycleRepo.updateMesocycle).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'Hypertrophy Block', total_weeks: 5, deload_week: 5 })
    );
    expect(mesocycleRepo.createMesocycle).not.toHaveBeenCalled();
  },
  TIMEOUT
);
