import { Stack } from 'expo-router';

import { FeatureRedirect } from '@/components';
import { colors } from '@/theme';

export default function HouseLayout() {
  return (
    <FeatureRedirect feature="propertyViewer3D">
      <Stack
        screenOptions={{
          headerShadowVisible: false,
          headerTintColor: colors.primaryDark,
          headerStyle: { backgroundColor: colors.background },
          headerTitleStyle: { color: colors.textPrimary, fontWeight: '600' },
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="[id]" options={{ title: '3D Property Viewer' }} />
      </Stack>
    </FeatureRedirect>
  );
}
