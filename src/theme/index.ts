import { colors } from './colors';
import { radius } from './radius';
import { shadows } from './shadows';
import { spacing } from './spacing';
import { typography, fontSizes, fontWeights, lineHeights } from './typography';

export const theme = {
  colors,
  typography,
  spacing,
  radius,
  shadows,
  fontSizes,
  fontWeights,
  lineHeights,
} as const;

export type AppTheme = typeof theme;

export { colors, lightColors, darkColors } from './colors';
export type { ThemeColors, ColorToken } from './colors';
export { typography, fontSizes, fontWeights, lineHeights, fontFamilies } from './typography';
export { spacing } from './spacing';
export { radius } from './radius';
export { shadows } from './shadows';
export { ThemeProvider, useTheme } from './ThemeProvider';
export type { ThemeValue, ColorScheme } from './ThemeProvider';
