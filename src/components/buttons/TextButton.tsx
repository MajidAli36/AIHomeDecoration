import { Text } from 'react-native';

import { PressableScale } from '@/components/motion/PressableScale';
import { useTheme } from '@/theme';

interface TextButtonProps {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}

export function TextButton({ label, onPress, disabled }: TextButtonProps) {
  const { colors, typography, spacing } = useTheme();

  return (
    <PressableScale
      onPress={onPress}
      disabled={disabled}
      accessibilityLabel={label}
      style={{
        minHeight: 44,
        paddingHorizontal: spacing.sm,
        justifyContent: 'center',
        opacity: disabled ? 0.45 : 1,
      }}
    >
      <Text style={[typography.headline, { color: colors.accent }]}>{label}</Text>
    </PressableScale>
  );
}
