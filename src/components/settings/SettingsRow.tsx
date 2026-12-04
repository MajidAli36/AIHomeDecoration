import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';

import { colors, radius, spacing, typography } from '@/theme';

interface SettingsRowProps {
  label: string;
  description?: string;
  value?: string;
  onPress?: () => void;
  destructive?: boolean;
  switchValue?: boolean;
  onSwitchChange?: (next: boolean) => void;
  icon?: keyof typeof Ionicons.glyphMap;
  testID?: string;
}

export function SettingsRow({
  label,
  description,
  value,
  onPress,
  destructive = false,
  switchValue,
  onSwitchChange,
  icon,
  testID,
}: SettingsRowProps) {
  const isToggle = typeof switchValue === 'boolean' && onSwitchChange;

  const content = (
    <>
      {icon ? (
        <Ionicons
          name={icon}
          size={20}
          color={destructive ? colors.error : colors.primaryDark}
        />
      ) : null}
      <View style={styles.textBlock}>
        <Text style={[styles.label, destructive && styles.destructive]}>{label}</Text>
        {description ? <Text style={styles.description}>{description}</Text> : null}
      </View>
      {value && !isToggle ? <Text style={styles.value}>{value}</Text> : null}
      {isToggle ? (
        <Switch
          value={switchValue}
          onValueChange={onSwitchChange}
          trackColor={{ false: colors.border, true: colors.primaryLight }}
          thumbColor={switchValue ? colors.primary : colors.surface}
          accessibilityLabel={label}
        />
      ) : onPress ? (
        <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
      ) : null}
    </>
  );

  if (isToggle) {
    return (
      <View style={styles.row} testID={testID}>
        {content}
      </View>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [styles.row, pressed && onPress ? styles.pressed : null]}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={label}
      testID={testID}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pressed: {
    opacity: 0.92,
  },
  textBlock: {
    flex: 1,
    gap: 2,
  },
  label: {
    ...typography.label,
    color: colors.textPrimary,
  },
  description: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  value: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    maxWidth: '40%',
    textAlign: 'right',
  },
  destructive: {
    color: colors.error,
  },
});
