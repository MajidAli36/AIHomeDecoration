import type { DesignStyle } from '@/types/style';
import { apiRequest } from './client';

export const styleApi = {
  async list(): Promise<DesignStyle[]> {
    return apiRequest<DesignStyle[]>({ method: 'GET', url: '/api/styles' });
  },

  async getById(id: string): Promise<DesignStyle> {
    return apiRequest<DesignStyle>({ method: 'GET', url: `/api/styles/${id}` });
  },
};
