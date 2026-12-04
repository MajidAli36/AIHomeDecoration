import { useCallback, useEffect, useRef } from 'react';

import '@/i18n';
import { hydrateAccessToken } from '@/services/api';
import { ensureRegionPreferences } from '@/services/region';
import { useAppStore, usePreferencesStore } from '@/store';
import { runStorageMigrations } from '@/utils/storageMigration';

/**
 * Application startup sequence.
 * Hydrates secure token storage and marks the app ready for navigation.
 */
export function useAppBootstrap(): {
  isReady: boolean;
  isBooting: boolean;
  error: string | null;
  retry: () => void;
} {
  const bootstrapStatus = useAppStore((s) => s.bootstrapStatus);
  const bootstrapError = useAppStore((s) => s.bootstrapError);
  const setBootstrapStatus = useAppStore((s) => s.setBootstrapStatus);
  const resetBootstrap = useAppStore((s) => s.resetBootstrap);
  const startedRef = useRef(false);

  const runBootstrap = useCallback(async () => {
    setBootstrapStatus('booting');

    try {
      await runStorageMigrations();
      await hydrateAccessToken();
      const prefs = await ensureRegionPreferences();
      usePreferencesStore.setState({ preferences: prefs, status: 'ready' });
      // Small yield so splash/loading UI can paint before first navigation.
      await new Promise((resolve) => setTimeout(resolve, 250));
      setBootstrapStatus('ready');
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to start AIHomeDecoration.';
      setBootstrapStatus('error', message);
    }
  }, [setBootstrapStatus]);

  useEffect(() => {
    if (startedRef.current) {
      return;
    }
    startedRef.current = true;
    void runBootstrap();
  }, [runBootstrap]);

  const retry = useCallback(() => {
    startedRef.current = true;
    resetBootstrap();
    void runBootstrap();
  }, [resetBootstrap, runBootstrap]);

  return {
    isReady: bootstrapStatus === 'ready',
    isBooting: bootstrapStatus === 'idle' || bootstrapStatus === 'booting',
    error: bootstrapError,
    retry,
  };
}
