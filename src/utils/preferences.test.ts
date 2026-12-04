import { describe, expect, it } from 'vitest';

import type { UserPreferences } from '@/types/preferences';

describe('user preferences shape', () => {
  it('accepts expected default preference values', () => {
    const prefs: UserPreferences = {
      language: 'en',
      countryCode: 'PK',
      regionLocked: true,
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
    expect(prefs.language).toBe('en');
    expect(prefs.countryCode).toBe('PK');
    expect(prefs.currency).toBe('PKR');
  });
});
