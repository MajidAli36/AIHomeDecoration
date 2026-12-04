import { Stack } from 'expo-router';

import { colors } from '@/theme';

export default function ProjectsLayout() {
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
      <Stack.Screen name="create" options={{ title: 'New project' }} />
      <Stack.Screen name="[id]" options={{ title: 'Project' }} />
      <Stack.Screen name="edit/[id]" options={{ title: 'Edit project' }} />
    </Stack>
  );
}
