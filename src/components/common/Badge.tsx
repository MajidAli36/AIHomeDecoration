import { StyleSheet, Text, View, ViewStyle } from 'react-native';

import { radius, spacing, typography, useTheme } from '@/theme';

type BadgeTone = 'neutral' | 'primary' | 'success' | 'warning' | 'error';

interface BadgeProps {
  label: string;
  tone?: BadgeTone;
  style?: ViewStyle;
}

export function Badge({ label, tone = 'neutral', style }: BadgeProps) {
  const { colors } = useTheme();
  const toneStyles: Record<BadgeTone, { bg: string; text: string }> = {
    neutral: { bg: colors.primaryLight, text: colors.textSecondary },
    primary: { bg: colors.primaryLight, text: colors.primaryDark },
    success: { bg: colors.successSurface, text: colors.success },
    warning: { bg: colors.warningSurface, text: colors.warning },
    error: { bg: colors.errorSurface, text: colors.error },
  };
  const palette = toneStyles[tone];

  return (
    <View style={[styles.badge, { backgroundColor: palette.bg }, style]}>
      <Text style={[styles.label, { color: palette.text }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.sm,
  },
  label: {
    ...typography.caption,
    fontWeight: '600',
  },
});
