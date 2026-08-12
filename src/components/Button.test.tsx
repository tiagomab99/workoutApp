import { fireEvent, render } from '@testing-library/react-native';
import { Button } from './Button';

test('renders the label and fires onPress', async () => {
  const onPress = jest.fn();
  const { getByText } = await render(<Button label="Save" onPress={onPress} />);
  await fireEvent.press(getByText('Save'));
  expect(onPress).toHaveBeenCalledTimes(1);
});

test('does not fire onPress when disabled', async () => {
  const onPress = jest.fn();
  const { getByText } = await render(<Button label="Save" onPress={onPress} disabled />);
  await fireEvent.press(getByText('Save'));
  expect(onPress).not.toHaveBeenCalled();
});
