import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';

import {
  CreditCard,
  EmptyState,
  ErrorState,
  FilterChips,
  LoadingState,
  Screen,
} from '@/components';
import { CREDIT_COSTS } from '@/constants/credits';
import { useSubscriptionStore } from '@/store';
import type { CreditOperation } from '@/types/subscription';
import { colors, radius, spacing, typography } from '@/theme';

const OPERATIONS: Array<{ label: string; value: CreditOperation }> = [
  { label: 'Generate', value: 'ai_generate' },
  { label: 'Regenerate', value: 'ai_regenerate' },
  { label: 'Hi-res', value: 'hires_export' },
  { label: 'Scan', value: 'scan_simulate' },
  { label: 'Pack', value: 'credit_pack' },
  { label: 'Referral', value: 'referral_bonus' },
];

export default function SubscriptionCreditsScreen() {
  const status = useSubscriptionStore((s) => s.status);
  const error = useSubscriptionStore((s) => s.error);
  const current = useSubscriptionStore((s) => s.current);
  const plans = useSubscriptionStore((s) => s.plans);
  const ledger = useSubscriptionStore((s) => s.ledger);
  const hydrate = useSubscriptionStore((s) => s.hydrate);
  const previewCost = useSubscriptionStore((s) => s.previewCost);

  const [operation, setOperation] = useState<CreditOperation>('ai_generate');
  const [preview, setPreview] = useState<{
    cost: number;
    balance: number;
    remaining: number;
    lowCredit: boolean;
  } | null>(null);

  useFocusEffect(
    useCallback(() => {
      void hydrate();
    }, [hydrate]),
  );

  useFocusEffect(
    useCallback(() => {
      void previewCost(operation).then(setPreview);
    }, [operation, previewCost]),
  );

  if (status === 'loading' || status === 'idle' || !current) {
    return <LoadingState fullScreen message="Loading credits…" />;
  }

  if (status === 'error') {
    return (
      <ErrorState
        fullScreen
        message={error ?? 'Could not load credits.'}
        onRetry={() => void hydrate()}
      />
    );
  }

  const plan = plans.find((p) => p.id === current.planId);

  return (
    <Screen padded={false}>
      <View style={styles.header}>
        <CreditCard balance={current.creditBalance} planName={plan?.name} />
        <Text style={styles.note}>
          Demonstrative mock balance. Production balances must come from the backend.
        </Text>

        <Text style={styles.sectionTitle}>Weighted cost preview</Text>
        <FilterChips
          options={OPERATIONS}
          selected={[operation]}
          onChange={(next) =>
            setOperation((next[0] as CreditOperation | undefined) ?? 'ai_generate')
          }
        />
        {preview ? (
          <View style={styles.preview}>
            <Text style={styles.previewLine}>
              Cost: {preview.cost} (table: {CREDIT_COSTS[operation]})
            </Text>
            <Text style={styles.previewLine}>Balance after: {preview.remaining}</Text>
            {preview.lowCredit || preview.remaining < 0 ? (
              <Text style={styles.warning}>
                {preview.remaining < 0
                  ? 'Not enough credits for this operation.'
                  : 'Low-credit warning if this runs.'}
              </Text>
            ) : null}
          </View>
        ) : null}
      </View>

      <FlatList
        data={ledger}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={<Text style={styles.sectionTitle}>Usage history</Text>}
        ListEmptyComponent={
          <EmptyState title="No usage yet" message="Credit deductions will appear here." />
        }
        renderItem={({ item }) => (
          <View style={styles.row}>
            <View style={styles.rowText}>
              <Text style={styles.rowTitle}>{item.label}</Text>
              <Text style={styles.rowMeta}>
                {item.operation} · {new Date(item.createdAt).toLocaleString()}
              </Text>
            </View>
            <Text style={[styles.delta, item.delta < 0 ? styles.spend : styles.topup]}>
              {item.delta > 0 ? '+' : ''}
              {item.delta}
            </Text>
          </View>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  note: { ...typography.caption },
  sectionTitle: { ...typography.h3, marginTop: spacing.sm },
  preview: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.xs,
  },
  previewLine: { ...typography.bodySmall },
  warning: { ...typography.caption, color: colors.error },
  list: { paddingHorizontal: spacing.lg, paddingBottom: spacing['2xl'], gap: spacing.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  rowText: { flex: 1, gap: 2 },
  rowTitle: { ...typography.label },
  rowMeta: { ...typography.caption },
  delta: { ...typography.h3 },
  spend: { color: colors.error },
  topup: { color: colors.success },
});
