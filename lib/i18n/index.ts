import * as Localization from 'expo-localization';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import en from '@/lib/i18n/locales/en.json';
import zhHans from '@/lib/i18n/locales/zh-Hans.json';
import { syncRtlWithLanguage } from '@/lib/i18n/layoutDirection';

const resources = {
  en: { translation: en },
  'zh-Hans': { translation: zhHans },
} as const;

export const supportedLanguages = ['zh-Hans', 'en'] as const;

export function resolveDeviceLanguage(tag: string | undefined): string {
  if (!tag) return 'en';
  if (tag.startsWith('zh')) {
    if (tag.includes('Hant') || tag.includes('TW') || tag.includes('HK')) return 'zh-Hans';
    return 'zh-Hans';
  }
  return 'en';
}

let initialized = false;

export async function initI18n(localeOverride: string | null) {
  const fromDevice = resolveDeviceLanguage(Localization.getLocales()[0]?.languageTag);
  const lng = localeOverride || fromDevice;

  if (!initialized) {
    await i18n.use(initReactI18next).init({
      resources,
      lng,
      fallbackLng: 'en',
      interpolation: { escapeValue: false },
      compatibilityJSON: 'v4',
    });
    initialized = true;
    syncRtlWithLanguage(lng);
    return;
  }
  await i18n.changeLanguage(lng);
  syncRtlWithLanguage(lng);
}

export { i18n };
