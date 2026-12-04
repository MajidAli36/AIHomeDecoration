import { SAMPLE_RATES_PKR } from '@/constants/sampleRates';
import pk from '@/data/rates/countries/PK.json';
import us from '@/data/rates/countries/US.json';
import ae from '@/data/rates/countries/AE.json';
import gb from '@/data/rates/countries/GB.json';
import sa from '@/data/rates/countries/SA.json';
import other from '@/data/rates/countries/OTHER.json';
import type { EstimateQualityTier } from '@/types/estimate';
import type { CountryCode } from '@/types/preferences';
import type { CountryRateCard } from '@/services/estimates/types';
import { pickTierAmount } from '@/services/estimates/types';

const COUNTRY_CARDS: Record<CountryCode, CountryRateCard> = {
  PK: pk as CountryRateCard,
  US: us as CountryRateCard,
  AE: ae as CountryRateCard,
  GB: gb as CountryRateCard,
  SA: sa as CountryRateCard,
  OTHER: other as CountryRateCard,
};

export type SampleRatesShape = { -readonly [K in keyof typeof SAMPLE_RATES_PKR]: number };

/** Country-wise rate book (not city). */
export function getRateCard(countryCode: CountryCode = 'PK'): CountryRateCard {
  return COUNTRY_CARDS[countryCode] ?? COUNTRY_CARDS.OTHER;
}

export function listRateCards(): CountryRateCard[] {
  return Object.values(COUNTRY_CARDS);
}

/** Map a country rate book into the SAMPLE_RATES shape used by the estimator. */
export function sampleRatesFromCard(
  card: CountryRateCard,
  tier: EstimateQualityTier = 'standard',
  base: SampleRatesShape = { ...SAMPLE_RATES_PKR },
): SampleRatesShape {
  const byId = Object.fromEntries(card.rates.map((r) => [r.id, r]));
  const pick = (id: string, fallback: number) =>
    pickTierAmount(byId[id], tier) ?? fallback;

  const masonDay = pick('labour_mason', base.laborMasonPerHour * 8);
  const finisherHour = pick('labour_finisher', base.laborFinisherPerHour);

  return {
    ...base,
    brickPerPiece: pick('brick', base.brickPerPiece),
    cementBag: pick('cement', base.cementBag),
    sandCft: pick('sand', base.sandCft),
    aggregateCft: pick('bajri', base.aggregateCft),
    steelKg: pick('steel_g60', pick('steel_g40', base.steelKg)),
    interiorPlasterPerSqm: pick('interior_plaster', base.interiorPlasterPerSqm),
    exteriorPlasterPerSqm: pick('exterior_plaster', base.exteriorPlasterPerSqm),
    wallPaintPerLitre: pick('wall_paint', base.wallPaintPerLitre),
    exteriorPaintPerLitre: pick('exterior_paint', base.exteriorPaintPerLitre),
    floorTilePerSqm: pick('floor_tile', base.floorTilePerSqm),
    wallpaperPerRoll: pick('wallpaper', base.wallpaperPerRoll),
    ceilingPerSqm: pick('ceiling', base.ceilingPerSqm),
    skirtingPerMeter: pick('skirting', base.skirtingPerMeter),
    curtainPerMeterWidth: pick('curtain', base.curtainPerMeterWidth),
    doorInstallEach: pick('door_install', base.doorInstallEach),
    windowInstallEach: pick('window_install', base.windowInstallEach),
    laborMasonPerHour: Math.round(masonDay / 8),
    laborFinisherPerHour: finisherHour,
  };
}

export function resolveSteelKgPrice(
  card: CountryRateCard,
  tier: EstimateQualityTier = 'standard',
): number {
  const g60 = card.rates.find((r) => r.id === 'steel_g60');
  const g40 = card.rates.find((r) => r.id === 'steel_g40');
  return pickTierAmount(g60, tier) ?? pickTierAmount(g40, tier) ?? SAMPLE_RATES_PKR.steelKg;
}
