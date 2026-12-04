import { STORAGE_KEYS } from '@/constants/storageKeys';
import { CONTRACTORS } from '@/mocks/contractors';
import { asyncStorage } from '@/services/storage';
import type { Contractor, Quote, QuoteRequest } from '@/types/contractor';
import { createId } from '@/utils/id';
import { createAppError } from '@/utils/errors';

async function readRequests(): Promise<QuoteRequest[]> {
  return (
    (await asyncStorage.getItem<QuoteRequest[]>(STORAGE_KEYS.CONTRACTORS_REQUESTS)) ?? []
  );
}

async function writeRequests(items: QuoteRequest[]): Promise<void> {
  await asyncStorage.setItem(STORAGE_KEYS.CONTRACTORS_REQUESTS, items);
}

async function readQuotes(): Promise<Quote[]> {
  return (await asyncStorage.getItem<Quote[]>(STORAGE_KEYS.CONTRACTORS_QUOTES)) ?? [];
}

async function writeQuotes(items: Quote[]): Promise<void> {
  await asyncStorage.setItem(STORAGE_KEYS.CONTRACTORS_QUOTES, items);
}

function mockQuoteAmount(contractor: Contractor, estimateTotal?: number): number {
  const base = estimateTotal && estimateTotal > 0 ? estimateTotal : 450_000;
  const jitter = 0.88 + (contractor.rating / 10) * 0.2 + (contractor.id.length % 7) * 0.01;
  return Math.round((base * jitter) / 1000) * 1000;
}

export const contractorsMock = {
  list(filters?: { cityId?: string; category?: string; query?: string }): Contractor[] {
    const q = filters?.query?.trim().toLowerCase();
    return CONTRACTORS.filter((c) => {
      if (filters?.cityId && c.cityId !== filters.cityId) return false;
      if (filters?.category && c.category !== filters.category) return false;
      if (
        q &&
        !`${c.name} ${c.cityLabel} ${c.category} ${c.about}`.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  },

  getById(id: string): Contractor | null {
    return CONTRACTORS.find((c) => c.id === id) ?? null;
  },

  async listRequests(): Promise<QuoteRequest[]> {
    return readRequests();
  },

  async listQuotes(requestId?: string): Promise<Quote[]> {
    const quotes = await readQuotes();
    return requestId ? quotes.filter((q) => q.requestId === requestId) : quotes;
  },

  async requestQuotes(input: {
    estimateId: string;
    projectId: string;
    contractorIds: string[];
    message: string;
    estimateTotal?: number;
  }): Promise<{ request: QuoteRequest; quotes: Quote[] }> {
    if (!input.contractorIds.length) {
      throw createAppError('VALIDATION', 'Select at least one contractor.', { isMock: true });
    }

    const request: QuoteRequest = {
      id: createId('qreq'),
      estimateId: input.estimateId,
      projectId: input.projectId,
      contractorIds: input.contractorIds,
      message: input.message.trim() || 'Please quote against this sample estimate.',
      status: 'received',
      createdAt: new Date().toISOString(),
    };

    const quotes: Quote[] = input.contractorIds.map((contractorId, index) => {
      const contractor = CONTRACTORS.find((c) => c.id === contractorId)!;
      return {
        id: createId('quote'),
        requestId: request.id,
        contractorId,
        amount: mockQuoteAmount(contractor, input.estimateTotal) + index * 15000,
        currency: 'PKR',
        timelineDays: 14 + index * 7 + Math.round(contractor.yearsExperience / 2),
        notes: `Mock quote from ${contractor.name}. Not a real offer.`,
        createdAt: new Date().toISOString(),
      };
    });

    const requests = await readRequests();
    const existingQuotes = await readQuotes();
    await writeRequests([request, ...requests]);
    await writeQuotes([...quotes, ...existingQuotes]);

    return { request, quotes };
  },

  async acceptQuote(quoteId: string): Promise<{ request: QuoteRequest; quote: Quote }> {
    const quotes = await readQuotes();
    const quote = quotes.find((q) => q.id === quoteId);
    if (!quote) {
      throw createAppError('NOT_FOUND', 'Quote not found.', { isMock: true });
    }
    const requests = await readRequests();
    const request = requests.find((r) => r.id === quote.requestId);
    if (!request) {
      throw createAppError('NOT_FOUND', 'Quote request not found.', { isMock: true });
    }
    const nextRequest: QuoteRequest = { ...request, status: 'accepted' };
    await writeRequests(requests.map((r) => (r.id === nextRequest.id ? nextRequest : r)));
    return { request: nextRequest, quote };
  },
};
