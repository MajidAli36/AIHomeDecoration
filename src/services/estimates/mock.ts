import { STORAGE_KEYS } from '@/constants/storageKeys';
import { asyncStorage } from '@/services/storage';
import type { EstimateInput, RenovationEstimate } from '@/types/estimate';
import type { CountryCode } from '@/types/preferences';
import { buildRenovationEstimate } from '@/utils/estimates';
import { getRateCard, listRateCards } from '@/services/rates/resolveRates';

import type { CountryRateCard } from './types';

export const estimatesMock = {
  async list(): Promise<RenovationEstimate[]> {
    return (await asyncStorage.getItem<RenovationEstimate[]>(STORAGE_KEYS.ESTIMATES)) ?? [];
  },

  async create(input: EstimateInput): Promise<RenovationEstimate> {
    const estimate = buildRenovationEstimate(input);
    const existing =
      (await asyncStorage.getItem<RenovationEstimate[]>(STORAGE_KEYS.ESTIMATES)) ?? [];
    await asyncStorage.setItem(STORAGE_KEYS.ESTIMATES, [estimate, ...existing]);
    return estimate;
  },

  async getById(id: string): Promise<RenovationEstimate | undefined> {
    const all = await this.list();
    return all.find((e) => e.id === id);
  },

  async remove(id: string): Promise<void> {
    const all = await this.list();
    await asyncStorage.setItem(
      STORAGE_KEYS.ESTIMATES,
      all.filter((e) => e.id !== id),
    );
  },

  getRateCard(countryCode: CountryCode = 'PK'): CountryRateCard {
    return getRateCard(countryCode);
  },

  listRateCards(): CountryRateCard[] {
    return listRateCards();
  },
};
