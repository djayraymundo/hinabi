import { AlegreyaSans_400Regular } from '@expo-google-fonts/alegreya-sans/400Regular';
import { AlegreyaSans_500Medium } from '@expo-google-fonts/alegreya-sans/500Medium';
import { AlegreyaSans_700Bold } from '@expo-google-fonts/alegreya-sans/700Bold';
import { ShantellSans_400Regular } from '@expo-google-fonts/shantell-sans/400Regular';
import { ShantellSans_500Medium } from '@expo-google-fonts/shantell-sans/500Medium';
import { ShantellSans_700Bold } from '@expo-google-fonts/shantell-sans/700Bold';
import { useFonts } from 'expo-font';
import { Stack, type ErrorBoundaryProps } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { PlannerDataProvider } from '@/data/planner-data';
import { BillsProvider } from '@/features/bills/use-bills';
import { ProfileProvider, useSavedProfile } from '@/features/settings/use-profile';
import { DaysProvider } from '@/features/today/use-days';
import { OpenFailed } from '@/features/welcome/open-failed';
import { PlannerCover } from '@/features/welcome/planner-cover';
import { t } from '@/i18n';
import { colors, fonts } from '@/theme';

SplashScreen.preventAutoHideAsync();

/** Shown instead of a crash when the planner cannot be opened or read. Trying again changes no data. */
export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  return <OpenFailed error={error} onRetry={retry} />;
}

export default function RootLayout() {
  const [loaded, error] = useFonts({
    AlegreyaSans_400Regular,
    AlegreyaSans_500Medium,
    AlegreyaSans_700Bold,
    ShantellSans_400Regular,
    ShantellSans_500Medium,
    ShantellSans_700Bold,
  });
  const saved = useSavedProfile();
  // If a font fails, open anyway with the system font.
  const ready = (loaded || error !== null) && saved !== null;

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StatusBar style="dark" />
      <ProfileProvider saved={saved}>
        <PlannerDataProvider>
          <BillsProvider>
            <DaysProvider>
              <PlannerCover>
                <Stack
                  screenOptions={{
                    headerStyle: { backgroundColor: colors.straw },
                    headerTintColor: colors.talong,
                    headerTitleStyle: { fontFamily: fonts.handBold },
                    headerShadowVisible: false,
                    contentStyle: { backgroundColor: colors.straw },
                  }}
                >
                  <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                  <Stack.Screen name="settings" options={{ title: t.settings }} />
                </Stack>
              </PlannerCover>
            </DaysProvider>
          </BillsProvider>
        </PlannerDataProvider>
      </ProfileProvider>
    </GestureHandlerRootView>
  );
}
