import { fireEvent, render } from '@testing-library/react-native';
import { ProfileMenuSection } from './ProfileMenuSection';

test('renders every section as a menu row', async () => {
  const { getByText } = await render(<ProfileMenuSection onSelectSection={() => {}} />);
  ['Nutrition', 'Body Weight', 'Cardio', 'Notifications', 'Preferences'].forEach((label) => {
    expect(getByText(label)).toBeTruthy();
  });
});

test('pressing a row selects that section', async () => {
  const onSelectSection = jest.fn();
  const { getByText } = await render(<ProfileMenuSection onSelectSection={onSelectSection} />);
  await fireEvent.press(getByText('Cardio'));
  expect(onSelectSection).toHaveBeenCalledWith('cardio');
});
