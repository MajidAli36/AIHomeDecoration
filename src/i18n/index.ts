import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { I18nManager } from 'react-native';

import en from './locales/en.json';
import ur from './locales/ur.json';

/**
 * Launch language is English only.
 * Urdu (and other region packs) stay registered for a later release.
 */
void i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    ur: { translation: ur },
  },
  lng: 'en',
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
});

export async function setAppLanguage(lang: 'en' | 'ur') {
  // Soft-lock: ignore non-English until multi-language ships.
  const next = lang === 'en' ? 'en' : 'en';
  await i18n.changeLanguage(next);
  if (I18nManager.isRTL) {
    I18nManager.allowRTL(false);
    I18nManager.forceRTL(false);
  }
}

/** Future entry point for region language packs (ur, ar, …). */
export function getAvailableLanguagesForRegion(_countryCode: string): Array<'en' | 'ur'> {
  return ['en'];
}

export default i18n;
