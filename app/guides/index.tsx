import { router, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { EmptyState, PrimaryButton, Screen } from '@/components';
import { routes } from '@/constants/routes';
import { useGuideStore } from '@/store/guideStore';
import { colors, radius, spacing, typography } from '@/theme';

export default function GuidesIndexScreen() {
  const guides = useGuideStore((s) => s.guides);
  const hydrate = useGuideStore((s) => s.hydrate);

  useFocusEffect(
    useCallback(() => {
      void hydrate();
    }, [hydrate]),
  );

  return (
    <Screen scroll>
      <Text style={styles.lead}>
        Renovation planning articles from the API. Not professional advice.
      </Text>
      {guides.length === 0 ? (
        <EmptyState title="No guides yet" message="Pull to refresh after the server seed runs." />
      ) : (
        guides.map((guide) => (
          <View key={guide.id} style={styles.card}>
            {guide.placeholder ? <Text style={styles.badge}>Guide</Text> : null}
            <Text style={styles.title}>{guide.title}</Text>
            <Text style={styles.meta}>{guide.summary}</Text>
            <PrimaryButton
              label="Read"
              onPress={() => router.push(routes.guideDetails(guide.id))}
              style={{ marginTop: spacing.md }}
            />
          </View>
        ))
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  lead: { ...typography.bodySmall, color: colors.textSecondary, marginBottom: spacing.lg },
  card: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    padding: spacing.lg,
    marginBottom: spacing.md,
    backgroundColor: colors.surface,
  },
  badge: { ...typography.caption, color: colors.warning, marginBottom: spacing.xs },
  title: { ...typography.h3 },
  meta: { ...typography.bodySmall, color: colors.textSecondary, marginTop: spacing.xs },
});
