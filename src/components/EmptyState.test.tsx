import { fireEvent, render } from '@testing-library/react-native';
import { EmptyState } from './EmptyState';

test('renders the message', async () => {
  const { getByText } = await render(<EmptyState message="No workouts logged yet" />);
  expect(getByText('No workouts logged yet')).toBeTruthy();
});

test('omits the action when no handler is given', async () => {
  const { queryByText } = await render(<EmptyState message="No workouts logged yet" actionLabel="Log first weigh-in →" />);
  expect(queryByText('Log first weigh-in →')).toBeNull();
});

test('fires onAction when the action is pressed', async () => {
  const onAction = jest.fn();
  const { getByText } = await render(
    <EmptyState message="No workouts logged yet" actionLabel="Log first weigh-in →" onAction={onAction} />
  );
  await fireEvent.press(getByText('Log first weigh-in →'));
  expect(onAction).toHaveBeenCalledTimes(1);
});
