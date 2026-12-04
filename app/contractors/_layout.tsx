import { Stack } from 'expo-router';

import { FeatureRedirect } from '@/components';
import { colors } from '@/theme';

export default function ContractorsLayout() {
  return (
    <FeatureRedirect feature="contractors">
      <Stack
        screenOptions={{
          headerShadowVisible: false,
          headerTintColor: colors.primaryDark,
          headerStyle: { backgroundColor: colors.background },
          headerTitleStyle: { color: colors.textPrimary, fontWeight: '600' },
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="index" options={{ title: 'Contractors' }} />
        <Stack.Screen name="[id]" options={{ title: 'Contractor' }} />
        <Stack.Screen name="quote" options={{ title: 'Request quotes' }} />
        <Stack.Screen name="compare" options={{ title: 'Compare quotes' }} />
      </Stack>
    </FeatureRedirect>
  );
}
