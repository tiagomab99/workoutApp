jest.mock('../../../repositories/bodyweightRepository');

import { fireEvent, render } from '@testing-library/react-native';
import * as bodyweightRepository from '../../../repositories/bodyweightRepository';
import { initialDomainState, useDomainStore } from '../../../store/domainStore';
import { BodyWeightSection } from './BodyWeightSection';

const bodyweightRepo = jest.mocked(bodyweightRepository);

beforeEach(() => {
  useDomainStore.setState(initialDomainState);
  jest.clearAllMocks();
});

test('renders the Body Weight title and calls onBack', async () => {
  const onBack = jest.fn();
  const { getByText } = await render(<BodyWeightSection onBack={onBack} />);
  expect(getByText('Body Weight')).toBeTruthy();

  await fireEvent.press(getByText('←'));
  expect(onBack).toHaveBeenCalled();
});

test('a fresh install shows the empty states from Plan.md §12\'s smoke test', async () => {
  const { getByText } = await render(<BodyWeightSection onBack={() => {}} />);
  expect(getByText('Log first weigh-in →')).toBeTruthy();
  expect(getByText('No entries yet')).toBeTruthy();
});

test('shows latest/7-day-avg/vs-7-days-ago stats and lists every entry once data exists', async () => {
  useDomainStore.setState({
    bodyweightEntries: [
      { id: 2, weight: 81, date: '2026-08-12', created_at: '' },
      { id: 1, weight: 80, date: '2026-08-01', created_at: '' },
    ],
  });

  const { getByText, queryByText } = await render(<BodyWeightSection onBack={() => {}} />);

  expect(getByText('81.0 kg')).toBeTruthy(); // Latest
  expect(getByText('+1.0 kg')).toBeTruthy(); // vs 7 days ago (81 - 80, >=7 days apart)
  expect(getByText('2026-08-12')).toBeTruthy();
  expect(getByText('2026-08-01')).toBeTruthy();
  expect(queryByText('No entries yet')).toBeNull();
});

test('Log Weight is disabled until a weight is entered, then writes through with today\'s date', async () => {
  bodyweightRepo.addBodyweightEntry.mockResolvedValue({ id: 1, weight: 82, date: '2026-08-13', created_at: '' });
  jest.useFakeTimers({ advanceTimers: false }).setSystemTime(new Date('2026-08-13T10:00:00.000Z'));

  const { getByText, getByPlaceholderText } = await render(<BodyWeightSection onBack={() => {}} />);

  await fireEvent.press(getByText('Log Weight'));
  expect(bodyweightRepo.addBodyweightEntry).not.toHaveBeenCalled();

  await fireEvent.changeText(getByPlaceholderText('kg'), '82');
  await fireEvent.press(getByText('Log Weight'));

  expect(bodyweightRepo.addBodyweightEntry).toHaveBeenCalledWith(82, '2026-08-13');
  jest.useRealTimers();
});

test('tapping two entries shows the compare delta between them; deleting removes an entry', async () => {
  useDomainStore.setState({
    bodyweightEntries: [
      { id: 2, weight: 81, date: '2026-08-12', created_at: '' },
      { id: 1, weight: 80, date: '2026-08-01', created_at: '' },
    ],
  });

  const { getByText, getAllByText } = await render(<BodyWeightSection onBack={() => {}} />);

  await fireEvent.press(getByText('2026-08-01'));
  await fireEvent.press(getByText('2026-08-12'));

  expect(getByText('2026-08-01 → 2026-08-12: +1.0 kg')).toBeTruthy();

  await fireEvent.press(getAllByText('✕')[0]);
  expect(bodyweightRepo.deleteBodyweightEntry).toHaveBeenCalledWith(2);
});
