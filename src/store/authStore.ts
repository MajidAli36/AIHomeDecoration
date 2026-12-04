import { create } from 'zustand';

import { AuthService } from '@/services/auth/AuthService';
import type {
  AuthSession,
  AuthUser,
  LoginCredentials,
  PlanningIntent,
  ProfileSetupPayload,
  RegisterPayload,
} from '@/types/auth';
import { getUserFacingErrorMessage } from '@/utils/errors';

type AuthStatus = 'idle' | 'loading' | 'authenticated' | 'unauthenticated';

interface AuthState {
  status: AuthStatus;
  session: AuthSession | null;
  user: AuthUser | null;
  onboardingComplete: boolean;
  pendingPhone: string | null;
  error: string | null;
  hydrate: () => Promise<void>;
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  loginWithPhoneOtp: (otp: string, phone?: string) => Promise<void>;
  requestPhoneOtp: (phone: string) => Promise<{ phone: string; expiresInSec?: number; debugCode?: string }>;
  loginWithGoogle: () => Promise<void>;
  loginWithApple: () => Promise<void>;
  continueAsGuest: () => Promise<void>;
  setPlanningIntent: (intent: PlanningIntent) => Promise<void>;
  logout: () => Promise<void>;
  deleteAccount: () => Promise<void>;
  exportAccountData: () => Promise<object>;
  completeOnboarding: () => Promise<void>;
  completeProfileSetup: (payload: ProfileSetupPayload) => Promise<void>;
  updateProfile: (
    payload: ProfileSetupPayload & { email?: string },
  ) => Promise<void>;
  clearError: () => void;
}

async function applySession(
  set: (partial: Partial<AuthState>) => void,
  session: AuthSession,
) {
  set({
    status: 'authenticated',
    session,
    user: session.user,
    error: null,
    onboardingComplete: true,
  });
}

export const useAuthStore = create<AuthState>((set, get) => ({
  status: 'idle',
  session: null,
  user: null,
  onboardingComplete: false,
  pendingPhone: null,
  error: null,

  clearError: () => set({ error: null }),

  hydrate: async () => {
    set({ status: 'loading', error: null });
    try {
      const [session, onboardingComplete] = await Promise.all([
        AuthService.getSession(),
        AuthService.getOnboardingComplete(),
      ]);

      if (session) {
        set({
          status: 'authenticated',
          session,
          user: session.user,
          onboardingComplete,
        });
        return;
      }

      set({
        status: 'unauthenticated',
        session: null,
        user: null,
        onboardingComplete,
      });
    } catch (error) {
      set({
        status: 'unauthenticated',
        session: null,
        user: null,
        error: getUserFacingErrorMessage(error),
      });
    }
  },

  login: async (credentials) => {
    set({ status: 'loading', error: null });
    try {
      const session = await AuthService.login(credentials);
      await applySession(set, session);
    } catch (error) {
      set({
        status: 'unauthenticated',
        error: getUserFacingErrorMessage(error),
      });
      throw error;
    }
  },

  register: async (payload) => {
    set({ status: 'loading', error: null });
    try {
      const session = await AuthService.register(payload);
      await applySession(set, session);
    } catch (error) {
      set({
        status: 'unauthenticated',
        error: getUserFacingErrorMessage(error),
      });
      throw error;
    }
  },

  requestPhoneOtp: async (phone) => {
    const result = await AuthService.requestPhoneOtp(phone);
    set({ pendingPhone: result.phone });
    return result;
  },

  loginWithPhoneOtp: async (otp, phone) => {
    set({ status: 'loading', error: null });
    try {
      const target = phone ?? get().pendingPhone;
      if (!target) {
        throw new Error('Request a phone code first.');
      }
      const session = await AuthService.loginWithPhoneOtp(target, otp);
      await applySession(set, session);
      set({ pendingPhone: null });
    } catch (error) {
      set({
        status: 'unauthenticated',
        error: getUserFacingErrorMessage(error),
      });
      throw error;
    }
  },

  loginWithGoogle: async () => {
    set({ status: 'loading', error: null });
    try {
      const session = await AuthService.loginWithGoogle();
      await applySession(set, session);
    } catch (error) {
      set({ status: 'unauthenticated', error: getUserFacingErrorMessage(error) });
      throw error;
    }
  },

  loginWithApple: async () => {
    set({ status: 'loading', error: null });
    try {
      const session = await AuthService.loginWithApple();
      await applySession(set, session);
    } catch (error) {
      set({ status: 'unauthenticated', error: getUserFacingErrorMessage(error) });
      throw error;
    }
  },

  continueAsGuest: async () => {
    set({ status: 'loading', error: null });
    try {
      const session = await AuthService.continueAsGuest();
      await applySession(set, session);
    } catch (error) {
      set({ status: 'unauthenticated', error: getUserFacingErrorMessage(error) });
      throw error;
    }
  },

  setPlanningIntent: async (intent) => {
    await AuthService.setPlanningIntent(intent);
    const user = get().user;
    if (user) {
      set({ user: { ...user, planningIntent: intent }, session: get().session });
    }
  },

  logout: async () => {
    set({ status: 'loading', error: null });
    try {
      await AuthService.logout();
    } finally {
      set({
        status: 'unauthenticated',
        session: null,
        user: null,
      });
    }
  },

  deleteAccount: async () => {
    await AuthService.deleteAccount();
    set({
      status: 'unauthenticated',
      session: null,
      user: null,
    });
  },

  exportAccountData: () => AuthService.exportAccountData(),

  completeOnboarding: async () => {
    await AuthService.completeOnboarding();
    set({ onboardingComplete: true });
  },

  completeProfileSetup: async (payload) => {
    set({ error: null });
    const user = await AuthService.completeProfileSetup(payload);
    const session = get().session;
    set({
      status: 'authenticated',
      user,
      session: session ? { ...session, user } : session,
    });
  },

  updateProfile: async (payload) => {
    set({ error: null });
    const user = await AuthService.updateProfile(payload);
    const session = get().session;
    set({
      status: 'authenticated',
      user,
      session: session ? { ...session, user } : session,
    });
  },
}));
