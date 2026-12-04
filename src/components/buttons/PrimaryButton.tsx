import { ActivityIndicator, StyleSheet, Text, type ViewStyle } from 'react-native';

import { PressableScale } from '@/components/motion/PressableScale';
import { useTheme } from '@/theme';

interface PrimaryButtonProps {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  style?: ViewStyle;
  accessibilityHint?: string;
  testID?: string;
}

export function PrimaryButton({
  label,
  onPress,
  disabled = false,
  loading = false,
  fullWidth = true,
  style,
  testID = 'primary-button',
}: PrimaryButtonProps) {
  const { colors, typography, radius, spacing, shadows } = useTheme();
  const isDisabled = disabled || loading;

  return (
    <PressableScale
      onPress={onPress}
      disabled={isDisabled}
      accessibilityLabel={label}
      testID={testID}
      style={[
        {
          minHeight: 52,
          paddingHorizontal: spacing['2xl'],
          borderRadius: radius.md,
          backgroundColor: colors.accent,
          alignItems: 'center',
          justifyContent: 'center',
          opacity: isDisabled ? 0.5 : 1,
          alignSelf: fullWidth ? 'stretch' : 'auto',
          ...shadows.sm,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={colors.white} />
      ) : (
        <Text style={[typography.button, { color: colors.white }]}>{label}</Text>
      )}
    </PressableScale>
  );
}

const styles = StyleSheet.create({});
