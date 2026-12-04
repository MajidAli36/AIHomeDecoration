import { StyleSheet, Text, View } from 'react-native';

import { MOCK_MODE_BANNER } from '@/mocks';
import { colors, radius, spacing, typography } from '@/theme';
import { isMockMode } from '@/utils/env';

interface MockModeBannerProps {
  compact?: boolean;
  message?: string;
}

export function MockModeBanner({ compact = false, message }: MockModeBannerProps) {
  if (!isMockMode()) return null;

  return (
    <View
      style={[styles.banner, compact && styles.compact]}
      accessibilityRole="text"
      accessibilityLabel={message ?? MOCK_MODE_BANNER}
    >
      <Text style={styles.text}>{message ?? MOCK_MODE_BANNER}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  compact: {
    borderRadius: radius.md,
    paddingVertical: spacing.xs,
  },
  text: {
    ...typography.caption,
    color: colors.primaryDark,
    textAlign: 'center',
  },
});
