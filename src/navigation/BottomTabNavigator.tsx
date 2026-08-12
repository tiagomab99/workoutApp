import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import {
  TabDashboardIcon,
  TabNutritionIcon,
  TabProfileIcon,
  TabProgressIcon,
  TabTrainIcon,
} from '../components/icons';
import { DashboardScreen } from '../screens/Dashboard/DashboardScreen';
import { ProfileScreen } from '../screens/Profile/ProfileScreen';
import { ProgressScreen } from '../screens/Progress/ProgressScreen';
import { useUiStore } from '../store/uiStore';
import { colors } from '../theme/tokens';
import { TrainStackNavigator } from './TrainStackNavigator';
import type { RootTabParamList } from './types';

const Tab = createBottomTabNavigator<RootTabParamList>();

// Never actually shown — react-navigation requires a real component per
// route, but the Nutrition tab's tabPress is always intercepted below.
function NutritionTabFallback() {
  return null;
}

// Icon-only tab bar (no text labels): screens are free to title themselves
// "Dashboard"/"Train"/"Progress"/"Profile" without colliding with a tab-bar
// label showing the same word. Tabs are targeted in tests via
// tabBarButtonTestID instead of label text.
export function BottomTabNavigator() {
  const goToProfileSection = useUiStore((state) => state.goToProfileSection);

  return (
    <Tab.Navigator screenOptions={{ headerShown: false, tabBarShowLabel: false }}>
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{
          tabBarButtonTestID: 'tab-dashboard',
          tabBarIcon: ({ focused }) => <TabDashboardIcon color={focused ? colors.accent : colors.textFaint} />,
        }}
      />
      <Tab.Screen
        name="Train"
        component={TrainStackNavigator}
        options={{
          tabBarButtonTestID: 'tab-train',
          tabBarIcon: ({ focused }) => <TabTrainIcon color={focused ? colors.accent : colors.textFaint} />,
        }}
      />
      <Tab.Screen
        name="Progress"
        component={ProgressScreen}
        options={{
          tabBarButtonTestID: 'tab-progress',
          tabBarIcon: ({ focused }) => <TabProgressIcon color={focused ? colors.accent : colors.textFaint} />,
        }}
      />
      <Tab.Screen
        name="Nutrition"
        component={NutritionTabFallback}
        options={{
          tabBarButtonTestID: 'tab-nutrition',
          tabBarIcon: ({ focused }) => <TabNutritionIcon color={focused ? colors.accent : colors.textFaint} />,
        }}
        listeners={({ navigation }) => ({
          tabPress: (event) => {
            event.preventDefault();
            goToProfileSection('nutrition', 'Nutrition');
            navigation.navigate('Profile');
          },
        })}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarButtonTestID: 'tab-profile',
          tabBarIcon: ({ focused }) => <TabProfileIcon color={focused ? colors.accent : colors.textFaint} />,
        }}
      />
    </Tab.Navigator>
  );
}
