import { StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, typography } from '@/theme';

interface ProgressIndicatorProps {
  progress: number;
  label?: string;
  showPercentage?: boolean;
}

export function ProgressIndicator({
  progress,
  label,
  showPercentage = true,
}: ProgressIndicatorProps) {
  const clamped = Math.max(0, Math.min(1, progress));
  const percent = Math.round(clamped * 100);

  return (
    <View style={styles.container} accessibilityRole="progressbar" accessibilityValue={{
      min: 0,
      max: 100,
      now: percent,
    }}>
      {(label || showPercentage) && (
        <View style={styles.row}>
          {label ? <Text style={styles.label}>{label}</Text> : <View />}
          {showPercentage ? <Text style={styles.percent}>{percent}%</Text> : null}
        </View>
      )}
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${percent}%` }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    ...typography.label,
  },
  percent: {
    ...typography.caption,
    color: colors.primaryDark,
  },
  track: {
    height: 8,
    borderRadius: radius.full,
    backgroundColor: colors.primaryLight,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: radius.full,
  },
});
