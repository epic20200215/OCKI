import * as Localization from 'expo-localization';
import { Stack } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ScreenScaffold } from '@/components/ui/ScreenScaffold';

import { SubPageHeader } from '@/components/ui/SubPageHeader';
import { OckiTheme } from '@/constants/OckiTheme';
import { playUiTap } from '@/lib/audio/uiFeedback';
import { resolveDeviceLanguage, supportedLanguages } from '@/lib/i18n';
import { syncRtlWithLanguage } from '@/lib/i18n/layoutDirection';

import { useUserStore } from '@/lib/stores/userStore';

export default function LanguageSettingsScreen() {
  const { t, i18n } = useTranslation();
  const localeOverride = useUserStore((s) => s.localeOverride);
  const setLocaleOverride = useUserStore((s) => s.setLocaleOverride);

  const pick = async (lng: string | null) => {
    setLocaleOverride(lng);
    const next = lng ?? resolveDeviceLanguage(Localization.getLocales()[0]?.languageTag);
    await i18n.changeLanguage(next);
    syncRtlWithLanguage(next);
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <ScreenScaffold scroll>
        <SubPageHeader />



        <View style={styles.list}>

          <Pressable style={[styles.optionCard, localeOverride === null && styles.optionCardOn]} onPress={() => void pick(null)}>
            <View style={styles.optionTextWrap}>
              <Text style={styles.optionTitle}>{t('settings.lang_device')}</Text>
              <Text style={styles.optionSub}>{t('settings.language_hint')}</Text>
            </View>
            <Text style={styles.optionState}>{localeOverride === null ? '✓' : ''}</Text>
          </Pressable>

          {supportedLanguages.map((lng) => {
            const selected = localeOverride === lng;
            return (
              <Pressable
                key={lng}
                style={[styles.optionCard, selected && styles.optionCardOn]}
                onPressIn={() => void playUiTap()}
                onPress={() => void pick(lng)}>

                <View style={styles.optionTextWrap}>
                  <Text style={styles.optionTitle}>{t(`settings.lang_${lng.replace('-', '_')}` as const)}</Text>
                  <Text style={styles.optionSub}>{t('settings.language_current')}</Text>
                </View>
                <Text style={styles.optionState}>{selected ? '✓' : ''}</Text>
              </Pressable>
            );
          })}
        </View>
      </ScreenScaffold>
    </>
  );
}

const styles = StyleSheet.create({
  list: {

    gap: 12,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 24,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: OckiTheme.color.surfaceCard,
    paddingHorizontal: 14,
    paddingVertical: 16,
    shadowColor: '#1A2442',
    shadowOpacity: 0.15,
    shadowRadius: 0,
    shadowOffset: { width: 2, height: 3 },
    elevation: 3,
  },
  optionCardOn: {
    backgroundColor: OckiTheme.color.surfaceBlue,
  },
  optionTextWrap: {
    flex: 1,
  },
  optionTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  optionSub: {
    marginTop: 4,
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
  },
  optionState: {
    width: 24,
    textAlign: 'center',
    fontSize: 18,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
});
