import { Stack } from 'expo-router';

import { FeatureRedirect } from '@/components';
import { colors } from '@/theme';

export default function EditorLayout() {
  return (
    <FeatureRedirect feature="roomViewer3D">
      <Stack
        screenOptions={{
          headerShadowVisible: false,
          headerTintColor: colors.primaryDark,
          headerStyle: { backgroundColor: colors.background },
          headerTitleStyle: { color: colors.textPrimary, fontWeight: '600' },
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="index" options={{ title: '3D Room Viewer', headerShown: false }} />
        <Stack.Screen name="wall-studio" options={{ title: 'Wall studio' }} />
        <Stack.Screen name="fixtures" options={{ title: 'Wall fixtures' }} />
        <Stack.Screen name="wall-editor" options={{ title: 'Walls' }} />
        <Stack.Screen name="floor-editor" options={{ title: 'Floor' }} />
        <Stack.Screen name="ceiling-editor" options={{ title: 'Ceiling' }} />
        <Stack.Screen name="furniture-placement" options={{ title: 'Furniture' }} />
        <Stack.Screen name="lighting-editor" options={{ title: 'Lighting' }} />
        <Stack.Screen name="material-selector" options={{ title: 'Materials' }} />
      </Stack>
    </FeatureRedirect>
  );
}
