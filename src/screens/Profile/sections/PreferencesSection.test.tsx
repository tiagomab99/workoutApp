import { render } from '@testing-library/react-native';
import { PreferencesSection } from './PreferencesSection';

test('renders the Preferences title', async () => {
  const { getByText } = await render(<PreferencesSection onBack={() => {}} />);
  expect(getByText('Preferences')).toBeTruthy();
});
