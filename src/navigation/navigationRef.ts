import { createNavigationContainerRef } from '@react-navigation/native';
import type { RootTabParamList } from './types';

// For navigating without a navigation prop (React Navigation's documented
// pattern for this) — needed by CheckinSheet, which is always-mounted in
// OverlayHost (Plan.md §9) as a sibling of BottomTabNavigator, not inside any
// Screen, so useNavigation() has no context to read there. RootNavigator
// attaches this to NavigationContainer's `ref`.
export const navigationRef = createNavigationContainerRef<RootTabParamList>();
