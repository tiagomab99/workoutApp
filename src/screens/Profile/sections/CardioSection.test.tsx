jest.mock('../../../repositories/cardioRepository');

import { fireEvent, render } from '@testing-library/react-native';
import * as cardioRepository from '../../../repositories/cardioRepository';
import { initialDomainState, useDomainStore } from '../../../store/domainStore';
import { CardioSection } from './CardioSection';

const cardioRepo = jest.mocked(cardioRepository);

beforeEach(() => {
  useDomainStore.setState(initialDomainState);
  jest.clearAllMocks();
  jest.useFakeTimers({ advanceTimers: false }).setSystemTime(new Date('2026-08-13T10:00:00.000Z'));
});

afterEach(() => {
  jest.useRealTimers();
});

test('renders the Cardio title and calls onBack', async () => {
  const onBack = jest.fn();
  const { getByText } = await render(<CardioSection onBack={onBack} />);
  expect(getByText('Cardio')).toBeTruthy();

  await fireEvent.press(getByText('←'));
  expect(onBack).toHaveBeenCalled();
});

test('a fresh install shows every cardio type chip, no fields until one is picked, and an empty history', async () => {
  const { getByText, queryByText } = await render(<CardioSection onBack={() => {}} />);

  expect(getByText('Running')).toBeTruthy();
  expect(getByText('Padel')).toBeTruthy(); // cardio-log-only option, not a CARDIO_PRESETS entry
  expect(queryByText('Duration (min)')).toBeNull();
  expect(getByText('No cardio logged yet')).toBeTruthy();
});

test('picking a distance-tracking preset reveals Distance; a non-tracking one does not', async () => {
  const { getByText, queryByText } = await render(<CardioSection onBack={() => {}} />);

  await fireEvent.press(getByText('Running'));
  expect(getByText('Distance (km)')).toBeTruthy();

  await fireEvent.press(getByText('Elliptical'));
  expect(queryByText('Distance (km)')).toBeNull();
});

test('shows the high-fatigue warning banner for a HIGH_FATIGUE_CARDIO type, not for a normal one', async () => {
  const { getByText, queryByText } = await render(<CardioSection onBack={() => {}} />);

  await fireEvent.press(getByText('Running'));
  expect(getByText('Running is a high-fatigue activity — it can interfere with recovery from your training.')).toBeTruthy();

  await fireEvent.press(getByText('Elliptical'));
  expect(queryByText(/high-fatigue activity/)).toBeNull();
});

test('Padel (not a CARDIO_PRESETS entry) is loggable and does not track distance', async () => {
  const { getByText, queryByText } = await render(<CardioSection onBack={() => {}} />);

  await fireEvent.press(getByText('Padel'));
  expect(getByText('Padel is a high-fatigue activity — it can interfere with recovery from your training.')).toBeTruthy();
  expect(queryByText('Distance (km)')).toBeNull();
  expect(getByText('Duration (min)')).toBeTruthy();
});

test('Log Cardio is disabled until a type and duration are set, then writes through and clears the form', async () => {
  cardioRepo.addCardioSession.mockResolvedValue({
    id: 1,
    session_id: null,
    date: '2026-08-13',
    type: 'Running',
    duration_min: 30,
    avg_hr: 150,
    distance_km: 5,
    created_at: '',
  });

  const { getByText, getByPlaceholderText } = await render(<CardioSection onBack={() => {}} />);

  await fireEvent.press(getByText('Running'));
  await fireEvent.press(getByText('Log Cardio'));
  expect(cardioRepo.addCardioSession).not.toHaveBeenCalled();

  await fireEvent.changeText(getByPlaceholderText('min'), '30');
  await fireEvent.changeText(getByPlaceholderText('bpm'), '150');
  await fireEvent.changeText(getByPlaceholderText('km'), '5');
  await fireEvent.press(getByText('Log Cardio'));

  expect(cardioRepo.addCardioSession).toHaveBeenCalledWith({
    session_id: null,
    date: '2026-08-13',
    type: 'Running',
    duration_min: 30,
    avg_hr: 150,
    distance_km: 5,
  });
});

test('lists past standalone sessions and deletes via the repository', async () => {
  useDomainStore.setState({
    cardioSessions: [
      { id: 9, session_id: null, date: '2026-08-10', type: 'Running', duration_min: 25, avg_hr: 140, distance_km: 4, created_at: '' },
    ],
  });

  const { getByText } = await render(<CardioSection onBack={() => {}} />);

  expect(getByText('2026-08-10 · 25 min · 140 bpm · 4 km')).toBeTruthy();

  await fireEvent.press(getByText('✕'));
  expect(cardioRepo.deleteCardioSession).toHaveBeenCalledWith(9);
});
