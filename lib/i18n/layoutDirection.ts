import { I18nManager } from 'react-native';

/** ISO 639-1 codes that typically use RTL layout (V1 uses zh-Hans + en only; this pre-wires future locales). */
const RTL_LANGUAGE_BASES = new Set(['ar', 'he', 'fa', 'ur']);

/**
 * Keeps React Native RTL mode in sync with the active i18n language.
 * Changing `forceRTL` may require an app restart on some platforms; first launch with zh-Hans/en is always LTR.
 */
export function syncRtlWithLanguage(languageTag: string): void {
  const base = (languageTag.split('-')[0] ?? languageTag).toLowerCase();
  const wantRtl = RTL_LANGUAGE_BASES.has(base);

  I18nManager.allowRTL(true);
  if (I18nManager.isRTL !== wantRtl) {
    I18nManager.forceRTL(wantRtl);
  }
}
