import { fireEvent, render } from '@testing-library/react-native';
import { TextField } from './TextField';

test('renders an optional label', async () => {
  const { getByText } = await render(<TextField label="Name" placeholder="Push Day A" />);
  expect(getByText('Name')).toBeTruthy();
});

test('omits the label when none is given', async () => {
  const { queryByText } = await render(<TextField placeholder="Push Day A" />);
  expect(queryByText('Name')).toBeNull();
});

test('forwards text input changes', async () => {
  const onChangeText = jest.fn();
  const { getByPlaceholderText } = await render(<TextField placeholder="Push Day A" onChangeText={onChangeText} />);
  await fireEvent.changeText(getByPlaceholderText('Push Day A'), 'Legs');
  expect(onChangeText).toHaveBeenCalledWith('Legs');
});
