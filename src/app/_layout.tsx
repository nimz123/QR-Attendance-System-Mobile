import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { Inter_700Bold } from '@expo-google-fonts/inter/700Bold';
import { JetBrainsMono_700Bold } from '@expo-google-fonts/jetbrains-mono/700Bold';
import { SpaceGrotesk_700Bold } from '@expo-google-fonts/space-grotesk/700Bold';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { TabletProvider, useTablet } from '@/tablet/tablet-context';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    Inter_400Regular,
    Inter_600SemiBold,
    Inter_700Bold,
    JetBrainsMono_700Bold,
    SpaceGrotesk_700Bold,
  });

  if (!loaded && !error) return null;

  return (
    <TabletProvider>
      <StatusBar style="light" />
      <Navigator />
    </TabletProvider>
  );
}

function Navigator() {
  const { status } = useTablet();

  useEffect(() => {
    if (status !== 'loading') SplashScreen.hideAsync();
  }, [status]);

  if (status === 'loading') return null;

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      {/* Removed from history as soon as the tablet has no teacher. */}
      <Stack.Protected guard={status === 'ready'}>
        <Stack.Screen name="check-in" options={{ gestureEnabled: false }} />
        <Stack.Screen name="schedule" />
      </Stack.Protected>
    </Stack>
  );
}
