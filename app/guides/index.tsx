import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { PrimaryButton, Screen } from '@/components';
import { routes } from '@/constants/routes';
import { GUIDES } from '@/mocks/guides';
import { colors, radius, spacing, typography } from '@/theme';

export default function GuidesIndexScreen() {
  return (
    <Screen scroll>
      <Text style={styles.lead}>
        Placeholder articles for renovation planning. Not professional advice.
      </Text>
      {GUIDES.map((guide) => (
        <View key={guide.id} style={styles.card}>
          <Text style={styles.badge}>Placeholder</Text>
          <Text style={styles.title}>{guide.title}</Text>
          <Text style={styles.meta}>{guide.summary}</Text>
          <PrimaryButton
            label="Read"
            onPress={() => router.push(routes.guideDetails(guide.id))}
            style={{ marginTop: spacing.md }}
          />
        </View>
      ))}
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
