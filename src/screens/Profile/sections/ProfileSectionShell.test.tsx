import { Text } from 'react-native';
import { fireEvent, render } from '@testing-library/react-native';
import { ProfileSectionShell } from './ProfileSectionShell';

test('renders the title and a placeholder body by default', async () => {
  const { getByText } = await render(<ProfileSectionShell title="Nutrition" onBack={() => {}} />);
  expect(getByText('Nutrition')).toBeTruthy();
  expect(getByText('Coming soon.')).toBeTruthy();
});

test('renders custom children instead of the placeholder when given', async () => {
  const { getByText, queryByText } = await render(
    <ProfileSectionShell title="Nutrition" onBack={() => {}}>
      <Text>Real content</Text>
    </ProfileSectionShell>
  );
  expect(getByText('Real content')).toBeTruthy();
  expect(queryByText('Coming soon.')).toBeNull();
});

test('fires onBack when the back arrow is pressed', async () => {
  const onBack = jest.fn();
  const { getByText } = await render(<ProfileSectionShell title="Nutrition" onBack={onBack} />);
  await fireEvent.press(getByText('←'));
  expect(onBack).toHaveBeenCalledTimes(1);
});
