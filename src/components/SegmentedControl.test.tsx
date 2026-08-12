import { fireEvent, render } from '@testing-library/react-native';
import { SegmentedControl } from './SegmentedControl';

const options = [
  { label: 'Analytics', value: 'analytics' as const },
  { label: 'Volume', value: 'volume' as const },
];

test('renders every option label', async () => {
  const { getByText } = await render(<SegmentedControl options={options} value="analytics" onChange={() => {}} />);
  expect(getByText('Analytics')).toBeTruthy();
  expect(getByText('Volume')).toBeTruthy();
});

test('calls onChange with the pressed option value', async () => {
  const onChange = jest.fn();
  const { getByText } = await render(<SegmentedControl options={options} value="analytics" onChange={onChange} />);
  await fireEvent.press(getByText('Volume'));
  expect(onChange).toHaveBeenCalledWith('volume');
});
