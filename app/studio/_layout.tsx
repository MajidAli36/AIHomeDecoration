import { Stack } from 'expo-router';

import { FeatureRedirect } from '@/components';
import { colors } from '@/theme';

export default function StudioStackLayout() {
  return (
    <FeatureRedirect feature="propertyStudio">
      <Stack
        screenOptions={{
          headerShadowVisible: false,
          headerTintColor: colors.primaryDark,
          headerStyle: { backgroundColor: colors.background },
          headerTitleStyle: { color: colors.textPrimary, fontWeight: '600' },
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="category/[id]" options={{ title: 'Industry studio' }} />
        <Stack.Screen name="create" options={{ title: 'Create property' }} />
        <Stack.Screen name="development/[id]" options={{ title: 'Development' }} />
        <Stack.Screen name="ai-concepts" options={{ title: 'AI Design Assistant' }} />
      </Stack>
    </FeatureRedirect>
  );
}
