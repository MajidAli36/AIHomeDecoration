import { Redirect } from 'expo-router';
import type { ReactNode } from 'react';

import { isFeatureEnabled, type FeatureKey } from '@/config/features';
import { routes } from '@/constants/routes';

interface FeatureRedirectProps {
  feature: FeatureKey;
  children: ReactNode;
}

/**
 * When a feature flag is off, send the user Home instead of a blank/broken screen.
 * Layouts stay mounted; only the gated branch redirects.
 */
export function FeatureRedirect({ feature, children }: FeatureRedirectProps) {
  if (!isFeatureEnabled(feature)) {
    return <Redirect href={routes.tabs} />;
  }
  return <>{children}</>;
}
