import { fireEvent, render } from '@testing-library/react-native';
import type { Mesocycle } from '../../../db/types';
import { initialDomainState, useDomainStore } from '../../../store/domainStore';
import { PreferencesSection } from './PreferencesSection';

beforeEach(() => {
  useDomainStore.setState(initialDomainState);
});

test('renders the Preferences title and calls onBack', async () => {
  const onBack = jest.fn();
  const { getByText } = await render(<PreferencesSection onBack={onBack} />);
  expect(getByText('Preferences')).toBeTruthy();

  await fireEvent.press(getByText('←'));
  expect(onBack).toHaveBeenCalled();
});

test('shows every static row verbatim', async () => {
  const { getByText } = await render(<PreferencesSection onBack={() => {}} />);

  expect(getByText('Kilograms (kg)')).toBeTruthy();
  expect(getByText('180s compound · 105s isolation')).toBeTruthy();
  expect(getByText('0–5 (0 = failure)')).toBeTruthy();
  expect(getByText("On — daily checkin adjusts today's working sets")).toBeTruthy();
  expect(getByText('20% / 50% / 75% / 90% of working weight')).toBeTruthy();
  expect(getByText('RIR 4 across all sets during the deload week')).toBeTruthy();
});

test('shows a fallback for the Target RIR Schedule row with no mesocycle yet', async () => {
  const { getByText } = await render(<PreferencesSection onBack={() => {}} />);
  expect(getByText('No mesocycle set up yet')).toBeTruthy();
});

test('the Target RIR Schedule row reads the live mesocycle (hypertrophy, non-deload week)', async () => {
  const mesocycle: Mesocycle = {
    id: 1,
    name: 'Block',
    goal: 'Grow',
    week: 2,
    total_weeks: 5,
    deload_week: 5,
    rir_schedule: 'hypertrophy',
    created_at: '',
    updated_at: '',
  };
  useDomainStore.setState({ mesocycle });

  const { getByText } = await render(<PreferencesSection onBack={() => {}} />);
  // hypertrophy schedule [3,2,1,0], week 2 -> index 1 -> RIR 2 (Plan.md §10)
  expect(getByText('Hypertrophy — Week 2: RIR 2')).toBeTruthy();
});

test('the Target RIR Schedule row shows RIR 4 during the deload week regardless of schedule', async () => {
  const mesocycle: Mesocycle = {
    id: 1,
    name: 'Block',
    goal: 'Peak',
    week: 5,
    total_weeks: 5,
    deload_week: 5,
    rir_schedule: 'strength',
    created_at: '',
    updated_at: '',
  };
  useDomainStore.setState({ mesocycle });

  const { getByText } = await render(<PreferencesSection onBack={() => {}} />);
  expect(getByText('Strength — Week 5: RIR 4')).toBeTruthy();
});
