import Ionicons from '@expo/vector-icons/Ionicons';
import { Stack, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { OckiCard } from '@/components/ui/OckiCard';
import { ScreenScaffold } from '@/components/ui/ScreenScaffold';
import { SubPageHeader } from '@/components/ui/SubPageHeader';
import { OckiTheme } from '@/constants/OckiTheme';
import { sumGemTransactionsBetween } from '@/lib/db/gemTransactionRepository';
import { countResultCardsBetween } from '@/lib/db/resultCardRepository';
import { listWeeklyReports, upsertWeeklyReport } from '@/lib/db/weeklyReportRepository';
import { mondayWeekStart } from '@/lib/domain/weekStart';
import { useUserStore } from '@/lib/stores/userStore';

function localWeekRangeIso(weekStart: string): { startIso: string; endIsoExclusive: string } {
  const start = new Date(`${weekStart}T00:00:00`);
  const end = new Date(start);
  end.setDate(end.getDate() + 7);
  return {
    startIso: start.toISOString(),
    endIsoExclusive: end.toISOString(),
  };
}

export default function WeeklyReportScreen() {
  const { t } = useTranslation();
  const db = useSQLiteContext();
  const streak = useUserStore((s) => s.streak);
  const [rows, setRows] = useState<Awaited<ReturnType<typeof listWeeklyReports>>>([]);
  const [weeklyGemDelta, setWeeklyGemDelta] = useState(0);
  const [loading, setLoading] = useState(true);

  const sync = useCallback(async () => {
    const week = mondayWeekStart(new Date());
    const { startIso, endIsoExclusive } = localWeekRangeIso(week);
    const [tasksCompleted, gemsDelta] = await Promise.all([
      countResultCardsBetween(db, startIso, endIsoExclusive),
      sumGemTransactionsBetween(db, startIso, endIsoExclusive),
    ]);
    await upsertWeeklyReport(db, {
      week_start: week,
      tasks_completed: tasksCompleted,
      highlights: t('weeklyReport.highlight_tpl', { streak, gems: gemsDelta, tasks: tasksCompleted }),
      suggestion:
        tasksCompleted > 0
          ? t('weeklyReport.suggestion_keep')
          : t('weeklyReport.suggestion_default'),
    });
    const list = await listWeeklyReports(db, 8);
    setRows(list);
    setWeeklyGemDelta(gemsDelta);
    setLoading(false);
  }, [db, streak, t]);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      void sync();
    }, [sync])
  );

  const latest = rows[0] ?? null;

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <ScreenScaffold scroll>
        <SubPageHeader title={t('weeklyReport.title')} backTo="/profile" />
        {loading ? (
          <View style={styles.loadingWrap}>
            <ActivityIndicator />
          </View>
        ) : !latest ? (
          <OckiCard tone="white" style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>{t('weeklyReport.empty')}</Text>
            <Text style={styles.emptyBody}>{t('weeklyReport.archive_empty_hint')}</Text>
          </OckiCard>
        ) : (
          <>
            <OckiCard tone="warm" style={styles.heroCard}>
              <View style={styles.heroTopRow}>
                <View style={styles.heroIconWrap}>
                  <Ionicons name="newspaper-outline" size={24} color={OckiTheme.color.outlineStrong} />
                </View>
                <View style={styles.heroTextWrap}>
                  <Text style={styles.heroBadge}>{t('weeklyReport.hero_badge')}</Text>
                  <Text style={styles.heroTitle}>{t('weeklyReport.hero_title')}</Text>
                  <Text style={styles.heroBody}>{t('weeklyReport.hero_body')}</Text>
                </View>
              </View>
              <View style={styles.metricRow}>
                <View style={styles.metricCard}>
                  <Text style={styles.metricValue}>{latest.tasks_completed}</Text>
                  <Text style={styles.metricLabel}>{t('weeklyReport.summary_tasks')}</Text>
                </View>
                <View style={styles.metricCard}>
                  <Text style={styles.metricValue}>{streak}</Text>
                  <Text style={styles.metricLabel}>{t('weeklyReport.summary_streak')}</Text>
                </View>
                <View style={styles.metricCard}>
                  <Text style={styles.metricValue}>{weeklyGemDelta}</Text>
                  <Text style={styles.metricLabel}>{t('weeklyReport.summary_gems')}</Text>
                </View>
              </View>
            </OckiCard>

            <OckiCard tone="lavender" style={styles.sectionCard}>
              <Text style={styles.sectionTitle}>{t('weeklyReport.highlight_title')}</Text>
              <Text style={styles.sectionBody}>{latest.highlights ?? t('weeklyReport.empty')}</Text>
            </OckiCard>

            <OckiCard tone="mint" style={styles.sectionCard}>
              <Text style={styles.sectionTitle}>{t('weeklyReport.suggestion_title')}</Text>
              <Text style={styles.sectionBody}>{latest.suggestion ?? t('weeklyReport.suggestion_default')}</Text>
            </OckiCard>

            <Text style={styles.archiveTitle}>{t('weeklyReport.archive_title')}</Text>
            <View style={styles.archiveList}>
              {rows.map((row, index) => (
                <OckiCard key={row.week_start} tone="white" style={styles.archiveCard}>
                  <View style={styles.archiveHeader}>
                    <Text style={styles.archiveWeek}>{row.week_start}</Text>
                    {index === 0 ? (
                      <View style={styles.latestPill}>
                        <Text style={styles.latestPillText}>{t('weeklyReport.hero_badge')}</Text>
                      </View>
                    ) : null}
                  </View>
                  <Text style={styles.archiveMeta}>{t('weeklyReport.tasks_n', { n: row.tasks_completed })}</Text>
                  {index === 0 ? <Text style={styles.archiveMeta}>{t('weeklyReport.gems_delta', { n: weeklyGemDelta })}</Text> : null}
                  {row.highlights ? <Text style={styles.archiveBody}>{row.highlights}</Text> : null}
                </OckiCard>
              ))}
            </View>
          </>
        )}
      </ScreenScaffold>
    </>
  );
}

