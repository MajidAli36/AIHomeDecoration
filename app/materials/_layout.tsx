import { Stack } from 'expo-router';

import { colors } from '@/theme';

export default function MaterialsLayout() {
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
      <Stack.Screen name="index" options={{ title: 'Materials' }} />
      <Stack.Screen name="[id]" options={{ title: 'Material details' }} />
    </Stack>
  );
}
