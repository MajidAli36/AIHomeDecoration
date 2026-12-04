import { router, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import {
  CreditCard,
  ErrorState,
  LoadingState,
  PrimaryButton,
  Screen,
  SecondaryButton,
} from '@/components';
import { routes } from '@/constants/routes';
import { useSubscriptionStore } from '@/store';
import { colors, radius, spacing, typography } from '@/theme';

export default function SubscriptionIndexScreen() {
  const status = useSubscriptionStore((s) => s.status);
  const error = useSubscriptionStore((s) => s.error);
  const current = useSubscriptionStore((s) => s.current);
  const plans = useSubscriptionStore((s) => s.plans);
  const hydrate = useSubscriptionStore((s) => s.hydrate);

  useFocusEffect(
    useCallback(() => {
      void hydrate();
    }, [hydrate]),
  );

  if (status === 'loading' || status === 'idle') {
    return <LoadingState fullScreen message="Loading subscription…" />;
  }

  if (status === 'error' || !current) {
    return (
      <ErrorState
        fullScreen
        message={error ?? 'Could not load subscription.'}
        onRetry={() => void hydrate()}
      />
    );
  }

  const plan = plans.find((p) => p.id === current.planId);
  const lowCredit = current.creditBalance < current.lowCreditThreshold;

  return (
    <Screen scroll>
      <Text style={styles.banner}>
        Mock subscription only — selecting a plan records an intent, not a payment.
      </Text>

      <CreditCard
        balance={current.creditBalance}
        planName={plan?.name ?? current.planId}
        onPress={() => router.push(routes.subscriptionCredits)}
      />

      {lowCredit ? (
        <View style={styles.warning}>
          <Text style={styles.warningTitle}>Low credits</Text>
          <Text style={styles.warningBody}>
            Balance is below {current.lowCreditThreshold}. Preview costs before generating designs.
          </Text>
        </View>
      ) : null}

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Current plan</Text>
        <Text style={styles.planName}>{plan?.name ?? current.planId}</Text>
        <Text style={styles.meta}>
          Status: {current.status === 'active' ? 'Active' : 'None'} · PKR{' '}
          {plan?.pricePkr.toLocaleString() ?? '—'}/month
        </Text>
        <Text style={styles.meta}>
          Renews: {current.renewsAt ? new Date(current.renewsAt).toLocaleDateString() : 'n/a (mock)'}
        </Text>
      </View>

      <View style={styles.actions}>
        <PrimaryButton label="Compare plans" onPress={() => router.push(routes.subscriptionPlans)} />
        <SecondaryButton
          label="Change plan"
          onPress={() => router.push(routes.subscriptionUpgrade())}
        />
        <SecondaryButton
          label="Buy credit pack"
          onPress={() => router.push(routes.subscriptionPacks)}
        />
        <SecondaryButton
          label="Referral credits"
          onPress={() => router.push(routes.subscriptionReferral)}
        />
        <SecondaryButton label="Credit usage" onPress={() => router.push(routes.subscriptionCredits)} />
        <SecondaryButton label="History" onPress={() => router.push(routes.subscriptionHistory)} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  banner: {
    ...typography.caption,
    marginBottom: spacing.lg,
  },
  warning: {
    marginTop: spacing.lg,
    padding: spacing.lg,
    borderRadius: radius.xl,
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: colors.warning,
    gap: spacing.xs,
  },
  warningTitle: { ...typography.label },
  warningBody: { ...typography.bodySmall },
  card: {
    marginTop: spacing.xl,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  cardTitle: { ...typography.caption },
  planName: { ...typography.h2 },
  meta: { ...typography.bodySmall },
  actions: { marginTop: spacing['2xl'], gap: spacing.sm },
});
