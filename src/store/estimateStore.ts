import { create } from 'zustand';

import { estimatesService } from '@/services/estimates';
import type { EstimateInput, RenovationEstimate } from '@/types/estimate';
import { getUserFacingErrorMessage } from '@/utils/errors';

interface EstimateState {
  estimates: RenovationEstimate[];
  status: 'idle' | 'loading' | 'ready' | 'error';
  error: string | null;
  hydrate: () => Promise<void>;
  /** Load full line items when list payload is lean. */
  loadDetail: (id: string) => Promise<RenovationEstimate | undefined>;
  createEstimate: (input: EstimateInput) => Promise<RenovationEstimate>;
  updateEstimate: (estimate: RenovationEstimate) => Promise<void>;
  deleteEstimate: (id: string) => Promise<void>;
  getById: (id: string) => RenovationEstimate | undefined;
}

export const useEstimateStore = create<EstimateState>((set, get) => ({
  estimates: [],
  status: 'idle',
  error: null,

  hydrate: async () => {
    set({ status: 'loading', error: null });
    try {
      const estimates = await estimatesService.list();
      set({ estimates, status: 'ready' });
    } catch (error) {
      set({ status: 'error', error: getUserFacingErrorMessage(error) });
    }
  },

  loadDetail: async (id) => {
    const full = await estimatesService.getById(id);
    if (!full) return undefined;
    set((state) => ({
      estimates: state.estimates.some((e) => e.id === id)
        ? state.estimates.map((e) => (e.id === id ? full : e))
        : [full, ...state.estimates],
    }));
    return full;
  },

  createEstimate: async (input) => {
    const estimate = await estimatesService.create(input);
    set((state) => ({ estimates: [estimate, ...state.estimates] }));
    const { analyticsService } = await import('@/services/analytics');
    analyticsService.track('estimate_created', { estimateId: estimate.id });
    return estimate;
  },

  updateEstimate: async (estimate) => {
    // Backend update endpoint can be added later; keep local merge for report edits.
    set((state) => ({
      estimates: state.estimates.map((item) =>
        item.id === estimate.id
          ? { ...estimate, updatedAt: new Date().toISOString() }
          : item,
      ),
    }));
  },

  deleteEstimate: async (id) => {
    await estimatesService.remove(id);
    set((state) => ({
      estimates: state.estimates.filter((item) => item.id !== id),
    }));
  },

  getById: (id) => get().estimates.find((item) => item.id === id),
}));
