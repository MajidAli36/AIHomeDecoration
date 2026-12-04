import * as Localization from 'expo-localization';

import { getRegionProfile, mapDeviceRegionToCountry } from '@/config/regions';
import { setAppLanguage } from '@/i18n';
import { preferencesService } from '@/services/preferences/preferencesService';
import type { UserPreferences } from '@/types/preferences';
import { setActiveMoneyContext } from '@/utils/money';

/**
 * Detect device region and apply currency / OTP / payment playbook.
 * Language stays English for launch; Urdu reserved for a later PK pack.
 */
export async function ensureRegionPreferences(): Promise<UserPreferences> {
  const current = await preferencesService.get();

  if (current.regionLocked) {
    setActiveMoneyContext(current.countryCode, current.currency);
    await setAppLanguage('en');
    return current;
  }

  const regionCode = Localization.getLocales()[0]?.regionCode;
  const countryCode = mapDeviceRegionToCountry(regionCode);
  const profile = getRegionProfile(countryCode);

  const next = await preferencesService.save({
    countryCode: profile.countryCode,
    currency: profile.currency,
    otpProvider: profile.otpProvider,
    paymentProvider: profile.paymentProvider,
    language: 'en',
    regionLocked: true,
    defaultCityId: profile.countryCode === 'PK' ? current.defaultCityId : 'other',
  });

  setActiveMoneyContext(next.countryCode, next.currency);
  await setAppLanguage('en');
  return next;
}

export async function applyRegionOverride(
  countryCode: UserPreferences['countryCode'],
): Promise<UserPreferences> {
  const profile = getRegionProfile(countryCode);
  const next = await preferencesService.save({
    countryCode: profile.countryCode,
    currency: profile.currency,
    otpProvider: profile.otpProvider,
    paymentProvider: profile.paymentProvider,
    language: 'en',
    regionLocked: true,
    defaultCityId: profile.countryCode === 'PK' ? 'lahore' : 'other',
  });
  setActiveMoneyContext(next.countryCode, next.currency);
  await setAppLanguage('en');
  return next;
}
