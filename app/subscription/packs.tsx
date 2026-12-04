import { router, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { ErrorState, LoadingState, PrimaryButton, Screen } from '@/components';
import { routes } from '@/constants/routes';
import { useSubscriptionStore } from '@/store';
import { colors, radius, spacing, typography } from '@/theme';
import { formatPKR } from '@/utils/format';

export default function CreditPacksScreen() {
  const status = useSubscriptionStore((s) => s.status);
  const error = useSubscriptionStore((s) => s.error);
  const packs = useSubscriptionStore((s) => s.packs);
  const current = useSubscriptionStore((s) => s.current);
  const hydrate = useSubscriptionStore((s) => s.hydrate);

  useFocusEffect(
    useCallback(() => {
      void hydrate();
    }, [hydrate]),
  );

  if (status === 'loading' || status === 'idle') {
    return <LoadingState fullScreen message="Loading packs…" />;
  }

  if (status === 'error') {
    return (
      <ErrorState
        fullScreen
        message={error ?? 'Could not load packs.'}
        onRetry={() => void hydrate()}
      />
    );
  }

  return (
    <Screen scroll>
      <View style={styles.banner}>
        <Text style={styles.bannerTitle}>Credit packs</Text>
        <Text style={styles.bannerBody}>
          Mock purchases only — JazzCash / Easypaisa / card intents never charge a real wallet.
          Balance: {current?.creditBalance ?? 0}
        </Text>
      </View>

      {packs.map((pack) => (
        <View key={pack.id} style={styles.card}>
          <Text style={styles.title}>{pack.name}</Text>
          <Text style={styles.meta}>{pack.credits} AI credits</Text>
          <Text style={styles.price}>{formatPKR(pack.pricePkr)}</Text>
          <PrimaryButton
            label="Buy with mock pay"
            onPress={() => router.push(routes.subscriptionPay('pack', pack.id))}
            style={{ marginTop: spacing.md }}
          />
        </View>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: colors.primaryLight,
    borderRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.xs,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  bannerTitle: { ...typography.h3 },
  bannerBody: { ...typography.bodySmall },
  card: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    padding: spacing.lg,
    marginBottom: spacing.md,
    backgroundColor: colors.surface,
  },
  title: { ...typography.h3 },
  meta: { ...typography.bodySmall, color: colors.textSecondary, marginTop: spacing.xs },
  price: { ...typography.label, color: colors.primaryDark, marginTop: spacing.sm },
});
