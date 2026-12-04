import { create } from 'zustand';

import { STORAGE_KEYS } from '@/constants/storageKeys';
import { styleApi } from '@/services/api/styleApi';
import { asyncStorage } from '@/services/storage';
import type { DesignStyle } from '@/types/style';

interface StyleState {
  styles: DesignStyle[];
  search: string;
  favouritesOnly: boolean;
  selectedStyleId: string | null;
  hydrate: () => Promise<void>;
  setSearch: (value: string) => void;
  setFavouritesOnly: (value: boolean) => void;
  toggleFavourite: (id: string) => Promise<void>;
  selectStyle: (id: string | null) => void;
  getFiltered: () => DesignStyle[];
  getById: (id: string) => DesignStyle | undefined;
}

export const useStyleStore = create<StyleState>((set, get) => ({
  styles: [],
  search: '',
  favouritesOnly: false,
  selectedStyleId: null,

  hydrate: async () => {
    const favouriteIds =
      (await asyncStorage.getItem<string[]>(STORAGE_KEYS.STYLE_FAVOURITES)) ?? [];
    try {
      const remote = await styleApi.list();
      set({
        styles: remote.map((style) => ({
          ...style,
          isFavourite: favouriteIds.includes(style.id) || style.isFavourite,
        })),
      });
    } catch (error) {
      console.warn('[styles] hydrate failed', error);
      set({ styles: [] });
    }
  },

  setSearch: (search) => set({ search }),
  setFavouritesOnly: (favouritesOnly) => set({ favouritesOnly }),
  selectStyle: (selectedStyleId) => set({ selectedStyleId }),

  toggleFavourite: async (id) => {
    const styles = get().styles.map((style) =>
      style.id === id ? { ...style, isFavourite: !style.isFavourite } : style,
    );
    set({ styles });
    await asyncStorage.setItem(
      STORAGE_KEYS.STYLE_FAVOURITES,
      styles.filter((s) => s.isFavourite).map((s) => s.id),
    );
  },

  getFiltered: () => {
    const { styles, search, favouritesOnly } = get();
    const q = search.trim().toLowerCase();
    return styles.filter((style) => {
      if (favouritesOnly && !style.isFavourite) return false;
      if (!q) return true;
      return (
        style.name.toLowerCase().includes(q) ||
        style.description.toLowerCase().includes(q) ||
        style.tags.some((tag) => tag.includes(q))
      );
    });
  },

  getById: (id) => get().styles.find((s) => s.id === id),
}));
