import type { AuthSession, LoginCredentials, RegisterPayload } from '@/types/auth';
import { apiRequest } from './client';
import { secureStorage } from '@/services/storage';
import { SECURE_STORAGE_KEYS } from '@/constants/storageKeys';
import { setAccessToken } from './client';

export const authApi = {
  async register(payload: RegisterPayload): Promise<AuthSession> {
    return apiRequest<AuthSession>({ method: 'POST', url: '/api/auth/register', data: payload });
  },

  async login(payload: LoginCredentials): Promise<AuthSession> {
    return apiRequest<AuthSession>({ method: 'POST', url: '/api/auth/login', data: payload });
  },

  async loginGuest(): Promise<AuthSession> {
    return apiRequest<AuthSession>({ method: 'POST', url: '/api/auth/guest' });
  },

  async requestPhoneOtp(phone: string): Promise<{ phone: string; expiresInSec: number }> {
    return apiRequest({ method: 'POST', url: '/api/auth/otp/request', data: { phone } });
  },

  async verifyPhoneOtp(phone: string, otp: string): Promise<AuthSession> {
    return apiRequest<AuthSession>({
      method: 'POST',
      url: '/api/auth/otp/verify',
      data: { phone, otp },
    });
  },

  async refresh(): Promise<AuthSession> {
    const refreshToken = await secureStorage.getItem(SECURE_STORAGE_KEYS.REFRESH_TOKEN);
    if (!refreshToken) {
      throw new Error('No refresh token');
    }
    return apiRequest<AuthSession>({
      method: 'POST',
      url: '/api/auth/refresh',
      data: { refreshToken },
      headers: { 'x-refresh-token': refreshToken },
    });
  },

  async logout(): Promise<void> {
    const refreshToken = await secureStorage.getItem(SECURE_STORAGE_KEYS.REFRESH_TOKEN);
    try {
      await apiRequest<void>({
        method: 'POST',
        url: '/api/auth/logout',
        data: { refreshToken },
      });
    } finally {
      setAccessToken(null);
      await secureStorage.deleteItem(SECURE_STORAGE_KEYS.ACCESS_TOKEN);
      await secureStorage.deleteItem(SECURE_STORAGE_KEYS.REFRESH_TOKEN);
    }
  },
};

export async function persistSession(session: AuthSession) {
  setAccessToken(session.accessToken);
  await secureStorage.setItem(SECURE_STORAGE_KEYS.ACCESS_TOKEN, session.accessToken);
  await secureStorage.setItem(SECURE_STORAGE_KEYS.REFRESH_TOKEN, session.refreshToken);
}
