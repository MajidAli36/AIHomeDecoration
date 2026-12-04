import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';

import { EmptyState, ErrorState, LoadingState, Screen } from '@/components';
import { useSubscriptionStore } from '@/store';
import { colors, radius, spacing, typography } from '@/theme';

export default function SubscriptionHistoryScreen() {
  const status = useSubscriptionStore((s) => s.status);
  const error = useSubscriptionStore((s) => s.error);
  const transactions = useSubscriptionStore((s) => s.transactions);
  const hydrate = useSubscriptionStore((s) => s.hydrate);

  useFocusEffect(
    useCallback(() => {
      void hydrate();
    }, [hydrate]),
  );

  if (status === 'loading' || status === 'idle') {
    return <LoadingState fullScreen message="Loading history…" />;
  }

  if (status === 'error') {
    return (
      <ErrorState
        fullScreen
        message={error ?? 'Could not load history.'}
        onRetry={() => void hydrate()}
      />
    );
  }

  return (
    <Screen padded={false}>
      <View style={styles.header}>
        <Text style={styles.title}>Transaction history</Text>
        <Text style={styles.note}>
          Entries are mock intents only. Status never means a real charge succeeded.
        </Text>
      </View>
      <FlatList
        data={transactions}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState
            title="No mock transactions"
            message="Selecting a plan on the upgrade screen adds an intent here."
          />
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.plan}>{item.planName}</Text>
            <Text style={styles.meta}>
              PKR {item.amountPkr.toLocaleString()} · {item.status.replace('_', ' ')}
            </Text>
            <Text style={styles.note}>{item.note}</Text>
            <Text style={styles.date}>{new Date(item.createdAt).toLocaleString()}</Text>
          </View>
        )}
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
  list: { padding: spacing.lg, gap: spacing.md, flexGrow: 1 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  plan: { ...typography.h3 },
  meta: { ...typography.bodySmall },
  date: { ...typography.caption },
});
