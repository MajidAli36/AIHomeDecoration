export type {
  EstimateCityId,
  EstimateCurrency,
  EstimateInput,
  EstimateLaborLine,
  EstimateLineCategory,
  EstimateMaterialLine,
  EstimateQualityTier,
  EstimateQuantitySummary,
  RenovationEstimate,
} from '@/types/estimate';

import type { AppCurrency, EstimateQualityTier } from '@/types/estimate';
import type { CountryCode } from '@/types/preferences';

export type RateSource = 'sample' | 'market_sample' | 'official' | 'dealer';

export interface RateLine {
  id: string;
  /** Localized display name for this country (e.g. Sarya vs Rebar). */
  name: string;
  category: string;
  unit: string;
  economy: number;
  standard: number;
  premium: number;
  lastUpdated: string;
  source: RateSource;
}

export interface CountryRateCard {
  countryCode: CountryCode;
  countryLabel: string;
  currency: AppCurrency;
  lastUpdated: string;
  source: RateSource;
  sourceNote?: string;
  scopeLabels: {
    structure: string;
    interior: string;
    exterior: string;
    labour: string;
  };
  quantityLabels: {
    brick: string;
    cement: string;
    sand: string;
    aggregate: string;
    steel: string;
  };
  rates: RateLine[];
}

/** @deprecated Use CountryRateCard — city books were removed. */
export type CityRateCard = CountryRateCard;

export function pickTierAmount(
  line: RateLine | undefined,
  tier: EstimateQualityTier = 'standard',
): number | undefined {
  if (!line) return undefined;
  return line[tier];
}

export function rateLineById(
  card: CountryRateCard,
  id: string,
): RateLine | undefined {
  return card.rates.find((r) => r.id === id);
}

export function localizedRateName(
  card: CountryRateCard,
  id: string,
  fallback: string,
): string {
  return rateLineById(card, id)?.name ?? fallback;
}

export function localizedRateUnit(
  card: CountryRateCard,
  id: string,
  fallback: string,
): string {
  return rateLineById(card, id)?.unit ?? fallback;
}

export function localizedRateCategory(
  card: CountryRateCard,
  id: string,
  fallback: string,
): string {
  return rateLineById(card, id)?.category ?? fallback;
}
