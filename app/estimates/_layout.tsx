import { Stack } from 'expo-router';

import { colors } from '@/theme';

export default function EstimatesLayout() {
  return (
    <Stack
      screenOptions={{
        headerShadowVisible: false,
        headerTintColor: colors.primaryDark,
        headerStyle: { backgroundColor: colors.background },
        headerTitleStyle: { color: colors.textPrimary, fontWeight: '600' },
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="index" options={{ title: 'Estimates' }} />
      <Stack.Screen name="create" options={{ title: 'New estimate' }} />
      <Stack.Screen name="[id]" options={{ title: 'Estimate report' }} />
      <Stack.Screen name="materials" options={{ title: 'Material lines' }} />
      <Stack.Screen name="labor" options={{ title: 'Labour lines' }} />
    </Stack>
  );
}
