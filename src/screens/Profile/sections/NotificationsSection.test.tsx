import { fireEvent, render } from '@testing-library/react-native';
import { initialDomainState, useDomainStore } from '../../../store/domainStore';
import { NotificationsSection } from './NotificationsSection';

beforeEach(() => {
  useDomainStore.setState(initialDomainState);
  jest.useFakeTimers({ advanceTimers: false }).setSystemTime(new Date('2026-08-13T10:00:00.000Z'));
});

afterEach(() => {
  jest.useRealTimers();
});

test('renders the Notifications title and calls onBack', async () => {
  const onBack = jest.fn();
  const { getByText } = await render(<NotificationsSection onBack={onBack} />);
  expect(getByText('Notifications')).toBeTruthy();

  await fireEvent.press(getByText('←'));
  expect(onBack).toHaveBeenCalled();
});

test('a fresh install (no sessions, no bodyweight) shows the "not yet" copy for all three rows', async () => {
  const { getByText } = await render(<NotificationsSection onBack={() => {}} />);

  expect(getByText('No workout logged today yet')).toBeTruthy();
  expect(getByText('Log your first weigh-in')).toBeTruthy();
  expect(getByText('No workouts logged yet')).toBeTruthy();
});

test('shows "Logged today" once a session with today\'s date exists', async () => {
  useDomainStore.setState({
    recentSessions: [{ id: 1, date: '2026-08-13', template_id: null, total_sets: 10, avg_rir: 2, duration_min: 40, auto_reg_delta: 0, created_at: '' }],
  });

  const { getByText } = await render(<NotificationsSection onBack={() => {}} />);
  expect(getByText('Logged today')).toBeTruthy();
  expect(getByText('On track — keep it up')).toBeTruthy();
});

test('flags the workout reminder once 2+ days have passed since the last session', async () => {
  useDomainStore.setState({
    recentSessions: [{ id: 1, date: '2026-08-11', template_id: null, total_sets: 10, avg_rir: 2, duration_min: 40, auto_reg_delta: 0, created_at: '' }],
  });

  const { getByText } = await render(<NotificationsSection onBack={() => {}} />);
  expect(getByText("2 days since your last session — you're due")).toBeTruthy();
});

test('flags the weigh-in reminder once 7+ days have passed since the last entry', async () => {
  useDomainStore.setState({ bodyweightEntries: [{ id: 1, weight: 80, date: '2026-08-06', created_at: '' }] });

  const { getByText } = await render(<NotificationsSection onBack={() => {}} />);
  expect(getByText('Last logged 7 days ago — time for a new one')).toBeTruthy();
});

test('does not flag the weigh-in reminder for a recent entry (under 7 days)', async () => {
  useDomainStore.setState({ bodyweightEntries: [{ id: 1, weight: 80, date: '2026-08-10', created_at: '' }] });

  const { getByText } = await render(<NotificationsSection onBack={() => {}} />);
  expect(getByText('Last logged 3 days ago')).toBeTruthy();
});
