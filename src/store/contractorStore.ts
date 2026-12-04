import { create } from 'zustand';

import { analyticsService } from '@/services/analytics';
import { budgetService } from '@/services/budget';
import { contractorsService } from '@/services/contractors';
import type { Contractor, Quote, QuoteRequest } from '@/types/contractor';
import { getUserFacingErrorMessage } from '@/utils/errors';

interface ContractorStoreState {
  contractors: Contractor[];
  requests: QuoteRequest[];
  quotes: Quote[];
  status: 'idle' | 'loading' | 'ready' | 'error';
  error: string | null;
  hydrate: (filters?: { cityId?: string; category?: string; query?: string }) => Promise<void>;
  refreshQuotes: () => Promise<void>;
  requestQuotes: (input: {
    estimateId: string;
    projectId: string;
    contractorIds: string[];
    message: string;
    estimateTotal?: number;
  }) => Promise<{ request: QuoteRequest; quotes: Quote[] }>;
  acceptQuoteAsExpense: (quoteId: string) => Promise<Quote>;
}

export const useContractorStore = create<ContractorStoreState>((set, get) => ({
  contractors: [],
  requests: [],
  quotes: [],
  status: 'idle',
  error: null,

  hydrate: async (filters) => {
    set({ status: 'loading', error: null });
    try {
      const contractors = await contractorsService.list(filters);
      set({ contractors, status: 'ready', error: null });
    } catch (error) {
      set({ status: 'error', error: getUserFacingErrorMessage(error), contractors: [] });
    }
  },

  refreshQuotes: async () => {
    set({ status: 'loading', error: null });
    try {
      const [requests, quotes] = await Promise.all([
        contractorsService.listRequests(),
        contractorsService.listQuotes(),
      ]);
      set({ requests, quotes, status: 'ready' });
    } catch (error) {
      set({ status: 'error', error: getUserFacingErrorMessage(error) });
    }
  },

  requestQuotes: async (input) => {
    const result = await contractorsService.requestQuotes(input);
    analyticsService.track('quote_requested', {
      estimateId: input.estimateId,
      count: input.contractorIds.length,
    });
    await get().refreshQuotes();
    return result;
  },

  acceptQuoteAsExpense: async (quoteId) => {
    const { request, quote } = await contractorsService.acceptQuote(quoteId);
    const contractor = await contractorsService.getById(quote.contractorId);
    await budgetService.add({
      projectId: request.projectId,
      amount: quote.amount,
      currency: quote.currency,
      category: 'Contractor',
      paidTo: contractor?.name,
      note: `Accepted quote ${quote.id} · ${quote.notes}`,
    });
    await get().refreshQuotes();
    return quote;
  },
}));
