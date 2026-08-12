import { Archivo_400Regular, Archivo_600SemiBold, Archivo_800ExtraBold, useFonts } from '@expo-google-fonts/archivo';
import * as SplashScreen from 'expo-splash-screen';

// Keep the native splash screen up until Archivo is loaded, so the app never
// flashes system-font text (Plan.md §7). Must run at module scope, before
// the first render, so call this file's side effect early (import it from App.tsx).
SplashScreen.preventAutoHideAsync();

export function useAppFonts(): boolean {
  const [fontsLoaded] = useFonts({
    Archivo_400Regular,
    Archivo_600SemiBold,
    Archivo_800ExtraBold,
  });
  return fontsLoaded;
}
