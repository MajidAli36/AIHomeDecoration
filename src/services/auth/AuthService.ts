import { STORAGE_KEYS } from '@/constants/storageKeys';
import { authApi, persistSession } from '@/services/api/authApi';
import { setAccessToken, hydrateAccessToken } from '@/services/api/client';
import { profileApi } from '@/services/api/profileApi';
import { asyncStorage, secureStorage } from '@/services/storage';
import { SECURE_STORAGE_KEYS } from '@/constants/storageKeys';
import type {
  AuthSession,
  LoginCredentials,
  PlanningIntent,
  ProfileSetupPayload,
  RegisterPayload,
} from '@/types/auth';
import { createAppError } from '@/utils/errors';

async function readOnboarding(): Promise<boolean> {
  return (await asyncStorage.getItem<boolean>(STORAGE_KEYS.ONBOARDING_COMPLETE)) ?? false;
}

async function writeOnboarding(value: boolean) {
  await asyncStorage.setItem(STORAGE_KEYS.ONBOARDING_COMPLETE, value);
}

export const AuthService = {
  async getSession(): Promise<AuthSession | null> {
    const access = await hydrateAccessToken();
    const refresh = await secureStorage.getItem(SECURE_STORAGE_KEYS.REFRESH_TOKEN);
    if (!access || !refresh) return null;
    try {
      const session = await authApi.refresh();
      await persistSession(session);
      return session;
    } catch {
      setAccessToken(null);
      await secureStorage.deleteItem(SECURE_STORAGE_KEYS.ACCESS_TOKEN);
      await secureStorage.deleteItem(SECURE_STORAGE_KEYS.REFRESH_TOKEN);
      return null;
    }
  },

  getOnboardingComplete: readOnboarding,

  async register(payload: RegisterPayload): Promise<AuthSession> {
    const session = await authApi.register(payload);
    await persistSession(session);
    await writeOnboarding(true);
    return session;
  },

  async login(credentials: LoginCredentials): Promise<AuthSession> {
    const session = await authApi.login(credentials);
    await persistSession(session);
    await writeOnboarding(true);
    return session;
  },

  async requestPhoneOtp(phone: string) {
    return authApi.requestPhoneOtp(phone);
  },

  async loginWithPhoneOtp(phone: string, otp: string): Promise<AuthSession> {
    const session = await authApi.verifyPhoneOtp(phone, otp);
    await persistSession(session);
    await writeOnboarding(true);
    return session;
  },

  async continueAsGuest(): Promise<AuthSession> {
    const session = await authApi.loginGuest();
    await persistSession(session);
    await writeOnboarding(true);
    return { ...session, user: { ...session.user, isGuest: true, provider: 'guest' } };
  },

  async loginWithGoogle(): Promise<AuthSession> {
    throw createAppError(
      'VALIDATION',
      'Google Sign-In is not configured yet. Use email or phone OTP.',
    );
  },

  async loginWithApple(): Promise<AuthSession> {
    throw createAppError(
      'VALIDATION',
      'Apple Sign-In is not configured yet. Use email or phone OTP.',
    );
  },

  async logout(): Promise<void> {
    await authApi.logout();
  },

  async completeOnboarding(): Promise<void> {
    await writeOnboarding(true);
  },

  async setPlanningIntent(intent: PlanningIntent): Promise<void> {
    await profileApi.update({ planningIntent: intent });
  },

  async completeProfileSetup(payload: ProfileSetupPayload) {
    return profileApi.update({ ...payload, profileSetupComplete: true });
  },

  async updateProfile(payload: ProfileSetupPayload & { email?: string }) {
    return profileApi.update(payload);
  },

  async deleteAccount(): Promise<void> {
    await profileApi.deleteAccount();
    await authApi.logout();
  },

  async exportAccountData(): Promise<object> {
    return profileApi.exportData();
  },
};
