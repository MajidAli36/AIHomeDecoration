import { Redirect, Stack, useSegments } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { LoadingState } from '@/components';
import { routes } from '@/constants/routes';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { colors } from '@/theme';

/**
 * Always keep the auth Stack mounted. Swapping the whole tree for Redirect/Loading
 * unregisters the navigator and triggers unhandled ROUTE_NAMES_CHANGED (SDK 58).
 * Stack.Screen names follow alphabetical file order to avoid route-name churn.
 */
export default function AuthLayout() {
  const { isLoading, isAuthenticated, needsProfileSetup } = useRequireAuth();
  const segmentList = useSegments() as string[];
  const onProfileSetup = segmentList.includes('profile-setup');
  const onCeoWelcome = segmentList.includes('ceo-welcome');

  return (
    <View style={styles.root}>
      <Stack
        screenOptions={{
          headerShadowVisible: false,
          headerTintColor: colors.primaryDark,
          headerStyle: { backgroundColor: colors.background },
          headerTitleStyle: { color: colors.textPrimary, fontWeight: '600' },
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen
          name="ceo-welcome"
          options={{ title: 'Welcome', headerBackVisible: false }}
        />
        <Stack.Screen name="forgot-password" options={{ title: 'Reset password' }} />
        <Stack.Screen name="login" options={{ title: 'Sign in' }} />
        <Stack.Screen name="onboarding" options={{ headerShown: false }} />
        <Stack.Screen name="phone-login" options={{ title: 'Phone sign-in' }} />
        <Stack.Screen name="planning-intent" options={{ title: 'Your plan' }} />
        <Stack.Screen
          name="profile-setup"
          options={{ title: 'Profile setup', headerBackVisible: false }}
        />
        <Stack.Screen name="register" options={{ title: 'Create account' }} />
        <Stack.Screen name="terms" options={{ title: 'Terms' }} />
        <Stack.Screen name="verify-otp" options={{ title: 'Verify code' }} />
        <Stack.Screen name="welcome" options={{ headerShown: false }} />
      </Stack>

      {isLoading ? (
        <View style={styles.overlay}>
          <LoadingState fullScreen message="Checking session…" />
        </View>
      ) : null}

      {!isLoading && isAuthenticated && !needsProfileSetup ? (
        <Redirect href={routes.tabs} />
      ) : null}

      {!isLoading &&
      isAuthenticated &&
      needsProfileSetup &&
      !onProfileSetup &&
      !onCeoWelcome ? (
        <Redirect href={routes.profileSetup} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  overlay: {
    ...StyleSheet.absoluteFill,
    zIndex: 20,
    backgroundColor: colors.background,
  },
});
