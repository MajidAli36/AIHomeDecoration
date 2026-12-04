import { Stack } from 'expo-router';

import { colors } from '@/theme';

export default function SubscriptionLayout() {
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
      <Stack.Screen name="index" options={{ title: 'Subscription' }} />
      <Stack.Screen name="plans" options={{ title: 'Compare plans' }} />
      <Stack.Screen name="[id]" options={{ title: 'Plan details' }} />
      <Stack.Screen name="upgrade" options={{ title: 'Change plan' }} />
      <Stack.Screen name="credits" options={{ title: 'AI credits' }} />
      <Stack.Screen name="history" options={{ title: 'History' }} />
      <Stack.Screen name="packs" options={{ title: 'Credit packs' }} />
      <Stack.Screen name="pay" options={{ title: 'Mock checkout' }} />
      <Stack.Screen name="referral" options={{ title: 'Referrals' }} />
    </Stack>
  );
}
