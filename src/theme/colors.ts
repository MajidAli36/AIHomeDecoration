/**
 * AIHomeDecoration premium palette — calm warm neutrals + sparingly used accent.
 */

export const lightColors = {
  background: '#F7F7F5',
  surface: '#FFFFFF',
  surfaceMuted: '#F0EFEC',
  textPrimary: '#111111',
  textSecondary: '#6B6B6F',
  textTertiary: '#9C9CA0',
  /** Deep sage — primary buttons, active tab, links only */
  accent: '#2F5D50',
  accentMuted: '#E8F0ED',
  primary: '#2F5D50',
  primaryDark: '#244A40',
  primaryLight: '#E8F0ED',
  border: 'rgba(0,0,0,0.06)',
  divider: 'rgba(0,0,0,0.06)',
  success: '#3D7A5F',
  successSurface: '#E6F7F0',
  warning: '#B07D2A',
  warningSurface: '#FFF6E8',
  error: '#B54A4A',
  errorSurface: '#FDECEC',
  danger: '#B54A4A',
  overlay: 'rgba(17, 17, 17, 0.4)',
  transparent: 'transparent',
  white: '#FFFFFF',
  black: '#000000',
  tabBar: 'rgba(247, 247, 245, 0.86)',
} as const;

export const darkColors = {
  background: '#0E0E10',
  surface: '#1A1A1D',
  surfaceMuted: '#232327',
  textPrimary: '#F5F5F7',
  textSecondary: '#A1A1A6',
  textTertiary: '#6E6E73',
  accent: '#5B9A88',
  accentMuted: '#1C2E28',
  primary: '#5B9A88',
  primaryDark: '#7AB5A3',
  primaryLight: '#1C2E28',
  border: 'rgba(255,255,255,0.08)',
  divider: 'rgba(255,255,255,0.08)',
  success: '#5FA884',
  successSurface: '#143528',
  warning: '#C9993F',
  warningSurface: '#3A2E18',
  error: '#D16B6B',
  errorSurface: '#3A1C1C',
  danger: '#D16B6B',
  overlay: 'rgba(0, 0, 0, 0.55)',
  transparent: 'transparent',
  white: '#FFFFFF',
  black: '#000000',
  tabBar: 'rgba(14, 14, 16, 0.88)',
} as const;

export type ThemeColors = { [K in keyof typeof lightColors]: string };

/** Default export for StyleSheet modules — light mode. Prefer useTheme().colors in components. */
export const colors: ThemeColors = { ...lightColors };

export type ColorToken = keyof typeof lightColors;
