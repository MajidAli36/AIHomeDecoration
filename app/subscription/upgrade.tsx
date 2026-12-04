import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import {
  ConfirmationModal,
  ErrorState,
  FilterChips,
  LoadingState,
  PrimaryButton,
  Screen,
} from '@/components';
import { routes } from '@/constants/routes';
import { useSubscriptionStore, useToastStore } from '@/store';
import type { PlanId } from '@/types/subscription';
import { colors, radius, spacing, typography } from '@/theme';
import { getUserFacingErrorMessage } from '@/utils/errors';

export default function SubscriptionUpgradeScreen() {
  const params = useLocalSearchParams<{ planId?: string }>();
  const status = useSubscriptionStore((s) => s.status);
  const error = useSubscriptionStore((s) => s.error);
  const plans = useSubscriptionStore((s) => s.plans);
  const current = useSubscriptionStore((s) => s.current);
  const hydrate = useSubscriptionStore((s) => s.hydrate);
  const upgradePlan = useSubscriptionStore((s) => s.upgradePlan);
  const showToast = useToastStore((s) => s.showToast);

  const [selected, setSelected] = useState<PlanId | null>(
    (params.planId as PlanId | undefined) ?? null,
  );
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  useFocusEffect(
    useCallback(() => {
      void hydrate();
      if (params.planId) {
        setSelected(params.planId as PlanId);
      }
    }, [hydrate, params.planId]),
  );

  const plan = useMemo(
    () => plans.find((p) => p.id === selected) ?? null,
    [plans, selected],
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

  const confirm = async () => {
    if (!plan) return;
    if (plan.pricePkr === 0) {
      setSaving(true);
      try {
        const tx = await upgradePlan(plan.id);
        setConfirmOpen(false);
        showToast({
          title: 'Plan updated',
          message: tx.note,
          tone: 'success',
        });
        router.replace(routes.subscriptionIndex);
      } catch (err) {
        showToast({
          title: 'Could not update plan',
          message: getUserFacingErrorMessage(err),
          tone: 'error',
        });
      } finally {
        setSaving(false);
      }
      return;
    }
    setConfirmOpen(false);
    router.push(routes.subscriptionPay('plan', plan.id));
  };

  return (
    <Screen scroll>
      <Text style={styles.lead}>
        Choose a mock plan. This never processes a real payment or claims a purchase completed.
      </Text>

      <FilterChips
        options={plans.map((p) => ({ label: p.name, value: p.id }))}
        selected={selected ? [selected] : []}
        onChange={(next) => setSelected((next[0] as PlanId | undefined) ?? null)}
      />

      {plan ? (
        <View style={styles.card}>
          <Text style={styles.planName}>{plan.name}</Text>
          <Text style={styles.price}>PKR {plan.pricePkr.toLocaleString()} / month</Text>
          <Text style={styles.meta}>
            {plan.aiCredits} credits · {plan.maxProjects} projects
          </Text>
          {current?.planId === plan.id ? (
            <Text style={styles.current}>This is already your mock current plan.</Text>
          ) : null}
        </View>
      ) : (
        <Text style={styles.meta}>Select a plan above to continue.</Text>
      )}

      <PrimaryButton
        label={plan?.pricePkr === 0 ? 'Switch to Free' : 'Continue to mock pay'}
        disabled={!plan || current?.planId === plan?.id}
        onPress={() => setConfirmOpen(true)}
      />

      <ConfirmationModal
        visible={confirmOpen}
        title={plan?.pricePkr === 0 ? 'Switch to Free?' : 'Continue to mock checkout?'}
        message={
          plan
            ? plan.pricePkr === 0
              ? `Set local mock plan to ${plan.name}. No payment will be charged.`
              : `You will pick JazzCash, Easypaisa, or card for a simulated ${plan.name} checkout. Nothing is charged.`
            : ''
        }
        confirmLabel={plan?.pricePkr === 0 ? 'Confirm' : 'Open checkout'}
        loading={saving}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => void confirm()}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  lead: { ...typography.bodySmall, marginBottom: spacing.lg },
  card: {
    marginVertical: spacing.xl,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  planName: { ...typography.h2 },
  price: { ...typography.h3 },
  meta: { ...typography.bodySmall },
  current: { ...typography.caption, marginTop: spacing.sm },
});
