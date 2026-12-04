import { Stack } from 'expo-router';

import { colors } from '@/theme';

export default function DesignLayout() {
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
      <Stack.Screen name="style/[id]" options={{ title: 'Style' }} />
      <Stack.Screen name="ai-intro" options={{ title: 'AI design' }} />
      <Stack.Screen name="ai-generate" options={{ title: 'Generate' }} />
      <Stack.Screen name="ai-result" options={{ title: 'Result' }} />
      <Stack.Screen name="comparison/[id]" options={{ title: 'Compare' }} />
    </Stack>
  );
}
