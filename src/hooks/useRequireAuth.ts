import { useAuthStore } from '@/store';

/**
 * Auth gate helper for protected layouts.
 * Returns whether the current session may access authenticated areas.
 */
export function useRequireAuth(): {
  isLoading: boolean;
  isAuthenticated: boolean;
  needsProfileSetup: boolean;
} {
  const status = useAuthStore((s) => s.status);
  const user = useAuthStore((s) => s.user);

  return {
    isLoading: status === 'idle' || status === 'loading',
    isAuthenticated: status === 'authenticated' && !!user,
    needsProfileSetup: status === 'authenticated' && !!user && !user.profileSetupComplete,
  };
}
