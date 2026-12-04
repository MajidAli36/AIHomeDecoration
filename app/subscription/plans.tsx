import { router, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { Badge, ErrorState, LoadingState, PrimaryButton, Screen } from '@/components';
import { routes } from '@/constants/routes';
import { useSubscriptionStore } from '@/store';
import { colors, radius, spacing, typography } from '@/theme';

export default function SubscriptionPlansScreen() {
  const status = useSubscriptionStore((s) => s.status);
  const error = useSubscriptionStore((s) => s.error);
  const plans = useSubscriptionStore((s) => s.plans);
  const current = useSubscriptionStore((s) => s.current);
  const hydrate = useSubscriptionStore((s) => s.hydrate);

  useFocusEffect(
    useCallback(() => {
      void hydrate();
    }, [hydrate]),
  );

  if (status === 'loading' || status === 'idle') {
    return <LoadingState fullScreen message="Loading plans…" />;
  }

  if (status === 'error') {
    return (
      <ErrorState
        fullScreen
        message={error ?? 'Could not load plans.'}
        onRetry={() => void hydrate()}
      />
    );
  }

  return (
    <Screen padded={false}>
      <View style={styles.header}>
        <Text style={styles.title}>Plan comparison</Text>
        <Text style={styles.note}>
          Prices are sample mock values. No payment is processed in this build.
        </Text>
      </View>
      <FlatList
        data={plans}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          const isCurrent = current?.planId === item.id;
          return (
            <Pressable
              style={[styles.card, item.highlighted && styles.highlighted]}
              onPress={() => router.push(routes.subscriptionPlanDetails(item.id))}
              accessibilityRole="button"
              accessibilityLabel={`${item.name} plan`}
            >
              <View style={styles.cardHeader}>
                <Text style={styles.planName}>{item.name}</Text>
                {item.highlighted ? <Badge label="Popular" tone="primary" /> : null}
                {isCurrent ? <Badge label="Current" tone="success" /> : null}
              </View>
              <Text style={styles.price}>
                PKR {item.pricePkr.toLocaleString()}
                <Text style={styles.interval}> / {item.interval}</Text>
              </Text>
              <Text style={styles.credits}>{item.aiCredits} AI credits · {item.maxProjects} projects</Text>
              {item.features.slice(0, 3).map((feature) => (
                <Text key={feature} style={styles.feature}>
                  · {feature}
                </Text>
              ))}
              <PrimaryButton
                label={isCurrent ? 'View details' : 'Select plan'}
                onPress={() =>
                  router.push(
                    isCurrent
                      ? routes.subscriptionPlanDetails(item.id)
                      : routes.subscriptionUpgrade(item.id),
                  )
                }
              />
            </Pressable>
          );
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    gap: spacing.xs,
  },
  title: { ...typography.h2 },
  note: { ...typography.caption },
  list: { padding: spacing.lg, gap: spacing.md },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  highlighted: {
    borderColor: colors.primary,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  planName: { ...typography.h3 },
  price: { ...typography.h2 },
  interval: { ...typography.bodySmall },
  credits: { ...typography.bodySmall },
  feature: { ...typography.caption },
});
