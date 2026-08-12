// react-native-safe-area-context ships its own jest mock (real native
// insets never arrive in the JS test environment, so without this,
// components gated on useSafeAreaInsets()/SafeAreaProvider never render
// their children — see RootNavigator.test.tsx). The mock file itself only
// has a default export bundling everything (SafeAreaProvider, hooks, etc.)
// — `.default` is required so those come through as named exports under
// Babel's ESM interop, matching how consumers (e.g. react-navigation) import
// them from the real module.
jest.mock('react-native-safe-area-context', () => require('react-native-safe-area-context/jest/mock').default);
