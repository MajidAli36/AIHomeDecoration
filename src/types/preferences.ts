import type { PlanningIntent } from './auth';
import type { AppCurrency, EstimateCityId } from './estimate';
import type { LinearUnit, MarlaStandardSqFt } from './measurement';

export type { AppCurrency, EstimateCurrency } from './estimate';

/** English only for launch; ur (and more) stay typed for later region packs. */
export type AppLanguage = 'en' | 'ur';

export type ColorSchemePreference = 'system' | 'light' | 'dark';

export type CountryCode = 'PK' | 'US' | 'AE' | 'GB' | 'SA' | 'OTHER';

export type OtpProviderId = 'mock' | 'local_pk' | 'firebase' | 'twilio';
export type PaymentProviderId = 'mock' | 'jazzcash' | 'easypaisa' | 'stripe' | 'none';

export interface UserPreferences {
  language: AppLanguage;
  /** ISO-like country profile driving currency, OTP, and payments. */
  countryCode: CountryCode;
  /** True after first auto-detect or manual override. */
  regionLocked: boolean;
  otpProvider: OtpProviderId;
  paymentProvider: PaymentProviderId;
  measurementUnit: LinearUnit;
  currency: AppCurrency;
  /** Default 225 sq ft; some societies use 272.25. */
  marlaStandardSqFt: MarlaStandardSqFt;
  defaultCityId: EstimateCityId;
  colorScheme: ColorSchemePreference;
  notificationsEnabled: boolean;
  emailUpdatesEnabled: boolean;
  /** Personalizes home shortcuts after onboarding. */
  planningIntent?: PlanningIntent;
  updatedAt: string;
}
