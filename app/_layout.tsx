import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import 'react-native-gesture-handler';
import 'react-native-reanimated';

import { ErrorState, LoadingState } from '@/components/feedback';
import { useAppBootstrap } from '@/hooks/useAppBootstrap';
import { AppProviders } from '@/providers';
import { useAuthStore } from '@/store';
import { colors, useTheme } from '@/theme';

export { ErrorBoundary } from 'expo-router';

export const unstable_settings = {
  anchor: '(tabs)',
};

SplashScreen.preventAutoHideAsync();

function RootNavigator() {
  const { isReady, isBooting, error, retry } = useAppBootstrap();
  const hydrateAuth = useAuthStore((s) => s.hydrate);
  const authStatus = useAuthStore((s) => s.status);

  useEffect(() => {
    if (isReady) {
      void hydrateAuth();
    }
  }, [hydrateAuth, isReady]);

  useEffect(() => {
    if ((isReady && authStatus !== 'idle' && authStatus !== 'loading') || error) {
      SplashScreen.hideAsync();
    }
  }, [isReady, authStatus, error]);

  if (error) {
    return (
      <ErrorState
        fullScreen
        title="Unable to start"
        message={error}
        onRetry={retry}
      />
    );
  }

  const booting = isBooting || !isReady || authStatus === 'idle' || authStatus === 'loading';

  const { isDark, colors: themeColors } = useTheme();

  return (
    <View style={[styles.root, { backgroundColor: themeColors.background }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      {/*
        Keep the root Stack mounted. Replacing it with LoadingState alone unregisters
        the navigator and surfaces unhandled ROUTE_NAMES_CHANGED on Expo Router SDK 58.
        Screen names follow alphabetical route order.
      */}
      <Stack
        screenOptions={{
          headerShadowVisible: false,
          headerTintColor: colors.primaryDark,
          headerStyle: { backgroundColor: colors.background },
          headerTitleStyle: { color: colors.textPrimary, fontWeight: '600' },
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="+not-found" options={{ title: 'Not found' }} />
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="design" options={{ headerShown: false }} />
        <Stack.Screen name="editor" options={{ headerShown: false }} />
        <Stack.Screen name="budget" options={{ headerShown: false }} />
        <Stack.Screen name="contractors" options={{ headerShown: false }} />
        <Stack.Screen name="estimates" options={{ headerShown: false }} />
        <Stack.Screen name="furniture" options={{ headerShown: false }} />
        <Stack.Screen name="guides" options={{ headerShown: false }} />
        <Stack.Screen name="house" options={{ headerShown: false }} />
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="materials" options={{ headerShown: false }} />
        <Stack.Screen name="mood-boards" options={{ headerShown: false }} />
        <Stack.Screen name="planner" options={{ headerShown: false }} />
        <Stack.Screen name="projects" options={{ headerShown: false }} />
        <Stack.Screen name="room" options={{ headerShown: false }} />
        <Stack.Screen name="settings" options={{ headerShown: false }} />
        <Stack.Screen name="studio" options={{ headerShown: false }} />
        <Stack.Screen name="subscription" options={{ headerShown: false }} />
      </Stack>

      {booting ? (
        <View style={styles.overlay}>
          <LoadingState fullScreen message="Starting AIHomeDecoration…" />
        </View>
      ) : null}
    </View>
  );
}

export default function RootLayout() {
  return (
    <AppProviders>
      <RootNavigator />
    </AppProviders>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  overlay: {
    ...StyleSheet.absoluteFill,
    zIndex: 50,
    backgroundColor: colors.background,
  },
});
