import { Stack } from 'expo-router';

import { FeatureRedirect } from '@/components';
import { colors } from '@/theme';

export default function GuidesLayout() {
  return (
    <FeatureRedirect feature="guides">
      <Stack
        screenOptions={{
          headerShadowVisible: false,
          headerTintColor: colors.primaryDark,
          headerStyle: { backgroundColor: colors.background },
          headerTitleStyle: { color: colors.textPrimary, fontWeight: '600' },
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="index" options={{ title: 'Guides' }} />
        <Stack.Screen name="[id]" options={{ title: 'Article' }} />
      </Stack>
    </FeatureRedirect>
  );
}
