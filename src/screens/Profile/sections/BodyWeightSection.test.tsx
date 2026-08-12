import { render } from '@testing-library/react-native';
import { BodyWeightSection } from './BodyWeightSection';

test('renders the Body Weight title', async () => {
  const { getByText } = await render(<BodyWeightSection onBack={() => {}} />);
  expect(getByText('Body Weight')).toBeTruthy();
});
