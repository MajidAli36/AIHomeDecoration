import { PropsWithChildren } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { spacing, typography } from '@/theme';

interface SettingsSectionProps extends PropsWithChildren {
  title: string;
  subtitle?: string;
}

export function SettingsSection({ title, subtitle, children }: SettingsSectionProps) {
  return (
    <View style={styles.section}>
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      <View style={styles.stack}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.sm,
    marginBottom: spacing['2xl'],
  },
  title: {
    ...typography.h3,
  },
  subtitle: {
    ...typography.caption,
    marginBottom: spacing.xs,
  },
  stack: {
    gap: spacing.sm,
  },
});
