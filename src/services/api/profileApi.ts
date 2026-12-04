import type { AuthUser, PlanningIntent, ProfileSetupPayload } from '@/types/auth';
import { apiRequest } from './client';

export const profileApi = {
  get(): Promise<AuthUser> {
    return apiRequest<AuthUser>({ method: 'GET', url: '/api/profile' });
  },

  update(
    payload: Partial<ProfileSetupPayload> & {
      email?: string;
      planningIntent?: PlanningIntent;
      profileSetupComplete?: boolean;
      onboardingComplete?: boolean;
    },
  ): Promise<AuthUser> {
    return apiRequest<AuthUser>({ method: 'PUT', url: '/api/profile', data: payload });
  },

  deleteAccount(): Promise<void> {
    return apiRequest<void>({ method: 'DELETE', url: '/api/profile' });
  },

  exportData(): Promise<object> {
    return apiRequest<object>({ method: 'GET', url: '/api/profile/export' });
  },
};
