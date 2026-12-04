import { Platform, ViewStyle } from 'react-native';

type ShadowStyle = Pick<
  ViewStyle,
  'shadowColor' | 'shadowOffset' | 'shadowOpacity' | 'shadowRadius' | 'elevation'
>;

const soft = (
  opacity: number,
  radius: number,
  offsetY: number,
  elevation: number,
): ShadowStyle => ({
  shadowColor: '#000000',
  shadowOffset: { width: 0, height: offsetY },
  shadowOpacity: Platform.OS === 'ios' ? opacity : 0,
  shadowRadius: radius,
  elevation: Platform.OS === 'android' ? elevation : 0,
});

/** Prefer hairline borders; shadows stay barely visible. */
export const shadows = {
  none: soft(0, 0, 0, 0),
  sm: soft(0.04, 8, 2, 1),
  md: soft(0.06, 16, 6, 2),
  lg: soft(0.08, 24, 10, 3),
  xl: soft(0.1, 32, 14, 4),
} as const;

export type ShadowToken = keyof typeof shadows;
