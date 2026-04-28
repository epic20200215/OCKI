import Ionicons from '@expo/vector-icons/Ionicons';
import { Stack, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { OckiCard } from '@/components/ui/OckiCard';
import { ScreenScaffold } from '@/components/ui/ScreenScaffold';
import { SubPageHeader } from '@/components/ui/SubPageHeader';

import { OckiTheme } from '@/constants/OckiTheme';
import { playUiTap } from '@/lib/audio/uiFeedback';
import { useUserStore } from '@/lib/stores/userStore';


function SettingRow({
  icon,
  label,
  sub,
  value,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  sub: string;
  value?: string;
  onPress: () => void;
}) {
  return (
    <Pressable style={styles.row} onPressIn={() => void playUiTap()} onPress={onPress}>

      <View style={styles.rowLeft}>
        <View style={styles.iconWrap}>
          <Ionicons name={icon} size={18} color={OckiTheme.color.outlineStrong} />
        </View>
        <View style={styles.rowTextWrap}>
          <Text style={styles.rowLabel}>{label}</Text>
          <Text style={styles.rowSub}>{sub}</Text>
        </View>
      </View>
      <View style={styles.rowRight}>
        {value ? <Text style={styles.rowValue}>{value}</Text> : null}
        <Ionicons name="chevron-forward" size={18} color={OckiTheme.color.outlineStrong} />
      </View>
    </Pressable>
  );
}

export default function SettingsIndexScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const localeOverride = useUserStore((s) => s.localeOverride);
  const reminderEnabled = useUserStore((s) => s.reminderEnabled);
  const reminderHourLocal = useUserStore((s) => s.reminderHourLocal);

  const languageValue = localeOverride === null ? t('settings.lang_device') : t(`settings.lang_${localeOverride.replace('-', '_')}` as never);
  const reminderValue = reminderEnabled ? `${reminderHourLocal}:00` : t('settings.off');

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <ScreenScaffold scroll>
        <SubPageHeader title={t('settings.title')} />
        <OckiCard tone="warm" style={styles.heroCard}>

          <Text style={styles.heroTitle}>{t('settings.title')}</Text>
          <Text style={styles.heroBody}>{t('settings.subtitle')}</Text>
        </OckiCard>

        <OckiCard tone="white" style={styles.groupCard}>
          <SettingRow
            icon="globe-outline"
            label={t('settings.language')}
            sub={t('settings.language_title')}
            value={languageValue}
            onPress={() => router.push('/settings/language')}
          />
          <SettingRow
            icon="notifications-outline"
            label={t('settings.reminders')}
            sub={t('settings.reminder_title')}
            value={reminderValue}
            onPress={() => router.push('/settings/reminders')}
          />
          <SettingRow
            icon="people-outline"
            label={t('profile.menu_parent')}
            sub={t('parental.tap_to_open')}
            onPress={() => router.push('/parent-gate')}
          />
          <SettingRow
            icon="shield-outline"
            label={t('profile.menu_privacy')}
            sub={t('privacy.title')}
            onPress={() => router.push('/privacy')}
          />
          <SettingRow
            icon="information-circle-outline"
            label={t('profile.menu_about')}
            sub={t('about.body')}
            onPress={() => router.push('/about')}
          />
        </OckiCard>
      </ScreenScaffold>
    </>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    marginBottom: 16,
    gap: 6,
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  heroBody: {
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
  },
  groupCard: {
    gap: 10,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 22,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: OckiTheme.color.surfaceCard,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: OckiTheme.color.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTextWrap: {
    flex: 1,
  },
  rowLabel: {
    fontSize: 16,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  rowSub: {
    marginTop: 2,
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
  },
  rowRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginLeft: 8,
  },
  rowValue: {
    maxWidth: 90,
    fontSize: 12,
    fontWeight: '800',
    color: OckiTheme.color.textSecondary,
    textAlign: 'right',
  },
});
