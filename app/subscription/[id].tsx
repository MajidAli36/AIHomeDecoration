import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import {
  ErrorState,
  LoadingState,
  PrimaryButton,
  Screen,
  SecondaryButton,
} from '@/components';
import { routes } from '@/constants/routes';
import { useSubscriptionStore } from '@/store';
import { colors, radius, spacing, typography } from '@/theme';

export default function SubscriptionPlanDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const status = useSubscriptionStore((s) => s.status);
  const plans = useSubscriptionStore((s) => s.plans);
  const current = useSubscriptionStore((s) => s.current);
  const hydrate = useSubscriptionStore((s) => s.hydrate);

  useFocusEffect(
    useCallback(() => {
      void hydrate();
    }, [hydrate]),
  );

  if (status === 'loading' || status === 'idle') {
    return <LoadingState fullScreen message="Loading plan…" />;
  }

  const plan = plans.find((p) => p.id === id);
  if (!plan) {
    return (
      <ErrorState
        fullScreen
        title="Plan not found"
        message="That mock plan id is not in the catalogue."
        onRetry={() => router.replace(routes.subscriptionPlans)}
      />
    );
  }

  const isCurrent = current?.planId === plan.id;

  return (
    <Screen scroll>
      <Text style={styles.name}>{plan.name}</Text>
      <Text style={styles.price}>
        PKR {plan.pricePkr.toLocaleString()} / {plan.interval}
      </Text>
      <Text style={styles.meta}>
        {plan.aiCredits} AI credits · up to {plan.maxProjects} projects
      </Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Includes</Text>
        {plan.features.map((feature) => (
          <Text key={feature} style={styles.feature}>
            · {feature}
          </Text>
        ))}
      </View>

      <Text style={styles.disclaimer}>
        Selecting this plan only stores a mock upgrade intent. No charge is made.
      </Text>

      <View style={styles.actions}>
        {!isCurrent ? (
          <PrimaryButton
            label="Select this plan"
            onPress={() => router.push(routes.subscriptionUpgrade(plan.id))}
          />
        ) : (
          <PrimaryButton label="Current plan" onPress={() => router.back()} />
        )}
        <SecondaryButton label="Back to plans" onPress={() => router.push(routes.subscriptionPlans)} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  name: { ...typography.h1 },
  price: { ...typography.h2, marginTop: spacing.sm },
  meta: { ...typography.bodySmall, marginTop: spacing.xs },
  card: {
    marginTop: spacing.xl,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  cardTitle: { ...typography.h3 },
  feature: { ...typography.body },
  disclaimer: { ...typography.caption, marginTop: spacing.lg },
  actions: { marginTop: spacing['2xl'], gap: spacing.sm },
});
