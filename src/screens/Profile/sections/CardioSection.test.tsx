import { render } from '@testing-library/react-native';
import { CardioSection } from './CardioSection';

test('renders the Cardio title', async () => {
  const { getByText } = await render(<CardioSection onBack={() => {}} />);
  expect(getByText('Cardio')).toBeTruthy();
});
