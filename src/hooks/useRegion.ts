import { useMemo } from 'react';

import { getRegionProfile, REGION_OPTIONS } from '@/config/regions';
import { applyRegionOverride } from '@/services/region';
import { usePreferencesStore } from '@/store';
import type { CountryCode } from '@/types/preferences';
import { formatPrice, formatPKR } from '@/utils/format';
import { convertFromPkr, getActiveMoneyContext } from '@/utils/money';

/** Region + money helpers for screens. */
export function useRegion() {
  const preferences = usePreferencesStore((s) => s.preferences);
  const hydrate = usePreferencesStore((s) => s.hydrate);
  const update = usePreferencesStore((s) => s.update);

  const countryCode = (preferences?.countryCode ?? 'PK') as CountryCode;
  const profile = useMemo(() => getRegionProfile(countryCode), [countryCode]);

  return {
    preferences,
    profile,
    countryCode,
    currency: preferences?.currency ?? profile.currency,
    otpProvider: preferences?.otpProvider ?? profile.otpProvider,
    paymentProvider: preferences?.paymentProvider ?? profile.paymentProvider,
    preferPhoneOtp: profile.preferPhoneOtp,
    regions: REGION_OPTIONS,
    formatPrice,
    formatPKR,
    convertFromPkr,
    moneyContext: getActiveMoneyContext(),
    setCountry: async (code: CountryCode) => {
      const next = await applyRegionOverride(code);
      await update({
        countryCode: next.countryCode,
        currency: next.currency,
        otpProvider: next.otpProvider,
        paymentProvider: next.paymentProvider,
        regionLocked: true,
        language: 'en',
      });
      await hydrate();
      return next;
    },
  };
}
