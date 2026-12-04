import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { PressableScale } from '@/components/motion/PressableScale';
import { useTheme } from '@/theme';

interface ListRowProps {
  label: string;
  value?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  onPress?: () => void;
  destructive?: boolean;
  showChevron?: boolean;
  isLast?: boolean;
}

export function ListRow({
  label,
  value,
  icon,
  onPress,
  destructive,
  showChevron = true,
  isLast,
}: ListRowProps) {
  const { colors, typography, spacing } = useTheme();
  const labelColor = destructive ? colors.danger : colors.textPrimary;

  return (
    <PressableScale
      onPress={onPress}
      accessibilityLabel={label}
      style={[
        styles.row,
        {
          paddingHorizontal: spacing.lg,
          minHeight: 52,
          borderBottomWidth: isLast ? 0 : StyleSheet.hairlineWidth,
          borderBottomColor: colors.divider,
        },
      ]}
    >
      {icon ? (
        <Ionicons
          name={icon}
          size={22}
          color={destructive ? colors.danger : colors.accent}
          style={{ marginRight: spacing.md }}
        />
      ) : null}
      <Text style={[typography.body, { color: labelColor, flex: 1 }]} numberOfLines={1}>
        {label}
      </Text>
      {value ? (
        <Text style={[typography.subhead, { color: colors.textSecondary, marginRight: 6 }]} numberOfLines={1}>
          {value}
        </Text>
      ) : null}
      {showChevron && onPress && !destructive ? (
        <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} />
      ) : null}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
