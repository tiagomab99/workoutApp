import { NavigationContainer } from '@react-navigation/native';
import { render } from '@testing-library/react-native';
import { TrainStackNavigator } from './TrainStackNavigator';

test('starts at Train Home', async () => {
  const { getByText } = await render(
    <NavigationContainer>
      <TrainStackNavigator />
    </NavigationContainer>
  );
  expect(getByText('Train')).toBeTruthy();
});
