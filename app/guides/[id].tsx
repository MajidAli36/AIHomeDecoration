import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text } from 'react-native';

import { EmptyState, Screen } from '@/components';
import { routes } from '@/constants/routes';
import { GUIDES } from '@/mocks/guides';
import { colors, spacing, typography } from '@/theme';

export default function GuideDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const guide = GUIDES.find((g) => g.id === id);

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
      <Text style={styles.badge}>Placeholder content</Text>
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
