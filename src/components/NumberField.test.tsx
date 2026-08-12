import { fireEvent, render } from '@testing-library/react-native';
import { NumberField } from './NumberField';

test('renders the current numeric value as text', async () => {
  const { getByDisplayValue } = await render(<NumberField value={60} onChangeValue={() => {}} />);
  expect(getByDisplayValue('60')).toBeTruthy();
});

test('renders an empty input when value is null', async () => {
  const { getByPlaceholderText } = await render(<NumberField value={null} onChangeValue={() => {}} placeholder="kg" />);
  expect(getByPlaceholderText('kg').props.value).toBe('');
});

test('parses typed text back into a number', async () => {
  const onChangeValue = jest.fn();
  const { getByPlaceholderText } = await render(<NumberField value={null} onChangeValue={onChangeValue} placeholder="kg" />);
  await fireEvent.changeText(getByPlaceholderText('kg'), '62.5');
  expect(onChangeValue).toHaveBeenCalledWith(62.5);
});

test('treats cleared or non-numeric text as null, not zero', async () => {
  const onChangeValue = jest.fn();
  const { getByPlaceholderText } = await render(<NumberField value={10} onChangeValue={onChangeValue} placeholder="kg" />);

  await fireEvent.changeText(getByPlaceholderText('kg'), '');
  expect(onChangeValue).toHaveBeenLastCalledWith(null);

  await fireEvent.changeText(getByPlaceholderText('kg'), 'abc');
  expect(onChangeValue).toHaveBeenLastCalledWith(null);
});
