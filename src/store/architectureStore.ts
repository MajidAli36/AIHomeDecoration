import { create } from 'zustand';

import {
  architectureRepository,
  DEFAULT_CREATION_DRAFT,
} from '@/services/architecture/architectureRepository';
import type {
  ArchitectureDevelopment,
  IndustryCategoryId,
  PropertyCreationDraft,
} from '@/types/architecture';
import type { HouseProject } from '@/types/house';
import { getUserFacingErrorMessage } from '@/utils/errors';

interface ArchitectureState {
  developments: ArchitectureDevelopment[];
  houses: HouseProject[];
  draft: PropertyCreationDraft;
  activeDevelopmentId: string | null;
  activeHouseId: string | null;
  status: 'idle' | 'loading' | 'ready' | 'error';
  error: string | null;
  hydrate: () => Promise<void>;
  setDraft: (partial: Partial<PropertyCreationDraft>) => void;
  resetDraft: () => void;
  createFromDraft: () => Promise<ArchitectureDevelopment>;
  selectDevelopment: (id: string | null) => void;
  selectHouse: (id: string | null) => void;
  saveHouse: (house: HouseProject) => Promise<void>;
  removeDevelopment: (id: string) => Promise<void>;
  getActiveDevelopment: () => ArchitectureDevelopment | null;
  getActiveHouse: () => HouseProject | null;
  listByCategory: (categoryId: IndustryCategoryId) => ArchitectureDevelopment[];
}

export const useArchitectureStore = create<ArchitectureState>((set, get) => ({
  developments: [],
  houses: [],
  draft: { ...DEFAULT_CREATION_DRAFT },
  activeDevelopmentId: null,
  activeHouseId: null,
  status: 'idle',
  error: null,

  hydrate: async () => {
    set({ status: 'loading', error: null });
    try {
      const [developments, houses] = await Promise.all([
        architectureRepository.listDevelopments(),
        architectureRepository.listHouses(),
      ]);
      set({ developments, houses, status: 'ready' });
    } catch (error) {
      set({ status: 'error', error: getUserFacingErrorMessage(error) });
    }
  },

  setDraft: (partial) => set((s) => ({ draft: { ...s.draft, ...partial } })),

  resetDraft: () => set({ draft: { ...DEFAULT_CREATION_DRAFT } }),

  createFromDraft: async () => {
    const { development, house } = await architectureRepository.createFromDraft(get().draft);
    set((s) => ({
      developments: [development, ...s.developments],
      houses: house ? [house, ...s.houses] : s.houses,
      activeDevelopmentId: development.id,
      activeHouseId: house?.id ?? null,
      draft: { ...DEFAULT_CREATION_DRAFT },
    }));
    return development;
  },

  selectDevelopment: (id) => set({ activeDevelopmentId: id }),

  selectHouse: (id) => set({ activeHouseId: id }),

  saveHouse: async (house) => {
    const saved = await architectureRepository.saveHouse(house);
    set((s) => ({
      houses: s.houses.map((h) => (h.id === saved.id ? saved : h)),
    }));
  },

  removeDevelopment: async (id) => {
    await architectureRepository.removeDevelopment(id);
    set((s) => ({
      developments: s.developments.filter((d) => d.id !== id),
      activeDevelopmentId: s.activeDevelopmentId === id ? null : s.activeDevelopmentId,
    }));
  },

  getActiveDevelopment: () => {
    const { developments, activeDevelopmentId } = get();
    return developments.find((d) => d.id === activeDevelopmentId) ?? null;
  },

  getActiveHouse: () => {
    const { houses, activeHouseId } = get();
    return houses.find((h) => h.id === activeHouseId) ?? null;
  },

  listByCategory: (categoryId) =>
    get().developments.filter((d) => d.categoryId === categoryId),
}));
