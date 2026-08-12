import { render } from '@testing-library/react-native';
import { NutritionSection } from './NutritionSection';

test('renders the Nutrition title', async () => {
  const { getByText } = await render(<NutritionSection onBack={() => {}} />);
  expect(getByText('Nutrition')).toBeTruthy();
});
