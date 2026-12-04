import { create } from 'zustand';

import { STORAGE_KEYS } from '@/constants/storageKeys';
import { furnitureApi } from '@/services/api/furnitureApi';
import { asyncStorage } from '@/services/storage';
import type { FurnitureCategory, FurnitureItem } from '@/types/furniture';

type SortKey = 'name' | 'price' | 'width' | 'newest';

interface FurnitureState {
  items: FurnitureItem[];
  search: string;
  category: FurnitureCategory | 'All';
  sortKey: SortKey;
  favouritesOnly: boolean;
  cityId: string;
  colour: string;
  material: string;
  maxPrice: number | null;
  hydrate: () => Promise<void>;
  setSearch: (value: string) => void;
  setCategory: (value: FurnitureCategory | 'All') => void;
  setSortKey: (value: SortKey) => void;
  setFavouritesOnly: (value: boolean) => void;
  setCityId: (value: string) => void;
  setColour: (value: string) => void;
  setMaterial: (value: string) => void;
  setMaxPrice: (value: number | null) => void;
  toggleFavourite: (id: string) => Promise<void>;
  getFiltered: () => FurnitureItem[];
  getById: (id: string) => FurnitureItem | undefined;
}

export const useFurnitureStore = create<FurnitureState>((set, get) => ({
  items: [],
  search: '',
  category: 'All',
  sortKey: 'name',
  favouritesOnly: false,
  cityId: '',
  colour: '',
  material: '',
  maxPrice: null,

  hydrate: async () => {
    const favouriteIds =
      (await asyncStorage.getItem<string[]>(STORAGE_KEYS.FURNITURE_FAVOURITES)) ?? [];
    try {
      const remote = await furnitureApi.list();
      set({
        items: remote.map((item) => ({
          ...item,
          isFavourite: favouriteIds.includes(item.id) || item.isFavourite,
        })),
      });
    } catch (error) {
      console.warn('[furniture] hydrate failed', error);
      set({ items: [] });
    }
  },

  setSearch: (search) => set({ search }),
  setCategory: (category) => set({ category }),
  setSortKey: (sortKey) => set({ sortKey }),
  setFavouritesOnly: (favouritesOnly) => set({ favouritesOnly }),
  setCityId: (cityId) => set({ cityId }),
  setColour: (colour) => set({ colour }),
  setMaterial: (material) => set({ material }),
  setMaxPrice: (maxPrice) => set({ maxPrice }),

  toggleFavourite: async (id) => {
    const items = get().items.map((item) =>
      item.id === id ? { ...item, isFavourite: !item.isFavourite } : item,
    );
    set({ items });
    await asyncStorage.setItem(
      STORAGE_KEYS.FURNITURE_FAVOURITES,
      items.filter((i) => i.isFavourite).map((i) => i.id),
    );
  },

  getFiltered: () => {
    const {
      items,
      search,
      category,
      sortKey,
      favouritesOnly,
      colour,
      material,
      maxPrice,
    } = get();
    const q = search.trim().toLowerCase();
    const filtered = items.filter((item) => {
      if (favouritesOnly && !item.isFavourite) return false;
      if (category !== 'All' && item.category !== category) return false;
      if (colour && !item.colour.toLowerCase().includes(colour.toLowerCase())) return false;
      if (material && !item.material.toLowerCase().includes(material.toLowerCase())) return false;
      if (maxPrice != null && item.samplePrice > maxPrice) return false;
      if (!q) return true;
      return item.name.toLowerCase().includes(q);
    });
    return [...filtered].sort((a, b) => {
      if (sortKey === 'price') return a.samplePrice - b.samplePrice;
      if (sortKey === 'width') return a.widthCm - b.widthCm;
      return a.name.localeCompare(b.name);
    });
  },

  getById: (id) => get().items.find((i) => i.id === id),
}));
