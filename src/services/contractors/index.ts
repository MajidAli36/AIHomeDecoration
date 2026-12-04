import { contractorsMock } from './mock';
import type { Contractor, Quote, QuoteRequest } from '@/types/contractor';

export type * from '@/types/contractor';

export interface ContractorsService {
  list: (filters?: {
    cityId?: string;
    category?: string;
    query?: string;
  }) => Contractor[];
  getById: (id: string) => Contractor | null;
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

/** Mock now — swap for API when contractor marketplace is live. */
export const contractorsService: ContractorsService = contractorsMock;
