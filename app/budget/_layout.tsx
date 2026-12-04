import { Stack } from 'expo-router';

import { useTheme } from '@/theme';

export default function BudgetLayout() {
  const { colors } = useTheme();
  return (
    <Stack
      screenOptions={{
        headerShadowVisible: false,
        headerTintColor: colors.accent,
        headerStyle: { backgroundColor: colors.background },
        headerTitleStyle: { color: colors.textPrimary, fontWeight: '600' },
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="[projectId]" options={{ title: 'Budget' }} />
    </Stack>
  );
}
