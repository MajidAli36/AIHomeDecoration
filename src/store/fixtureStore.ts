import { create } from 'zustand';

import { fixtureApi } from '@/services/api/fixtureApi';
import type { FixtureCatalogueItem, FixtureCategory } from '@/types/fixture';

export const FIXTURE_CATEGORIES: Array<{
  id: FixtureCategory | 'all';
  label: string;
}> = [
  { id: 'all', label: 'All' },
  { id: 'electrical', label: 'Electrical' },
  { id: 'controls', label: 'Controls' },
  { id: 'decor', label: 'Decor' },
  { id: 'drawing', label: 'Drawing' },
];

interface FixtureState {
  items: FixtureCatalogueItem[];
  hydrate: () => Promise<void>;
  getFiltered: (category: FixtureCategory | 'all') => FixtureCatalogueItem[];
  getById: (id: string) => FixtureCatalogueItem | undefined;
}

export const useFixtureStore = create<FixtureState>((set, get) => ({
  items: [],

  hydrate: async () => {
    try {
      const items = await fixtureApi.list();
      set({ items });
    } catch (error) {
      console.warn('[fixtures] hydrate failed', error);
      set({ items: [] });
    }
  },

  getFiltered: (category) => {
    const { items } = get();
    if (category === 'all') return items;
    return items.filter((f) => f.category === category);
  },

  getById: (id) => get().items.find((i) => i.id === id),
}));
