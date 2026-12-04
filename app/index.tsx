import { Redirect } from 'expo-router';

import { LoadingState } from '@/components';
import { routes } from '@/constants/routes';
import { useAuthStore } from '@/store';

/**
 * Startup route gate.
 * Auth is mock-local until the ASP.NET backend exists.
 */
export default function Index() {
  const status = useAuthStore((s) => s.status);
  const user = useAuthStore((s) => s.user);
  const onboardingComplete = useAuthStore((s) => s.onboardingComplete);

  if (status === 'idle' || status === 'loading') {
    return <LoadingState fullScreen message="Preparing AIHomeDecoration…" />;
  }

  if (status === 'authenticated' && user) {
    if (!user.profileSetupComplete) {
      return <Redirect href={routes.profileSetup} />;
    }
    return <Redirect href={routes.tabs} />;
  }

  if (!onboardingComplete) {
    return <Redirect href={routes.welcome} />;
  }

  return <Redirect href={routes.login} />;
}