const styles = StyleSheet.create({
  loadingWrap: {
    flex: 1,
    minHeight: 320,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyCard: {
    marginTop: 24,
    gap: 6,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  emptyBody: {
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
  },
  heroCard: {
    marginBottom: 16,
    gap: 14,
  },
  heroTopRow: {
    flexDirection: 'row',
    gap: 12,
  },
  heroIconWrap: {
    width: 52,
    height: 52,
    borderRadius: 18,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: OckiTheme.color.surfaceCard,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroTextWrap: {
    flex: 1,
  },
  heroBadge: {
    fontSize: 12,
    fontWeight: '900',
    color: OckiTheme.color.moodAiAccent,
  },
  heroTitle: {
    marginTop: 4,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  heroBody: {
    marginTop: 6,
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
  },
  metricRow: {
    flexDirection: 'row',
    gap: 10,
  },
  metricCard: {
    flex: 1,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: OckiTheme.color.surfaceCard,
    paddingVertical: 12,
    alignItems: 'center',
  },
  metricValue: {
    fontSize: 24,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  metricLabel: {
    marginTop: 4,
    fontSize: 12,
    fontWeight: '800',
    color: OckiTheme.color.textSecondary,
    textAlign: 'center',
  },
  sectionCard: {
    marginBottom: 14,
    gap: 8,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  sectionBody: {
    fontSize: 14,
    lineHeight: 22,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
  },
  archiveTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
    marginBottom: 10,
  },
  archiveList: {
    gap: 12,
    paddingBottom: 12,
  },
  archiveCard: {
    gap: 6,
  },
  archiveHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  archiveWeek: {
    fontSize: 18,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  latestPill: {
    borderRadius: 999,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: OckiTheme.color.surfaceYellow,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  latestPillText: {
    fontSize: 11,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  archiveMeta: {
    fontSize: 12,
    fontWeight: '800',
    color: OckiTheme.color.textSecondary,
  },
  archiveBody: {
    marginTop: 2,
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '700',
    color: OckiTheme.color.outlineStrong,
  },
});
