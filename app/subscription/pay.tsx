import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import {
  FilterChips,
  PrimaryButton,
  Screen,
  SecondaryButton,
} from '@/components';
import { routes } from '@/constants/routes';
import { useRegion } from '@/hooks/useRegion';
import { useSubscriptionStore, useToastStore } from '@/store';
import type { PaymentMethod, PlanId } from '@/types/subscription';
import { colors, radius, spacing, typography } from '@/theme';
import { formatPKR } from '@/utils/format';
import { getUserFacingErrorMessage } from '@/utils/errors';

export default function PayScreen() {
  const params = useLocalSearchParams<{ kind?: string; id?: string }>();
  const plans = useSubscriptionStore((s) => s.plans);
  const packs = useSubscriptionStore((s) => s.packs);
  const checkoutPlan = useSubscriptionStore((s) => s.checkoutPlan);
  const purchasePack = useSubscriptionStore((s) => s.purchasePack);
  const showToast = useToastStore((s) => s.showToast);
  const { profile, paymentProvider, currency } = useRegion();

  const methods = useMemo(() => {
    if (profile.countryCode === 'PK') {
      return [
        { label: 'JazzCash', value: 'jazzcash' as PaymentMethod },
        { label: 'Easypaisa', value: 'easypaisa' as PaymentMethod },
        { label: 'Card', value: 'card' as PaymentMethod },
      ];
    }
    return [
      { label: 'Card', value: 'card' as PaymentMethod },
      { label: 'JazzCash (PK)', value: 'jazzcash' as PaymentMethod },
    ];
  }, [profile.countryCode]);

  const [method, setMethod] = useState<PaymentMethod>(
    profile.countryCode === 'PK' ? 'jazzcash' : 'card',
  );
  const [busy, setBusy] = useState(false);

  const kind = params.kind === 'pack' ? 'pack' : 'plan';
  const item = useMemo(() => {
    if (kind === 'pack') return packs.find((p) => p.id === params.id) ?? null;
    return plans.find((p) => p.id === params.id) ?? null;
  }, [kind, packs, params.id, plans]);

  const confirm = async () => {
    if (!item || !params.id) return;
    setBusy(true);
    try {
      const tx =
        kind === 'pack'
          ? await purchasePack(params.id, method)
          : await checkoutPlan(params.id as PlanId, method);
      showToast({
        title: 'Payment recorded',
        message: tx.note,
        tone: 'success',
      });
      router.replace(routes.subscriptionIndex);
    } catch (error) {
      showToast({
        title: 'Checkout failed',
        message: getUserFacingErrorMessage(error),
        tone: 'error',
      });
    } finally {
      setBusy(false);
    }
  };

  if (!item) {
    return (
      <Screen>
        <Text style={styles.bannerBody}>Item not found.</Text>
        <SecondaryButton label="Back" onPress={() => router.back()} />
      </Screen>
    );
  }

  const title = item.name;
  const amount = item.pricePkr;
  const detail =
    kind === 'pack' && 'credits' in item
      ? `${item.credits} credits`
      : 'aiCredits' in item
        ? `${item.aiCredits} monthly credits`
        : '';

  return (
    <Screen scroll>
      <View style={styles.banner}>
        <Text style={styles.bannerTitle}>Checkout · {profile.label}</Text>
        <Text style={styles.bannerBody}>
          Provider: {paymentProvider}. Display currency: {currency}. Plan credits update via API.
        </Text>
      </View>

      <Text style={styles.title}>{title}</Text>
      <Text style={styles.meta}>{detail}</Text>
      <Text style={styles.price}>{formatPKR(amount)}</Text>

      <Text style={styles.label}>Payment method</Text>
      <FilterChips
        options={methods}
        selected={[method]}
        onChange={(next) => setMethod((next[0] as PaymentMethod) ?? method)}
      />

      <View style={styles.actions}>
        <PrimaryButton
          label={`Pay with ${methods.find((m) => m.value === method)?.label ?? method}`}
          loading={busy}
          onPress={() => void confirm()}
        />
        <SecondaryButton label="Cancel" onPress={() => router.back()} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: colors.warningSurface,
    borderRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.xs,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  bannerTitle: { ...typography.h3, color: colors.warning },
  bannerBody: { ...typography.bodySmall },
  title: { ...typography.h3, marginBottom: spacing.xs },
  meta: { ...typography.bodySmall, color: colors.textSecondary },
  price: { ...typography.title2, color: colors.primaryDark, marginVertical: spacing.md },
  label: { ...typography.label, marginBottom: spacing.sm, marginTop: spacing.lg },
  actions: { gap: spacing.sm, marginTop: spacing.xl },
});
