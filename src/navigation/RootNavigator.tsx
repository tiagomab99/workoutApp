import { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { OverlayHost } from '../sheets/OverlayHost';
import { useDomainStore } from '../store/domainStore';
import { BottomTabNavigator } from './BottomTabNavigator';
import { navigationRef } from './navigationRef';

// App root: NavigationContainer -> BottomTabNavigator, with OverlayHost
// mounted as a sibling outside the tab navigator (Plan.md §5) so sheets sit
// above the tab bar regardless of the active tab. Sheets use RN's Modal,
// which renders to its own native layer, so no absolute positioning is
// needed here for that to hold.
export function RootNavigator() {
  const loadInitialData = useDomainStore((state) => state.loadInitialData);

  // The one justified effect for the whole app: kick off the initial SQLite
  // read exactly once, here, so every screen below can just read
  // domainStore's already-loaded state instead of each running its own
  // fetch-on-mount effect (docs/coding-standards.md — avoid effects except
  // where there's no declarative alternative, which an async DB read isn't).
  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <NavigationContainer ref={navigationRef}>
          <BottomTabNavigator />
          <OverlayHost />
        </NavigationContainer>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
