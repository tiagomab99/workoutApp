import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ActiveWorkoutScreen } from '../screens/Train/ActiveWorkoutScreen';
import { SummaryScreen } from '../screens/Train/SummaryScreen';
import { TemplatesScreen } from '../screens/Train/TemplatesScreen';
import { TrainHomeScreen } from '../screens/Train/TrainHomeScreen';
import type { TrainStackParamList } from './types';

const Stack = createNativeStackNavigator<TrainStackParamList>();

// Real native-stack pushes (Plan.md §5) — TrainHome -> Templates and
// TrainHome -> ActiveWorkout -> Summary — so Android's back-gesture works
// without any custom handling. Screens draw their own titles/back arrows,
// so the native header is unused.
export function TrainStackNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="TrainHome" component={TrainHomeScreen} />
      <Stack.Screen name="Templates" component={TemplatesScreen} />
      <Stack.Screen name="ActiveWorkout" component={ActiveWorkoutScreen} />
      <Stack.Screen name="Summary" component={SummaryScreen} />
    </Stack.Navigator>
  );
}
