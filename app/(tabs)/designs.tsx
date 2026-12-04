import { router, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';

import {
  DesignCard,
  EmptyState,
  ErrorState,
  LoadingState,
  PrimaryButton,
  Screen,
} from '@/components';
import { routes } from '@/constants/routes';
import { useDesignStore } from '@/store';
import { spacing, typography } from '@/theme';

export default function DesignsScreen() {
  const designs = useDesignStore((s) => s.designs);
  const status = useDesignStore((s) => s.status);
  const error = useDesignStore((s) => s.error);
  const creditBalance = useDesignStore((s) => s.creditBalance);
  const hydrate = useDesignStore((s) => s.hydrate);

  useFocusEffect(
    useCallback(() => {
      void hydrate();
    }, [hydrate]),
  );

  if (status === 'loading' || status === 'idle') {
    return <LoadingState fullScreen message="Loading designs…" />;
  }

  if (status === 'error') {
    return (
      <ErrorState
        fullScreen
        message={error ?? 'Could not load designs.'}
        onRetry={() => void hydrate()}
      />
    );
  }

  return (
    <Screen padded={false}>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.title}>Designs</Text>
          <Text style={styles.meta}>{creditBalance} AI credits (mock)</Text>
        </View>
        <PrimaryButton
          label="New AI design"
          fullWidth={false}
          style={styles.button}
          onPress={() => router.push(routes.aiIntro())}
        />
      </View>

      <FlatList
        data={designs}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState
            title="No saved designs"
            message="Generate an AI redesign from a room photo."
            actionLabel="Start AI design"
            onAction={() => router.push(routes.aiIntro())}
          />
        }
        renderItem={({ item }) => (
          <DesignCard
            design={{
              id: item.id,
              title: item.title ?? 'Design',
              styleName: item.styleName ?? 'Style',
              imageUri: item.generatedUri ?? item.resultUrl ?? '',
              isSimulated: Boolean(item.isSimulated),
            }}
            onPress={() => router.push(routes.designComparison(item.id))}
          />
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  headerText: {
    flex: 1,
    gap: 2,
  },
  title: {
    ...typography.h2,
  },
  meta: {
    ...typography.caption,
  },
  button: {
    minWidth: 140,
    minHeight: 44,
  },
  list: {
    padding: spacing.lg,
    gap: spacing.md,
    flexGrow: 1,
  },
});
