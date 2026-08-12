import { render } from '@testing-library/react-native';
import { ProgressScreen } from './ProgressScreen';

test('renders the Progress placeholder', async () => {
  const { getByText } = await render(<ProgressScreen />);
  expect(getByText('Progress')).toBeTruthy();
});
