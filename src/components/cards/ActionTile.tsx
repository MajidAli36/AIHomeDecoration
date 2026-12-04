import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { Badge } from '@/components/common/Badge';
import { PressableScale } from '@/components/motion/PressableScale';
import { useTheme } from '@/theme';

interface ActionTileProps {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  /** Small status chip, e.g. "Preview". */
  badge?: string;
}

export function ActionTile({ label, icon, onPress, badge }: ActionTileProps) {
  const { colors, typography, radius, spacing, shadows } = useTheme();
  const a11y = badge ? `${label}, ${badge}` : label;

  return (
    <PressableScale
      onPress={onPress}
      accessibilityLabel={a11y}
      style={[
        styles.tile,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderRadius: radius.lg,
          padding: spacing.lg,
          ...shadows.sm,
        },
      ]}
    >
      <View style={styles.topRow}>
        <View
          style={[
            styles.iconWrap,
            {
              backgroundColor: colors.accentMuted,
              borderRadius: radius.md,
            },
          ]}
        >
          <Ionicons name={icon} size={28} color={colors.accent} />
        </View>
        {badge ? <Badge label={badge} tone="warning" /> : null}
      </View>
      <Text
        style={[typography.subhead, { color: colors.textPrimary, fontWeight: '600' }]}
        numberOfLines={2}
      >
        {label}
      </Text>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  tile: {
    flexGrow: 1,
    flexBasis: '46%',
    maxWidth: '48.5%',
    minHeight: 112,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 12,
    justifyContent: 'space-between',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  iconWrap: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
