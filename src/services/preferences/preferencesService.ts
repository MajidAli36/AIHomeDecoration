import { STORAGE_KEYS } from '@/constants/storageKeys';
import { getRegionProfile } from '@/config/regions';
import { asyncStorage } from '@/services/storage';
import type { UserPreferences } from '@/types/preferences';
import { setActiveMoneyContext } from '@/utils/money';

export const DEFAULT_PREFERENCES: UserPreferences = {
  language: 'en',
  countryCode: 'PK',
  regionLocked: false,
  otpProvider: 'local_pk',
  paymentProvider: 'jazzcash',
  measurementUnit: 'm',
  currency: 'PKR',
  marlaStandardSqFt: 225,
  defaultCityId: 'lahore',
  colorScheme: 'system',
  notificationsEnabled: true,
  emailUpdatesEnabled: false,
  updatedAt: new Date().toISOString(),
};

function normalize(stored: Partial<UserPreferences> | null): UserPreferences {
  const merged: UserPreferences = {
    ...DEFAULT_PREFERENCES,
    ...stored,
    language: 'en', // launch: English only
    marlaStandardSqFt: stored?.marlaStandardSqFt ?? DEFAULT_PREFERENCES.marlaStandardSqFt,
    defaultCityId: stored?.defaultCityId ?? DEFAULT_PREFERENCES.defaultCityId,
    colorScheme: stored?.colorScheme ?? DEFAULT_PREFERENCES.colorScheme,
    countryCode: stored?.countryCode ?? DEFAULT_PREFERENCES.countryCode,
    regionLocked: stored?.regionLocked ?? false,
    otpProvider: stored?.otpProvider ?? DEFAULT_PREFERENCES.otpProvider,
    paymentProvider: stored?.paymentProvider ?? DEFAULT_PREFERENCES.paymentProvider,
    currency: stored?.currency ?? DEFAULT_PREFERENCES.currency,
    updatedAt: stored?.updatedAt ?? DEFAULT_PREFERENCES.updatedAt,
  };

  // Keep currency / providers aligned with country when possible.
  const profile = getRegionProfile(merged.countryCode);
  if (!stored?.currency) merged.currency = profile.currency;
  if (!stored?.otpProvider) merged.otpProvider = profile.otpProvider;
  if (!stored?.paymentProvider) merged.paymentProvider = profile.paymentProvider;

  setActiveMoneyContext(merged.countryCode, merged.currency);
  return merged;
}

export const preferencesService = {
  async get(): Promise<UserPreferences> {
    const stored = await asyncStorage.getItem<Partial<UserPreferences>>(
      STORAGE_KEYS.USER_PREFERENCES,
    );
    return normalize(stored);
  },

  async save(partial: Partial<UserPreferences>): Promise<UserPreferences> {
    const current = await this.get();
    const next = normalize({
      ...current,
      ...partial,
      language: 'en',
      updatedAt: new Date().toISOString(),
    });
    await asyncStorage.setItem(STORAGE_KEYS.USER_PREFERENCES, next);
    setActiveMoneyContext(next.countryCode, next.currency);
    return next;
  },
};
