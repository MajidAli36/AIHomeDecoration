import { estimateApi } from '@/services/api/estimateApi';
import { ratesApi } from '@/services/api/ratesApi';
import {
  getRateCard as getBundledRateCard,
  listRateCards as listBundledRateCards,
} from '@/services/rates/resolveRates';
import type { EstimateInput, RenovationEstimate } from '@/types/estimate';
import type { CountryCode } from '@/types/preferences';

import type { CountryRateCard } from './types';

export type * from './types';

const rateCache = new Map<string, CountryRateCard>();

export interface EstimatesService {
  list: () => Promise<RenovationEstimate[]>;
  create: (input: EstimateInput) => Promise<RenovationEstimate>;
  getById: (id: string) => Promise<RenovationEstimate | undefined>;
  remove: (id: string) => Promise<void>;
  /** Sync card for UI — prefers API cache, else bundled country JSON. */
  getRateCard: (countryCode?: CountryCode) => CountryRateCard;
  /** Prefetch country book from API into memory cache. */
  prefetchRateCard: (countryCode?: CountryCode) => Promise<CountryRateCard>;
  listRateCards: () => CountryRateCard[];
}

export const estimatesService: EstimatesService = {
  list: () => estimateApi.list(),
  create: (input) => estimateApi.create(input),
  getById: async (id) => {
    try {
      return await estimateApi.getById(id);
    } catch {
      return undefined;
    }
  },
  remove: (id) => estimateApi.remove(id),
  getRateCard: (countryCode = 'PK') =>
    rateCache.get(countryCode) ?? getBundledRateCard(countryCode),
  prefetchRateCard: async (countryCode = 'PK') => {
    try {
      const book = await ratesApi.getCountryBook(countryCode);
      rateCache.set(countryCode, book);
      return book;
    } catch {
      const fallback = getBundledRateCard(countryCode);
      rateCache.set(countryCode, fallback);
      return fallback;
    }
  },
  listRateCards: () => listBundledRateCards(),
};
