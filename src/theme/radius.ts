export const radius = {
  none: 0,
  xs: 6,
  sm: 10,
  md: 16,
  lg: 24,
  xl: 24,
  '2xl': 28,
  pill: 999,
  full: 999,
} as const;

export type RadiusToken = keyof typeof radius;
