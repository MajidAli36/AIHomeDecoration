import { create } from 'zustand';

import { APP_NAME } from '@/constants/app';
import { isMockMode } from '@/utils/env';

export type BootstrapStatus = 'idle' | 'booting' | 'ready' | 'error';

interface AppState {
  appName: string;
  bootstrapStatus: BootstrapStatus;
  bootstrapError: string | null;
  isMockMode: boolean;
  setBootstrapStatus: (status: BootstrapStatus, error?: string | null) => void;
  resetBootstrap: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  appName: APP_NAME,
  bootstrapStatus: 'idle',
  bootstrapError: null,
  isMockMode: isMockMode(),
  setBootstrapStatus: (status, error = null) =>
    set({
      bootstrapStatus: status,
      bootstrapError: error,
    }),
  resetBootstrap: () =>
    set({
      bootstrapStatus: 'idle',
      bootstrapError: null,
    }),
}));
