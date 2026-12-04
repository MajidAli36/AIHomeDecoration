import { TextStyle, Platform } from 'react-native';

import { lightColors } from './colors';

export const fontFamilies = {
  regular: Platform.select({ ios: 'System', android: 'Roboto', default: 'System' })!,
  medium: Platform.select({ ios: 'System', android: 'Roboto', default: 'System' })!,
  semibold: Platform.select({ ios: 'System', android: 'Roboto', default: 'System' })!,
  bold: Platform.select({ ios: 'System', android: 'Roboto', default: 'System' })!,
} as const;

export const fontSizes = {
  caption: 12,
  footnote: 13,
  subhead: 15,
  callout: 16,
  body: 17,
  headline: 17,
  title2: 22,
  title1: 28,
  largeTitle: 34,
  /** Legacy aliases */
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 20,
  '2xl': 24,
  '3xl': 28,
  '4xl': 34,
} as const;

export const lineHeights = {
  tight: 1.2,
  normal: 1.4,
  relaxed: 1.6,
} as const;

export const fontWeights = {
  regular: '400' as TextStyle['fontWeight'],
  medium: '500' as TextStyle['fontWeight'],
  semibold: '600' as TextStyle['fontWeight'],
  bold: '700' as TextStyle['fontWeight'],
};

const base = {
  fontFamily: fontFamilies.regular,
  color: lightColors.textPrimary,
} satisfies TextStyle;

export const typography = {
  largeTitle: {
    ...base,
    fontSize: 34,
    lineHeight: 41,
    fontWeight: fontWeights.bold,
    letterSpacing: -0.4,
  } satisfies TextStyle,
  title1: {
    ...base,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: fontWeights.bold,
    letterSpacing: -0.3,
  } satisfies TextStyle,
  title2: {
    ...base,
    fontSize: 22,
    lineHeight: 28,
    fontWeight: fontWeights.semibold,
    letterSpacing: -0.2,
  } satisfies TextStyle,
  headline: {
    ...base,
    fontSize: 17,
    lineHeight: 22,
    fontWeight: fontWeights.semibold,
  } satisfies TextStyle,
  body: {
    ...base,
    fontSize: 17,
    lineHeight: 22,
    fontWeight: fontWeights.regular,
  } satisfies TextStyle,
  callout: {
    ...base,
    fontSize: 16,
    lineHeight: 21,
    fontWeight: fontWeights.regular,
  } satisfies TextStyle,
  subhead: {
    ...base,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: fontWeights.regular,
    color: lightColors.textSecondary,
  } satisfies TextStyle,
  footnote: {
    ...base,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: fontWeights.regular,
    color: lightColors.textSecondary,
  } satisfies TextStyle,
  caption: {
    ...base,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: fontWeights.medium,
    color: lightColors.textTertiary,
  } satisfies TextStyle,
  button: {
    ...base,
    fontSize: 17,
    lineHeight: 22,
    fontWeight: fontWeights.semibold,
    color: lightColors.white,
  } satisfies TextStyle,
  /**
   * @deprecated Prefer Apple-style tokens: largeTitle, title1, title2, headline, body, subhead, footnote, caption.
   * Legacy aliases kept for existing screens — migrate gradually (Phase 0.7).
   */
  display: {
    ...base,
    fontSize: 34,
    lineHeight: 41,
    fontWeight: fontWeights.bold,
    letterSpacing: -0.4,
  } satisfies TextStyle,
  h1: {
    ...base,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: fontWeights.bold,
  } satisfies TextStyle,
  h2: {
    ...base,
    fontSize: 22,
    lineHeight: 28,
    fontWeight: fontWeights.semibold,
  } satisfies TextStyle,
  h3: {
    ...base,
    fontSize: 17,
    lineHeight: 22,
    fontWeight: fontWeights.semibold,
  } satisfies TextStyle,
  bodySmall: {
    ...base,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: fontWeights.regular,
    color: lightColors.textSecondary,
  } satisfies TextStyle,
  label: {
    ...base,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: fontWeights.medium,
  } satisfies TextStyle,
} as const;

export type TypographyVariant = keyof typeof typography;
