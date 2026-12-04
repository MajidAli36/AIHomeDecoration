import { create } from 'zustand';

import { preferencesService } from '@/services/preferences/preferencesService';
import type { UserPreferences } from '@/types/preferences';
import { getUserFacingErrorMessage } from '@/utils/errors';
import { setActiveMoneyContext } from '@/utils/money';

interface PreferencesState {
  preferences: UserPreferences | null;
  status: 'idle' | 'loading' | 'ready' | 'error';
  error: string | null;
  hydrate: () => Promise<void>;
  update: (partial: Partial<UserPreferences>) => Promise<void>;
}

export const usePreferencesStore = create<PreferencesState>((set) => ({
  preferences: null,
  status: 'idle',
  error: null,

  hydrate: async () => {
    set({ status: 'loading', error: null });
    try {
      const preferences = await preferencesService.get();
      setActiveMoneyContext(preferences.countryCode, preferences.currency);
      set({ preferences, status: 'ready' });
    } catch (error) {
      set({ status: 'error', error: getUserFacingErrorMessage(error) });
    }
  },

  update: async (partial) => {
    const preferences = await preferencesService.save(partial);
    setActiveMoneyContext(preferences.countryCode, preferences.currency);
    set({ preferences, status: 'ready' });
  },
}));
