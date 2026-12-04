import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import {
  EmptyState,
  LoadingState,
  PrimaryButton,
  Screen,
  SecondaryButton,
} from '@/components';
import { routes } from '@/constants/routes';
import { useContractorStore, useToastStore } from '@/store';
import { colors, radius, spacing, typography } from '@/theme';
import { formatPrice } from '@/utils/format';
import { getUserFacingErrorMessage } from '@/utils/errors';

export default function CompareQuotesScreen() {
  const { requestId } = useLocalSearchParams<{ requestId: string }>();
  const refreshQuotes = useContractorStore((s) => s.refreshQuotes);
  const hydrate = useContractorStore((s) => s.hydrate);
  const contractors = useContractorStore((s) => s.contractors);
  const requests = useContractorStore((s) => s.requests);
  const quotes = useContractorStore((s) => s.quotes);
  const acceptQuoteAsExpense = useContractorStore((s) => s.acceptQuoteAsExpense);
  const status = useContractorStore((s) => s.status);
  const showToast = useToastStore((s) => s.showToast);
  const [busyId, setBusyId] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      void hydrate();
      void refreshQuotes();
    }, [hydrate, refreshQuotes]),
  );

  const request = useMemo(
    () => requests.find((r) => r.id === requestId) ?? null,
    [requestId, requests],
  );
  const rows = useMemo(
    () =>
      quotes
        .filter((q) => q.requestId === requestId)
        .sort((a, b) => a.amount - b.amount),
    [quotes, requestId],
  );

  if (status === 'loading' && !rows.length) {
    return <LoadingState fullScreen message="Loading quotes…" />;
  }

  if (!request) {
    return (
      <Screen>
        <EmptyState
          title="Request not found"
          actionLabel="Contractors"
          onAction={() => router.replace(routes.contractorsIndex)}
        />
      </Screen>
    );
  }

  const accept = async (quoteId: string) => {
    setBusyId(quoteId);
    try {
      const quote = await acceptQuoteAsExpense(quoteId);
      showToast({
        title: 'Quote accepted',
        message: 'Added as a Contractor expense on the project budget (mock).',
        tone: 'success',
      });
      router.push(routes.budgetTracker(request.projectId));
      return quote;
    } catch (error) {
      showToast({
        title: 'Could not accept',
        message: getUserFacingErrorMessage(error),
        tone: 'error',
      });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <Screen scroll>
      <View style={styles.banner}>
        <Text style={styles.bannerTitle}>Compare quotes</Text>
        <Text style={styles.bannerBody}>
          Status: {request.status}. Accepting adds a contractor expense to the project budget.
        </Text>
      </View>

      {rows.map((quote) => {
        const contractor = contractors.find((c) => c.id === quote.contractorId);
        return (
          <View key={quote.id} style={styles.card}>
            <Text style={styles.name}>{contractor?.name ?? quote.contractorId}</Text>
            <Text style={styles.amount}>{formatPrice(quote.amount, quote.currency)}</Text>
            <Text style={styles.meta}>
              Timeline ~{quote.timelineDays} days · {contractor?.cityLabel}
            </Text>
            <Text style={styles.meta}>{quote.notes}</Text>
            <PrimaryButton
              label={request.status === 'accepted' ? 'Already decided' : 'Accept → budget'}
              disabled={request.status === 'accepted'}
              loading={busyId === quote.id}
              onPress={() => void accept(quote.id)}
              style={{ marginTop: spacing.md }}
            />
          </View>
        );
      })}

      <SecondaryButton
        label="Back to directory"
        onPress={() => router.push(routes.contractorsIndex)}
        style={{ marginBottom: spacing['3xl'] }}
      />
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
  name: { ...typography.h3 },
  amount: { ...typography.title2, color: colors.primaryDark, marginTop: spacing.xs },
  meta: { ...typography.bodySmall, color: colors.textSecondary, marginTop: spacing.xs },
});
