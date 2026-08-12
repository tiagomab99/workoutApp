import { fireEvent, render } from '@testing-library/react-native';
import { Stepper } from './Stepper';

test('renders the current value', async () => {
  const { getByText } = await render(<Stepper value={10} onIncrement={() => {}} onDecrement={() => {}} />);
  expect(getByText('10')).toBeTruthy();
});

test('fires onIncrement and onDecrement', async () => {
  const onIncrement = jest.fn();
  const onDecrement = jest.fn();
  const { getByText } = await render(<Stepper value={10} onIncrement={onIncrement} onDecrement={onDecrement} />);
  await fireEvent.press(getByText('+'));
  await fireEvent.press(getByText('−'));
  expect(onIncrement).toHaveBeenCalledTimes(1);
  expect(onDecrement).toHaveBeenCalledTimes(1);
});

test('does not fire onDecrement when disabled', async () => {
  const onDecrement = jest.fn();
  const { getByText } = await render(
    <Stepper value={0} onIncrement={() => {}} onDecrement={onDecrement} disabledDecrement />
  );
  await fireEvent.press(getByText('−'));
  expect(onDecrement).not.toHaveBeenCalled();
});
