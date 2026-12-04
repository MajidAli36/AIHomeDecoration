import Constants from 'expo-constants';

import { USE_MOCK_SERVICES } from '@/constants/app';

/**
 * Reads public Expo environment variables.
 * API mode requires EXPO_PUBLIC_API_BASE_URL (or app.json extra.apiBaseUrl).
 */
export function getApiBaseUrl(): string | null {
  const fromEnv = process.env.EXPO_PUBLIC_API_BASE_URL?.trim();
  if (fromEnv) {
    return fromEnv.replace(/\/$/, '');
  }

  const extra = Constants.expoConfig?.extra as { apiBaseUrl?: string } | undefined;
  const fromExtra = extra?.apiBaseUrl?.trim();
  if (fromExtra) {
    return fromExtra.replace(/\/$/, '');
  }

  return null;
}

/** True only when explicitly forced — normal builds always use the API URL. */
export function isMockMode(): boolean {
  return Boolean(USE_MOCK_SERVICES);
}

export function requireApiBaseUrl(): string {
  const url = getApiBaseUrl();
  if (!url) {
    throw new Error(
      'EXPO_PUBLIC_API_BASE_URL is required. Set it in .env (e.g. http://localhost:3001).',
    );
  }
  return url;
}

export const env = {
  getApiBaseUrl,
  isMockMode,
  requireApiBaseUrl,
} as const;
