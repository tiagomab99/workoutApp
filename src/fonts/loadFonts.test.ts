import { renderHook } from '@testing-library/react-native';

// jest.mock factories may only reference variables named with a `mock`
// prefix (Jest's hoisting rule) — hence the naming here, not stylistic.
const mockPreventAutoHideAsync = jest.fn();
let mockUseFonts: jest.Mock;

jest.mock('expo-splash-screen', () => ({
  preventAutoHideAsync: (...args: unknown[]) => mockPreventAutoHideAsync(...args),
}));
jest.mock('@expo-google-fonts/archivo', () => ({
  useFonts: (...args: unknown[]) => mockUseFonts(...args),
  Archivo_400Regular: 'Archivo_400Regular',
  Archivo_600SemiBold: 'Archivo_600SemiBold',
  Archivo_800ExtraBold: 'Archivo_800ExtraBold',
}));

beforeEach(() => {
  jest.resetModules();
  mockPreventAutoHideAsync.mockClear();
  mockUseFonts = jest.fn(() => [false]);
});

test('keeps the splash screen up as soon as the module loads', () => {
  require('./loadFonts');
  expect(mockPreventAutoHideAsync).toHaveBeenCalledTimes(1);
});

test('requests all three Archivo weights', async () => {
  const { useAppFonts } = require('./loadFonts');
  await renderHook(() => useAppFonts());
  expect(mockUseFonts).toHaveBeenCalledWith({
    Archivo_400Regular: 'Archivo_400Regular',
    Archivo_600SemiBold: 'Archivo_600SemiBold',
    Archivo_800ExtraBold: 'Archivo_800ExtraBold',
  });
});

test('reflects whether fonts have finished loading', async () => {
  mockUseFonts = jest.fn(() => [true]);
  const { useAppFonts } = require('./loadFonts');
  const { result } = await renderHook(() => useAppFonts());
  expect(result.current).toBe(true);
});
