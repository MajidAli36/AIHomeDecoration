import { router, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import {
  EmptyState,
  ErrorState,
  LoadingState,
  PrimaryButton,
  Screen,
} from '@/components';
import { routes } from '@/constants/routes';
import { useEstimateStore, useProjectStore } from '@/store';
import { colors, radius, spacing, typography } from '@/theme';

export default function EstimatesIndexScreen() {
  const status = useEstimateStore((s) => s.status);
  const error = useEstimateStore((s) => s.error);
  const estimates = useEstimateStore((s) => s.estimates);
  const hydrate = useEstimateStore((s) => s.hydrate);
  const projects = useProjectStore((s) => s.projects);
  const hydrateProjects = useProjectStore((s) => s.hydrate);

  useFocusEffect(
    useCallback(() => {
      void hydrate();
      void hydrateProjects();
    }, [hydrate, hydrateProjects]),
  );

  if (status === 'loading' || status === 'idle') {
    return <LoadingState fullScreen message="Loading estimates…" />;
  }

  if (status === 'error') {
    return (
      <ErrorState
        fullScreen
        message={error ?? 'Could not load estimates.'}
        onRetry={() => void hydrate()}
      />
    );
  }

  const firstRoom = projects[0]?.rooms[0];

  return (
    <Screen padded={false}>
      <View style={styles.header}>
        <Text style={styles.title}>Renovation estimates</Text>
        <Text style={styles.note}>Defaults use sample prices, not market rates.</Text>
        <PrimaryButton
          label="New estimate"
          onPress={() => {
            if (firstRoom) {
              router.push(routes.estimateCreate(projects[0]!.id, firstRoom.id));
              return;
            }
            router.push(routes.projectsTab);
          }}
        />
      </View>

      <FlatList
        data={estimates}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState
            title="No estimates yet"
            message="Create an estimate from a room’s dimensions and sample rates."
          />
        }
        renderItem={({ item }) => (
          <Pressable
            style={styles.card}
            onPress={() => router.push(routes.estimateDetails(item.id))}
          >
            <Text style={styles.cardTitle}>{item.title}</Text>
            <Text style={styles.meta}>
              {item.currency} {item.grandTotal.toLocaleString()} · updated{' '}
              {new Date(item.updatedAt).toLocaleDateString()}
            </Text>
            {item.quantitySummary ? (
              <Text style={styles.meta}>
                Bricks ~{item.quantitySummary.brickCount.toLocaleString()} · Cement ~
                {item.quantitySummary.cementBags} bags · Walls{' '}
                {item.quantitySummary.wallAreaGrossSqm.toFixed(0)} m²
              </Text>
            ) : null}
            {item.fromImageMock ? (
              <Text style={styles.meta}>From photo (mock)</Text>
            ) : null}
          </Pressable>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    gap: spacing.sm,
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
  cardTitle: { ...typography.h3 },
  meta: { ...typography.bodySmall },
});
