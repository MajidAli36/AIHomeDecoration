import type { Contractor, Quote, QuoteRequest } from '@/types/contractor';
import { apiRequest } from './client';

export const contractorApi = {
  async list(params?: {
    cityId?: string;
    category?: string;
    q?: string;
  }): Promise<Contractor[]> {
    const query = new URLSearchParams();
    if (params?.cityId) query.set('cityId', params.cityId);
    if (params?.category) query.set('category', params.category);
    if (params?.q) query.set('q', params.q);
    const qs = query.toString();
    return apiRequest<Contractor[]>({
      method: 'GET',
      url: `/api/contractors${qs ? `?${qs}` : ''}`,
    });
  },

  async getById(id: string): Promise<Contractor> {
    return apiRequest<Contractor>({ method: 'GET', url: `/api/contractors/${id}` });
  },

  async listQuotes(): Promise<{ requests: QuoteRequest[]; quotes: Quote[] }> {
    return apiRequest({ method: 'GET', url: '/api/contractors/quotes' });
  },

  async requestQuotes(input: {
    estimateId: string;
    projectId: string;
    contractorIds: string[];
    message: string;
    estimateTotal?: number;
  }): Promise<{ request: QuoteRequest; quotes: Quote[] }> {
    return apiRequest({
      method: 'POST',
      url: '/api/contractors/quotes/request',
      data: input,
    });
  },

  async acceptQuote(quoteId: string): Promise<{ request: QuoteRequest; quote: Quote }> {
    return apiRequest({
      method: 'POST',
      url: `/api/contractors/quotes/${quoteId}/accept`,
    });
  },
};
