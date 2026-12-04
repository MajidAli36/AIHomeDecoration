import { create } from 'zustand';

import { aiDesignService } from '@/services/ai';
import { analyticsService } from '@/services/analytics';
import { designApi } from '@/services/api/designApi';
import { subscriptionApi } from '@/services/api/subscriptionApi';
import { useSubscriptionStore } from '@/store/subscriptionStore';
import type { DesignJob, GenerateDesignInput, SavedDesign } from '@/types/design';
import { getUserFacingErrorMessage } from '@/utils/errors';

interface DesignState {
  designs: SavedDesign[];
  creditBalance: number;
  activeJob: DesignJob | null;
  status: 'idle' | 'loading' | 'ready' | 'error';
  error: string | null;
  cancelFlag: { cancelled: boolean };
  hydrate: () => Promise<void>;
  generate: (input: GenerateDesignInput) => Promise<DesignJob>;
  cancelGeneration: () => void;
  saveActiveJob: (title?: string) => Promise<SavedDesign>;
  clearActiveJob: () => void;
  deleteDesign: (id: string) => Promise<void>;
}

export const useDesignStore = create<DesignState>((set, get) => ({
  designs: [],
  creditBalance: 0,
  activeJob: null,
  status: 'idle',
  error: null,
  cancelFlag: { cancelled: false },

  hydrate: async () => {
    set({ status: 'loading', error: null });
    try {
      const [designs, current] = await Promise.all([
        designApi.listSaved(),
        subscriptionApi.getCurrent(),
      ]);
      set({ designs, creditBalance: current.creditBalance, status: 'ready' });
    } catch (error) {
      set({ status: 'error', error: getUserFacingErrorMessage(error) });
    }
  },

  generate: async (input) => {
    const cancelFlag = { cancelled: false };
    set({ cancelFlag, error: null, activeJob: null });
    try {
      const job = await aiDesignService.generateDesign(
        {
          projectId: input.projectId,
          roomId: input.roomId,
          styleId: input.styleId,
          styleName: input.styleName,
          photoUri: input.photoUri,
          prompt: input.prompt,
          creditCost: input.creditCost,
          budgetLevel: input.budgetLevel,
          keepFurniture: input.keepFurniture,
          colors: input.colors,
        },
        {
          signal: cancelFlag,
          onProgress: (progress, status) => {
            set((state) => ({
              activeJob: state.activeJob
                ? { ...state.activeJob, progress, status }
                : {
                    id: 'pending',
                    roomId: input.roomId,
                    projectId: input.projectId,
                    styleId: input.styleId,
                    styleName: input.styleName,
                    prompt: input.prompt,
                    photoUri: input.photoUri,
                    status,
                    progress,
                    creditCost:
                      input.creditCost ?? aiDesignService.estimateCredits(input),
                    resultUri: null,
                    errorMessage: null,
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                    isSimulated: false,
                  },
            }));
          },
        },
      );
      const creditBalance = await aiDesignService.getCreditBalance();
      set({ activeJob: job, creditBalance });
      if (job.status === 'completed') {
        analyticsService.track('ai_generated', { styleId: input.styleId });
      }
      void useSubscriptionStore.getState().hydrate();
      return job;
    } catch (error) {
      set({ error: getUserFacingErrorMessage(error) });
      throw error;
    }
  },

  cancelGeneration: () => {
    get().cancelFlag.cancelled = true;
  },

  saveActiveJob: async (title) => {
    const job = get().activeJob;
    if (!job || job.id === 'pending') {
      throw new Error('No active design to save');
    }
    const persistId = job.designId ?? job.id;
    const saved = await designApi.save(persistId, title);
    const mapped: SavedDesign = {
      id: saved.id,
      jobId: job.id,
      roomId: job.roomId,
      projectId: job.projectId,
      title: title ?? saved.title ?? job.styleName ?? 'Design',
      styleName: job.styleName,
      originalUri: job.photoUri,
      generatedUri: saved.resultUrl ?? job.resultUri ?? job.resultUrl ?? undefined,
      resultUrl: saved.resultUrl ?? job.resultUrl ?? null,
      prompt: job.prompt,
      createdAt: saved.createdAt ?? new Date().toISOString(),
      isSimulated: false,
    };
    set((state) => ({ designs: [mapped, ...state.designs.filter((d) => d.id !== mapped.id)] }));
    return mapped;
  },

  clearActiveJob: () => set({ activeJob: null }),

  deleteDesign: async (id) => {
    await designApi.remove(id);
    set((state) => ({ designs: state.designs.filter((d) => d.id !== id) }));
  },
}));
