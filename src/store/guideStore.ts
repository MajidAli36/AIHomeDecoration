import { create } from 'zustand';

import { guideApi, type GuideArticle } from '@/services/api/guideApi';

interface GuideState {
  guides: GuideArticle[];
  hydrate: () => Promise<void>;
  getById: (id: string) => GuideArticle | undefined;
}

export const useGuideStore = create<GuideState>((set, get) => ({
  guides: [],

  hydrate: async () => {
    try {
      const guides = await guideApi.list();
      set({ guides });
    } catch (error) {
      console.warn('[guides] hydrate failed', error);
      set({ guides: [] });
    }
  },

  getById: (id) => get().guides.find((g) => g.id === id),
}));
