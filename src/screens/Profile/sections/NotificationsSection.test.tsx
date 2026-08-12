import { render } from '@testing-library/react-native';
import { NotificationsSection } from './NotificationsSection';

test('renders the Notifications title', async () => {
  const { getByText } = await render(<NotificationsSection onBack={() => {}} />);
  expect(getByText('Notifications')).toBeTruthy();
});
