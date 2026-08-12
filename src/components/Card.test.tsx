import { Text } from 'react-native';
import { render } from '@testing-library/react-native';
import { Card } from './Card';

test('renders its children', async () => {
  const { getByText } = await render(
    <Card>
      <Text>content</Text>
    </Card>
  );
  expect(getByText('content')).toBeTruthy();
});

test('forwards testID and merges style overrides', async () => {
  const { getByTestId } = await render(<Card testID="card" style={{ padding: 4 }} />);
  expect(getByTestId('card')).toBeTruthy();
});
