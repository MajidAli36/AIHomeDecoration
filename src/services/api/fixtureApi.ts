import type { FixtureCatalogueItem } from '@/types/fixture';
import { apiRequest } from './client';

export const fixtureApi = {
  async list(params?: { category?: string }): Promise<FixtureCatalogueItem[]> {
    const query = new URLSearchParams();
    if (params?.category) query.set('category', params.category);
    const qs = query.toString();
    return apiRequest<FixtureCatalogueItem[]>({
      method: 'GET',
      url: `/api/fixtures${qs ? `?${qs}` : ''}`,
    });
  },

  async getById(id: string): Promise<FixtureCatalogueItem> {
    return apiRequest<FixtureCatalogueItem>({ method: 'GET', url: `/api/fixtures/${id}` });
  },
};
