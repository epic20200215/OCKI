import { Stack } from 'expo-router';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';

import { OckiCard } from '@/components/ui/OckiCard';
import { ScreenScaffold } from '@/components/ui/ScreenScaffold';
import { SubPageHeader } from '@/components/ui/SubPageHeader';
import { OckiTheme } from '@/constants/OckiTheme';
import { playUiTap } from '@/lib/audio/uiFeedback';
import { syncOckiReminderSchedule } from '@/lib/notifications/reminderScheduler';
import { useUserStore } from '@/lib/stores/userStore';


const HOURS = [8, 12, 18, 20];

export default function RemindersSettingsScreen() {
  const { t } = useTranslation();
  const reminderEnabled = useUserStore((s) => s.reminderEnabled);
  const reminderHourLocal = useUserStore((s) => s.reminderHourLocal);
  const setReminderPrefs = useUserStore((s) => s.setReminderPrefs);

  useEffect(() => {
    void syncOckiReminderSchedule(
      reminderEnabled,
      reminderHourLocal,
      t('notifications.reminder_title'),
      t('notifications.reminder_body')
    );
  }, [reminderEnabled, reminderHourLocal, t]);

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <ScreenScaffold scroll>
        <SubPageHeader />



        <OckiCard tone="white" style={styles.panelCard}>

          <View style={styles.row}>
            <View style={styles.rowTextWrap}>
              <Text style={styles.rowTitle}>{t('settings.reminder_enable')}</Text>
              <Text style={styles.rowBody}>{t('settings.reminder_story')}</Text>
            </View>
            <Switch value={reminderEnabled} onValueChange={(value) => setReminderPrefs(value, reminderHourLocal)} />
          </View>
          <Text style={styles.note}>{t('settings.reminder_note')}</Text>
        </OckiCard>

        <OckiCard tone="white" style={styles.panelCard}>
          <Text style={styles.sectionTitle}>{t('settings.reminder_hour')}</Text>
          <Text style={styles.sectionBody}>{t('settings.reminder_time_hint')}</Text>
          <View style={styles.chips}>
            {HOURS.map((hour) => (
              <Pressable
                key={hour}
                style={[styles.chip, reminderHourLocal === hour && styles.chipOn]}
                onPressIn={() => void playUiTap()}
                onPress={() => setReminderPrefs(reminderEnabled, hour)}>

                <Text style={[styles.chipText, reminderHourLocal === hour && styles.chipTextOn]}>{hour}:00</Text>
              </Pressable>
            ))}
          </View>
          <View style={styles.previewPill}>
            <Text style={styles.previewText}>
              {reminderEnabled ? t('settings.on') : t('settings.off')} · {reminderHourLocal}:00
            </Text>
          </View>
        </OckiCard>
      </ScreenScaffold>
    </>
  );
}

const styles = StyleSheet.create({
  panelCard: {

    gap: 12,
    marginBottom: 14,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  rowTextWrap: {
    flex: 1,
  },
  rowTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  rowBody: {
    marginTop: 6,
    fontSize: 13,
    lineHeight: 20,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
  },
  note: {
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  sectionBody: {
    fontSize: 13,
    lineHeight: 20,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  chip: {
    borderRadius: 999,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: OckiTheme.color.surfaceCard,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  chipOn: {
    backgroundColor: OckiTheme.color.surfaceYellow,
  },
  chipText: {
    fontSize: 14,
    fontWeight: '800',
    color: OckiTheme.color.outlineStrong,
  },
  chipTextOn: {
    color: OckiTheme.color.outlineStrong,
  },
  previewPill: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: OckiTheme.color.surfaceMint,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  previewText: {
    fontSize: 12,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
});
