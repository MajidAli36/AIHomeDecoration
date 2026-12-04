/** Shared display helpers — keep labels consistent across catalogues and screens. */

import {
  formatMoneyAmount,
  formatRegionalPrice,
  getActiveMoneyContext,
} from '@/utils/money';

/**
 * Region-aware price label.
 * Catalogue/estimate numbers are authored in PKR and converted when the active
 * region uses USD/AED/GBP/etc. Pass an explicit currency only for already-converted values.
 */
export function formatPrice(
  amount: number,
  currency: string = 'PKR',
  unit?: string | null,
): string {
  return formatRegionalPrice(amount, currency, unit);
}

/** Full money display for PKR-authored totals (respects active region). */
export function formatPKR(amount: number, opts?: { compact?: boolean }): string {
  const { currency } = getActiveMoneyContext();
  if (opts?.compact && currency === 'PKR') return formatPKRCompact(amount);
  if (currency === 'PKR') {
    return formatMoneyAmount(amount, 'PKR', { compact: opts?.compact });
  }
  return formatRegionalPrice(amount, 'PKR');
}

/** Compact Pakistan-style: lakh / crore (PKR only). */
export function formatPKRCompact(amount: number): string {
  const n = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';
  if (n >= 10_000_000) {
    const crore = n / 10_000_000;
    return `${sign}PKR ${crore.toFixed(crore >= 10 ? 1 : 2)} crore`;
  }
  if (n >= 100_000) {
    const lakh = n / 100_000;
    return `${sign}PKR ${lakh.toFixed(lakh >= 10 ? 1 : 2)} lakh`;
  }
  return formatMoneyAmount(amount, 'PKR');
}

/** Unit shown once — same behaviour as formatPrice with unit. */
export function formatUnitPrice(amount: number, unit: string, currency = 'PKR'): string {
  return formatPrice(amount, currency, unit);
}

export function pluralize(count: number, singular: string, plural?: string): string {
  const word = count === 1 ? singular : (plural ?? `${singular}s`);
  return `${count} ${word}`;
}

/** Furniture dimensions: data order is widthCm, heightCm, depthCm → W · D · H */
export function formatDimensionsCm(widthCm: number, heightCm: number, depthCm: number): string {
  return `W ${widthCm} · D ${depthCm} · H ${heightCm} cm`;
}

export function formatLocaleDate(input: string | number | Date, locale = 'en-GB'): string {
  const date = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString(locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

/** Alias for plan naming: "28 Nov 2026". */
export function formatDate(input: string | number | Date, locale = 'en-GB'): string {
  return formatLocaleDate(input, locale);
}

export function greetingForHour(hour = new Date().getHours()): string {
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function sentenceCase(label: string): string {
  const trimmed = label.trim();
  if (!trimmed) return trimmed;
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}
