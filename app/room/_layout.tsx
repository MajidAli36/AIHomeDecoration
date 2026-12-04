import { Stack } from 'expo-router';

import { colors } from '@/theme';

export default function RoomLayout() {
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
      <Stack.Screen name="create" options={{ title: 'Add room' }} />
      <Stack.Screen name="[id]" options={{ title: 'Room' }} />
      <Stack.Screen name="upload" options={{ title: 'Room photos' }} />
      <Stack.Screen name="scan-intro" options={{ title: 'Room scan' }} />
      <Stack.Screen name="scan-camera" options={{ title: 'Scanning' }} />
      <Stack.Screen name="scan-result" options={{ title: 'Scan result' }} />
      <Stack.Screen name="measurements" options={{ title: 'Measurements' }} />
    </Stack>
  );
}
