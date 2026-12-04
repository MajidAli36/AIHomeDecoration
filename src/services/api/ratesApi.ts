import type { CountryRateCard } from '@/services/estimates/types';
import { apiRequest } from './client';

export const ratesApi = {
  getCountryBook(countryCode: string): Promise<CountryRateCard> {
    return apiRequest<CountryRateCard>({
      method: 'GET',
      url: `/api/rates/${countryCode.toUpperCase()}`,
    });
  },
};
