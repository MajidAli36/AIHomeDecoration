import { create } from 'zustand';

import { STORAGE_KEYS } from '@/constants/storageKeys';
import { materialApi } from '@/services/api/materialApi';
import { asyncStorage } from '@/services/storage';
import type { MaterialCategory, MaterialItem } from '@/types/material';

interface MaterialState {
  items: MaterialItem[];
  search: string;
  category: MaterialCategory | 'All';
  favouritesOnly: boolean;
  selectedMaterialId: string | null;
  hydrate: () => Promise<void>;
  setSearch: (value: string) => void;
  setCategory: (value: MaterialCategory | 'All') => void;
  setFavouritesOnly: (value: boolean) => void;
  selectMaterial: (id: string | null) => void;
  toggleFavourite: (id: string) => Promise<void>;
  getFiltered: () => MaterialItem[];
  getById: (id: string) => MaterialItem | undefined;
}

export const useMaterialStore = create<MaterialState>((set, get) => ({
  items: [],
  search: '',
  category: 'All',
  favouritesOnly: false,
  selectedMaterialId: null,

  hydrate: async () => {
    const favouriteIds =
      (await asyncStorage.getItem<string[]>(STORAGE_KEYS.MATERIAL_FAVOURITES)) ?? [];
    try {
      const remote = await materialApi.list();
      set({
        items: remote.map((item) => ({
          ...item,
          isFavourite: favouriteIds.includes(item.id) || item.isFavourite,
        })),
      });
    } catch (error) {
      console.warn('[materials] hydrate failed', error);
      set({ items: [] });
    }
  },

  setSearch: (search) => set({ search }),
  setCategory: (category) => set({ category }),
  setFavouritesOnly: (favouritesOnly) => set({ favouritesOnly }),
  selectMaterial: (selectedMaterialId) => set({ selectedMaterialId }),

  toggleFavourite: async (id) => {
    const items = get().items.map((item) =>
      item.id === id ? { ...item, isFavourite: !item.isFavourite } : item,
    );
    set({ items });
    await asyncStorage.setItem(
      STORAGE_KEYS.MATERIAL_FAVOURITES,
      items.filter((i) => i.isFavourite).map((i) => i.id),
    );
  },

  getFiltered: () => {
    const { items, search, category, favouritesOnly } = get();
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (favouritesOnly && !item.isFavourite) return false;
      if (category !== 'All' && item.category !== category) return false;
      if (!q) return true;
      return item.name.toLowerCase().includes(q) || item.description.toLowerCase().includes(q);
    });
  },

  getById: (id) => get().items.find((i) => i.id === id),
}));
