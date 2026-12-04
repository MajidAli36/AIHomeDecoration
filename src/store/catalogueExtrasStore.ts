import { create } from 'zustand';

import { STORAGE_KEYS } from '@/constants/storageKeys';
import { asyncStorage } from '@/services/storage';

interface CatalogueExtrasState {
  recentIds: string[];
  compareIds: string[];
  hydrate: () => Promise<void>;
  markViewed: (id: string) => Promise<void>;
  toggleCompare: (id: string) => Promise<void>;
  clearCompare: () => Promise<void>;
}

export const useCatalogueExtrasStore = create<CatalogueExtrasState>((set, get) => ({
  recentIds: [],
  compareIds: [],

  hydrate: async () => {
    const [recentIds, compareIds] = await Promise.all([
      asyncStorage.getItem<string[]>(STORAGE_KEYS.CATALOGUE_RECENT),
      asyncStorage.getItem<string[]>(STORAGE_KEYS.CATALOGUE_COMPARE),
    ]);
    set({
      recentIds: recentIds ?? [],
      compareIds: compareIds ?? [],
    });
  },

  markViewed: async (id) => {
    const next = [id, ...get().recentIds.filter((x) => x !== id)].slice(0, 12);
    set({ recentIds: next });
    await asyncStorage.setItem(STORAGE_KEYS.CATALOGUE_RECENT, next);
  },

  toggleCompare: async (id) => {
    const current = get().compareIds;
    const next = current.includes(id)
      ? current.filter((x) => x !== id)
      : current.length >= 3
        ? current
        : [...current, id];
    set({ compareIds: next });
    await asyncStorage.setItem(STORAGE_KEYS.CATALOGUE_COMPARE, next);
  },

  clearCompare: async () => {
    set({ compareIds: [] });
    await asyncStorage.setItem(STORAGE_KEYS.CATALOGUE_COMPARE, []);
  },
}));
