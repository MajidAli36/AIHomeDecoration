import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import {
  EmptyState,
  FilterChips,
  LoadingState,
  PrimaryButton,
  Screen,
  TextInput,
} from '@/components';
import { features } from '@/config/features';
import { routes } from '@/constants/routes';
import { budgetService, type ExpenseCategory } from '@/services/budget';
import { useEstimateStore, useProjectStore, useToastStore } from '@/store';
import { useTheme } from '@/theme';
import { formatPKR, formatPKRCompact } from '@/utils/format';
import { getUserFacingErrorMessage } from '@/utils/errors';

const CATEGORIES: ExpenseCategory[] = [
  'Materials',
  'Labour',
  'Contractor',
  'Transport',
  'Misc',
];

export default function BudgetTrackerScreen() {
  const { projectId } = useLocalSearchParams<{ projectId: string }>();
  const { colors, typography, spacing, radius } = useTheme();
  const getProject = useProjectStore((s) => s.getProject);
  const hydrateProjects = useProjectStore((s) => s.hydrate);
  const estimates = useEstimateStore((s) => s.estimates);
  const hydrateEstimates = useEstimateStore((s) => s.hydrate);
  const showToast = useToastStore((s) => s.showToast);

  const [amount, setAmount] = useState('');
  const [paidTo, setPaidTo] = useState('');
  const [note, setNote] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>('Materials');
  const [expenses, setExpenses] = useState<Awaited<ReturnType<typeof budgetService.listByProject>>>(
    [],
  );
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    if (!projectId) return;
    await hydrateProjects();
    await hydrateEstimates();
    setExpenses(await budgetService.listByProject(projectId));
  }, [hydrateEstimates, hydrateProjects, projectId]);

  useFocusEffect(
    useCallback(() => {
      void refresh();
    }, [refresh]),
  );

  const project = projectId ? getProject(projectId) : undefined;
  const estimateTotal = useMemo(
    () =>
      estimates
        .filter((e) => e.projectId === projectId)
        .reduce((max, e) => Math.max(max, e.grandTotal), 0),
    [estimates, projectId],
  );
  const budgetAmount = project?.budgetAmount ?? (estimateTotal || 0);
  const spent = expenses.reduce((s, e) => s + e.amount, 0);
  const ratio = budgetAmount > 0 ? spent / budgetAmount : 0;
  const warnSoft = ratio >= 0.9 && ratio <= 1;
  const warnOver = ratio > 1;

  if (!features.budgetTracker) {
    return (
      <Screen>
        <EmptyState title="Budget tracker coming soon" actionLabel="Back" onAction={() => router.back()} />
      </Screen>
    );
  }

  if (!project) {
    return <LoadingState fullScreen message="Loading budget…" />;
  }

  const onAdd = async () => {
    const value = Number(amount);
    if (!value || value <= 0) {
      showToast({ title: 'Enter an amount', tone: 'error' });
      return;
    }
    setBusy(true);
    try {
      await budgetService.add({
        projectId: project.id,
        amount: value,
        category,
        paidTo: paidTo || undefined,
        note: note || undefined,
      });
      setAmount('');
      setPaidTo('');
      setNote('');
      await refresh();
      showToast({ title: 'Expense added', tone: 'success' });
    } catch (error) {
      showToast({
        title: 'Could not add expense',
        message: getUserFacingErrorMessage(error),
        tone: 'error',
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen scroll>
      <Text style={[typography.title2, { color: colors.textPrimary }]}>Budget tracker</Text>
      <Text style={[typography.footnote, { color: colors.textSecondary, marginTop: 4 }]}>
        {project.title} · sample planning only
      </Text>

      <View
        style={[
          styles.card,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            borderRadius: radius.lg,
            padding: spacing.lg,
            marginTop: spacing.lg,
          },
        ]}
      >
        <Text style={[typography.caption, { color: colors.textSecondary }]}>Budget</Text>
        <Text style={[typography.title1, { color: colors.accent }]}>{formatPKR(budgetAmount)}</Text>
        <Text style={[typography.footnote, { color: colors.textSecondary }]}>
          {formatPKRCompact(budgetAmount)}
        </Text>
        <View style={{ marginTop: spacing.md, gap: 6 }}>
          <Row label="Estimate" value={formatPKR(estimateTotal)} />
          <Row label="Spent" value={formatPKR(spent)} />
        </View>
        <View
          style={{
            height: 10,
            marginTop: spacing.md,
            backgroundColor: colors.surfaceMuted,
            borderRadius: radius.pill,
            overflow: 'hidden',
          }}
        >
          <View
            style={{
              width: `${Math.min(100, Math.round(ratio * 100))}%`,
              height: '100%',
              backgroundColor: warnOver ? colors.error : warnSoft ? colors.warning : colors.accent,
            }}
          />
        </View>
        {warnOver ? (
          <Text style={[typography.footnote, { color: colors.error, marginTop: 8 }]}>
            Over budget
          </Text>
        ) : warnSoft ? (
          <Text style={[typography.footnote, { color: colors.warning, marginTop: 8 }]}>
            90% of budget used
          </Text>
        ) : null}
      </View>

      <Text style={[typography.headline, { color: colors.textPrimary, marginTop: spacing.xl }]}>
        Add expense
      </Text>
      <FilterChips
        options={CATEGORIES.map((c) => ({ label: c, value: c }))}
        selected={[category]}
        onChange={(next) => setCategory((next[0] as ExpenseCategory) ?? 'Materials')}
      />
      <View style={{ gap: spacing.md, marginTop: spacing.md }}>
        <TextInput
          label="Amount (PKR)"
          value={amount}
          onChangeText={setAmount}
          keyboardType="decimal-pad"
        />
        <TextInput label="Paid to" value={paidTo} onChangeText={setPaidTo} placeholder="Vendor / contractor" />
        <TextInput label="Note" value={note} onChangeText={setNote} />
        <PrimaryButton label="Add expense" onPress={() => void onAdd()} loading={busy} />
      </View>

      <Text style={[typography.headline, { color: colors.textPrimary, marginTop: spacing.xl }]}>
        Expenses
      </Text>
      {expenses.length === 0 ? (
        <EmptyState title="No expenses yet" message="Track materials and contractor payments here." />
      ) : (
        expenses.map((e) => (
          <View
            key={e.id}
            style={[
              styles.rowCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderRadius: radius.md,
                padding: spacing.md,
                marginTop: spacing.sm,
              },
            ]}
          >
            <Text style={[typography.subhead, { color: colors.textPrimary, fontWeight: '600' }]}>
              {formatPKR(e.amount)} · {e.category}
            </Text>
            <Text style={[typography.caption, { color: colors.textSecondary }]}>
              {e.date}
              {e.paidTo ? ` · ${e.paidTo}` : ''}
              {e.note ? ` · ${e.note}` : ''}
            </Text>
          </View>
        ))
      )}

      <PrimaryButton
        label="Back to project"
        onPress={() => router.replace(routes.projectDetails(project.id))}
        style={{ marginTop: spacing.xl, marginBottom: spacing['3xl'] }}
      />
    </Screen>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  const { colors, typography } = useTheme();
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
      <Text style={[typography.subhead, { color: colors.textSecondary }]}>{label}</Text>
      <Text style={[typography.subhead, { color: colors.textPrimary }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: StyleSheet.hairlineWidth },
  rowCard: { borderWidth: StyleSheet.hairlineWidth },
});
