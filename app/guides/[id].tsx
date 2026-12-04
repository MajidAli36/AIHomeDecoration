import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback } from 'react';
import { StyleSheet, Text } from 'react-native';

import { EmptyState, Screen } from '@/components';
import { routes } from '@/constants/routes';
import { useGuideStore } from '@/store/guideStore';
import { colors, spacing, typography } from '@/theme';

export default function GuideDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const hydrate = useGuideStore((s) => s.hydrate);
  const getById = useGuideStore((s) => s.getById);
  const guide = id ? getById(id) : undefined;

  useFocusEffect(
    useCallback(() => {
      void hydrate();
    }, [hydrate]),
  );

  if (!guide) {
    return (
      <Screen>
        <EmptyState
          title="Guide not found"
          actionLabel="Guides"
          onAction={() => router.replace(routes.guidesIndex)}
        />
      </Screen>
    );
  }

  return (
    <Screen scroll>
      <Text style={styles.badge}>From API</Text>
      <Text style={styles.title}>{guide.title}</Text>
      <Text style={styles.body}>{guide.body}</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  badge: { ...typography.caption, color: colors.warning, marginBottom: spacing.sm },
  title: { ...typography.h1, marginBottom: spacing.lg },
  body: { ...typography.body, lineHeight: 24 },
});
