import { ActivityIndicator, StyleSheet, Text, type ViewStyle } from 'react-native';

import { PressableScale } from '@/components/motion/PressableScale';
import { useTheme } from '@/theme';

interface SecondaryButtonProps {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  style?: ViewStyle;
  testID?: string;
}

export function SecondaryButton({
  label,
  onPress,
  disabled = false,
  loading = false,
  fullWidth = true,
  style,
  testID = 'secondary-button',
}: SecondaryButtonProps) {
  const { colors, typography, radius, spacing } = useTheme();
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
          backgroundColor: colors.surfaceMuted,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: colors.border,
          alignItems: 'center',
          justifyContent: 'center',
          opacity: isDisabled ? 0.5 : 1,
          alignSelf: fullWidth ? 'stretch' : 'auto',
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={colors.accent} />
      ) : (
        <Text style={[typography.button, { color: colors.textPrimary }]}>{label}</Text>
      )}
    </PressableScale>
  );
}
