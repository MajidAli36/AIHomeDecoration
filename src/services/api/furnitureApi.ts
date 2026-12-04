import type { FurnitureItem } from '@/types/furniture';
import { apiRequest } from './client';
import { mapFurnitureFromApi } from './mappers';

export const furnitureApi = {
  async list(params?: { countryCode?: string; q?: string }): Promise<FurnitureItem[]> {
    const query = new URLSearchParams();
    if (params?.countryCode) query.set('countryCode', params.countryCode);
    if (params?.q) query.set('q', params.q);
    const qs = query.toString();
    const raw = await apiRequest<unknown[]>({
      method: 'GET',
      url: `/api/furniture${qs ? `?${qs}` : ''}`,
    });
    return raw.map((item) => mapFurnitureFromApi(item as Parameters<typeof mapFurnitureFromApi>[0]));
  },

  async getById(id: string): Promise<FurnitureItem> {
    const raw = await apiRequest<Parameters<typeof mapFurnitureFromApi>[0]>({
      method: 'GET',
      url: `/api/furniture/${id}`,
    });
    return mapFurnitureFromApi(raw);
  },
};
