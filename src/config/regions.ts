import type { AppCurrency } from '@/types/estimate';
import type { AppLanguage, CountryCode, OtpProviderId, PaymentProviderId } from '@/types/preferences';

export interface RegionProfile {
  countryCode: CountryCode;
  label: string;
  currency: AppCurrency;
  /** Sample FX: how many PKR equal 1 unit of this currency. Display only — not a live rate. */
  pkrPerUnit: number;
  defaultLanguage: AppLanguage;
  /** Languages we may enable later for this region. */
  futureLanguages: AppLanguage[];
  otpProvider: OtpProviderId;
  paymentProvider: PaymentProviderId;
  /** Prefer phone OTP in the login UI. */
  preferPhoneOtp: boolean;
  phonePlaceholder: string;
}

/**
 * Region playbooks — catalogue/estimate amounts are authored in PKR and converted for display.
 * OTP/payment providers are selected by country (real wiring is backend-side later).
 */
export const REGION_PROFILES: Record<CountryCode, RegionProfile> = {
  PK: {
    countryCode: 'PK',
    label: 'Pakistan',
    currency: 'PKR',
    pkrPerUnit: 1,
    defaultLanguage: 'en',
    futureLanguages: ['ur'],
    otpProvider: 'local_pk',
    paymentProvider: 'jazzcash',
    preferPhoneOtp: true,
    phonePlaceholder: '+92 3XX XXXXXXX',
  },
  US: {
    countryCode: 'US',
    label: 'United States',
    currency: 'USD',
    pkrPerUnit: 278,
    defaultLanguage: 'en',
    futureLanguages: [],
    otpProvider: 'firebase',
    paymentProvider: 'stripe',
    preferPhoneOtp: false,
    phonePlaceholder: '+1 XXX XXX XXXX',
  },
  AE: {
    countryCode: 'AE',
    label: 'United Arab Emirates',
    currency: 'AED',
    pkrPerUnit: 76,
    defaultLanguage: 'en',
    futureLanguages: [],
    otpProvider: 'twilio',
    paymentProvider: 'stripe',
    preferPhoneOtp: false,
    phonePlaceholder: '+971 5X XXX XXXX',
  },
  GB: {
    countryCode: 'GB',
    label: 'United Kingdom',
    currency: 'GBP',
    pkrPerUnit: 350,
    defaultLanguage: 'en',
    futureLanguages: [],
    otpProvider: 'twilio',
    paymentProvider: 'stripe',
    preferPhoneOtp: false,
    phonePlaceholder: '+44 7XXX XXXXXX',
  },
  SA: {
    countryCode: 'SA',
    label: 'Saudi Arabia',
    currency: 'USD',
    pkrPerUnit: 278,
    defaultLanguage: 'en',
    futureLanguages: [],
    otpProvider: 'twilio',
    paymentProvider: 'stripe',
    preferPhoneOtp: false,
    phonePlaceholder: '+966 5X XXX XXXX',
  },
  OTHER: {
    countryCode: 'OTHER',
    label: 'International',
    currency: 'USD',
    pkrPerUnit: 278,
    defaultLanguage: 'en',
    futureLanguages: [],
    otpProvider: 'firebase',
    paymentProvider: 'stripe',
    preferPhoneOtp: false,
    phonePlaceholder: '+…',
  },
};

export const REGION_OPTIONS = Object.values(REGION_PROFILES);

export function getRegionProfile(code: CountryCode | string | undefined): RegionProfile {
  if (code && code in REGION_PROFILES) {
    return REGION_PROFILES[code as CountryCode];
  }
  return REGION_PROFILES.OTHER;
}

/** Map device region codes (ISO 3166-1 alpha-2) onto our supported profiles. */
export function mapDeviceRegionToCountry(regionCode: string | undefined | null): CountryCode {
  const code = (regionCode ?? '').toUpperCase();
  if (code === 'PK') return 'PK';
  if (code === 'US') return 'US';
  if (code === 'AE') return 'AE';
  if (code === 'GB' || code === 'UK') return 'GB';
  if (code === 'SA') return 'SA';
  return 'OTHER';
}
