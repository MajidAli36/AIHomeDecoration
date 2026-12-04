import type { EstimateInput, RenovationEstimate } from '@/types/estimate';
import { apiRequest } from './client';

export const estimateApi = {
  list(): Promise<RenovationEstimate[]> {
    return apiRequest<RenovationEstimate[]>({ method: 'GET', url: '/api/estimates' });
  },

  create(input: EstimateInput): Promise<RenovationEstimate> {
    return apiRequest<RenovationEstimate>({ method: 'POST', url: '/api/estimates', data: input });
  },

  getById(id: string): Promise<RenovationEstimate> {
    return apiRequest<RenovationEstimate>({ method: 'GET', url: `/api/estimates/${id}` });
  },

  remove(id: string): Promise<void> {
    return apiRequest<void>({ method: 'DELETE', url: `/api/estimates/${id}` });
  },
};
