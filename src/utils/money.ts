import { getRegionProfile } from '@/config/regions';
import type { AppCurrency } from '@/types/estimate';
import type { CountryCode } from '@/types/preferences';

/** Active display currency for shared formatters (set from preferences hydrate). */
let activeCurrency: AppCurrency = 'PKR';
let activeCountry: CountryCode = 'PK';

const FALLBACK_RATES: Record<AppCurrency, number> = {
  PKR: 1,
  USD: 278,
  AED: 76,
  GBP: 350,
  EUR: 300,
};

export function setActiveMoneyContext(countryCode: CountryCode, currency: AppCurrency) {
  activeCountry = countryCode;
  activeCurrency = currency;
}

export function getActiveMoneyContext() {
  return { countryCode: activeCountry, currency: activeCurrency };
}

/** Convert a PKR-authored sample amount into a regional display amount. */
export function convertFromPkr(amountPkr: number, to: AppCurrency = activeCurrency): number {
  const safe = Number.isFinite(amountPkr) ? amountPkr : 0;
  if (to === 'PKR') return safe;
  const perUnit =
    getRegionProfile(activeCountry).currency === to
      ? getRegionProfile(activeCountry).pkrPerUnit
      : FALLBACK_RATES[to] ?? 278;
  return safe / perUnit;
}

export function formatMoneyAmount(
  amount: number,
  currency: AppCurrency = activeCurrency,
  opts?: { compact?: boolean; maximumFractionDigits?: number },
): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  if (currency === 'PKR' && opts?.compact) {
    return formatPkrCompactLocal(safe);
  }
  const digits = opts?.maximumFractionDigits ?? (currency === 'PKR' ? 0 : 2);
  const formatted = safe.toLocaleString('en-US', {
    minimumFractionDigits: currency === 'PKR' ? 0 : Math.min(2, digits),
    maximumFractionDigits: digits,
  });
  return `${currency} ${formatted}`;
}

function formatPkrCompactLocal(amount: number): string {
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

/**
 * Format a catalogue / estimate amount.
 * PKR-authored amounts convert to the active regional currency for display.
 */
export function formatRegionalPrice(
  amount: number,
  sourceCurrency: AppCurrency | string = 'PKR',
  unit?: string | null,
): string {
  const source = (sourceCurrency as AppCurrency) || 'PKR';
  const displayCurrency = activeCurrency;
  const value =
    source === 'PKR' && displayCurrency !== 'PKR'
      ? convertFromPkr(amount, displayCurrency)
      : amount;
  const shown = source === 'PKR' ? displayCurrency : source;
  const formatted = formatMoneyAmount(value, shown, {
    compact: shown === 'PKR' && Math.abs(value) >= 100_000,
    maximumFractionDigits: shown === 'PKR' ? 0 : 2,
  });
  if (!unit) return formatted;
  const clean = unit.replace(/^\s*\/\s*/, '').trim();
  return `${formatted} / ${clean}`;
}
