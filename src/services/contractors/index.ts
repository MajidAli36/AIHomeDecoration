import { contractorApi } from '@/services/api/contractorApi';
import type { Contractor, Quote, QuoteRequest } from '@/types/contractor';

export type * from '@/types/contractor';

export interface ContractorsService {
  list: (filters?: {
    cityId?: string;
    category?: string;
    query?: string;
  }) => Promise<Contractor[]>;
  getById: (id: string) => Promise<Contractor | null>;
  listRequests: () => Promise<QuoteRequest[]>;
  listQuotes: (requestId?: string) => Promise<Quote[]>;
  requestQuotes: (input: {
    estimateId: string;
    projectId: string;
    contractorIds: string[];
    message: string;
    estimateTotal?: number;
  }) => Promise<{ request: QuoteRequest; quotes: Quote[] }>;
  acceptQuote: (quoteId: string) => Promise<{ request: QuoteRequest; quote: Quote }>;
}

export const contractorsService: ContractorsService = {
  list: (filters) =>
    contractorApi.list({
      cityId: filters?.cityId,
      category: filters?.category,
      q: filters?.query,
    }),

  getById: async (id) => {
    try {
      return await contractorApi.getById(id);
    } catch {
      return null;
    }
  },

  listRequests: async () => {
    const { requests } = await contractorApi.listQuotes();
    return requests;
  },

  listQuotes: async (requestId) => {
    const { quotes } = await contractorApi.listQuotes();
    return requestId ? quotes.filter((q) => q.requestId === requestId) : quotes;
  },

  requestQuotes: (input) => contractorApi.requestQuotes(input),

  acceptQuote: (quoteId) => contractorApi.acceptQuote(quoteId),
};
