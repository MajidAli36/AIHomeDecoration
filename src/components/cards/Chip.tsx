import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/theme';

interface ChipProps {
  label: string;
  tone?: 'neutral' | 'accent' | 'success' | 'warning';
}

export function Chip({ label, tone = 'neutral' }: ChipProps) {
  const { colors, typography, radius, spacing } = useTheme();

  const bg =
    tone === 'accent'
      ? colors.accentMuted
      : tone === 'success'
        ? colors.accentMuted
        : tone === 'warning'
          ? colors.surfaceMuted
          : colors.surfaceMuted;
  const fg =
    tone === 'accent' || tone === 'success' ? colors.accent : colors.textSecondary;

  return (
    <View
      style={[
        styles.chip,
        {
          backgroundColor: bg,
          borderRadius: radius.pill,
          paddingHorizontal: spacing.sm,
          paddingVertical: spacing.xs,
        },
      ]}
    >
      <Text style={[typography.footnote, { color: fg, fontWeight: '600' }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    alignSelf: 'flex-start',
  },
});
