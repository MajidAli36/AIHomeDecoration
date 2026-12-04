import { Stack } from 'expo-router';

import { FeatureRedirect } from '@/components';
import { colors } from '@/theme';

export default function PlannerLayout() {
  return (
    <FeatureRedirect feature="planner">
      <Stack
        screenOptions={{
          headerShadowVisible: false,
          headerTintColor: colors.primaryDark,
          headerStyle: { backgroundColor: colors.background },
          headerTitleStyle: { color: colors.textPrimary, fontWeight: '600' },
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="index" options={{ title: 'Planner' }} />
        <Stack.Screen name="[projectId]" options={{ title: 'Project checklist' }} />
      </Stack>
    </FeatureRedirect>
  );
}
