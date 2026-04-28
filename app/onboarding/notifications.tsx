import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { OckiFullMascot } from '@/components/art/OckiMascot';
import { OckiCard } from '@/components/ui/OckiCard';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { OckiTheme } from '@/constants/OckiTheme';
import { syncOckiReminderSchedule } from '@/lib/notifications/reminderScheduler';
import { useUserStore } from '@/lib/stores/userStore';

export default function OnboardingNotificationsScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const reminderHourLocal = useUserStore((s) => s.reminderHourLocal);
  const completeOnboarding = useUserStore((s) => s.completeOnboarding);
  const setReminderPrefs = useUserStore((s) => s.setReminderPrefs);
  const setOnboardingStep = useUserStore((s) => s.setOnboardingStep);
  const [saving, setSaving] = useState(false);

  const finish = async (enabled: boolean) => {
    if (saving) return;
    setSaving(true);
    setReminderPrefs(enabled, reminderHourLocal);
    if (enabled) {
      await syncOckiReminderSchedule(
        true,
        reminderHourLocal,
        t('notifications.reminder_title'),
        t('notifications.reminder_body')
      );
    }
    setSaving(false);
    setOnboardingStep(5);
    completeOnboarding();
    router.replace('/(db)/(tabs)');
  };

  return (
    <View style={styles.container}>
      <View style={styles.progressHeader}>
        <Text style={styles.progressText}>5 / 5</Text>
        <Text style={styles.progressHint}>{t('onboarding.step_reminders')}</Text>
      </View>
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: '100%' }]} />
      </View>

      <OckiCard tone="mint" style={styles.heroCard}>
        <View style={styles.heroRow}>
          <View style={styles.heroTextWrap}>
            <Text style={styles.heroBadge}>{t('onboarding.notify_badge')}</Text>
            <Text style={styles.title}>{t('onboarding.notify_title')}</Text>
            <Text style={styles.sub}>{t('onboarding.notify_body')}</Text>
          </View>
          <OckiFullMascot size={98} />
        </View>
      </OckiCard>

      <OckiCard tone="white" style={styles.detailCard}>
        <Text style={styles.detailTitle}>{t('onboarding.notify_note')}</Text>
        <Text style={styles.detailBody}>{t('settings.reminder_note')}</Text>
        <View style={styles.previewPill}>
          <Text style={styles.previewText}>{t('onboarding.notify_preview', { hour: reminderHourLocal })}</Text>
        </View>
      </OckiCard>

      <View style={styles.actions}>
        <PrimaryButton
          title={saving ? t('onboarding.notify_saving') : t('onboarding.notify_enable')}
          onPress={() => void finish(true)}
          disabled={saving}
          style={styles.primaryButton}
        />
        <PrimaryButton
          title={t('onboarding.notify_skip')}
          tone="outline"
          onPress={() => void finish(false)}
          disabled={saving}
        />
      </View>
      {saving ? <ActivityIndicator style={styles.loading} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: OckiTheme.spacing.screenHorizontal,
    paddingTop: 54,
    paddingBottom: 28,
    backgroundColor: OckiTheme.color.surfaceBackground,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressText: {
    fontSize: 13,
    fontWeight: '900',
    color: OckiTheme.color.moodAiAccent,
  },
  progressHint: {
    fontSize: 13,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
  },
  progressTrack: {
    height: 10,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: OckiTheme.color.surfaceCard,
    overflow: 'hidden',
    marginTop: 10,
    marginBottom: 18,
  },
  progressFill: {
    height: '100%',
    backgroundColor: OckiTheme.color.surfaceYellow,
  },
  heroCard: {
    marginBottom: 18,
  },
  heroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  heroTextWrap: {
    flex: 1,
  },
  heroBadge: {
    fontSize: 12,
    fontWeight: '900',
    color: OckiTheme.color.moodAiAccent,
  },
  title: {
    marginTop: 6,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  sub: {
    marginTop: 8,
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
  },
  detailCard: {
    gap: 8,
  },
  detailTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  detailBody: {
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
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
  actions: {
    marginTop: 'auto',
    gap: 12,
  },
  primaryButton: {
    marginTop: 20,
  },
  loading: {
    marginTop: 14,
  },
});
