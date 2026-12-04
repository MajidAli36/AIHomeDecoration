import type { MaterialItem } from '@/types/material';
import { apiRequest } from './client';
import { mapMaterialFromApi } from './mappers';

export const materialApi = {
  async list(params?: { countryCode?: string; q?: string }): Promise<MaterialItem[]> {
    const query = new URLSearchParams();
    if (params?.countryCode) query.set('countryCode', params.countryCode);
    if (params?.q) query.set('q', params.q);
    const qs = query.toString();
    const raw = await apiRequest<unknown[]>({
      method: 'GET',
      url: `/api/materials${qs ? `?${qs}` : ''}`,
    });
    return raw.map((item) => mapMaterialFromApi(item as Parameters<typeof mapMaterialFromApi>[0]));
  },

  async getById(id: string): Promise<MaterialItem> {
    const raw = await apiRequest<Parameters<typeof mapMaterialFromApi>[0]>({
      method: 'GET',
      url: `/api/materials/${id}`,
    });
    return mapMaterialFromApi(raw);
  },
};
