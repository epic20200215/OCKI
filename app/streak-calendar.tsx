import Ionicons from '@expo/vector-icons/Ionicons';
import { Stack } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View } from 'react-native';

import { OckiCard } from '@/components/ui/OckiCard';
import { OckiStateScene } from '@/components/ui/OckiStateScene';
import { OckiTheme } from '@/constants/OckiTheme';
import { useUserStore } from '@/lib/stores/userStore';

function monthMeta(now: Date) {
  const year = now.getFullYear();
  const month = now.getMonth();
  const totalDays = new Date(year, month + 1, 0).getDate();
  const jsWeekday = new Date(year, month, 1).getDay();
  const firstWeekday = (jsWeekday + 6) % 7;
  return { year, month, totalDays, firstWeekday };
}

function activeDaysInMonth(now: Date, streak: number) {
  const set = new Set<number>();
  const year = now.getFullYear();
  const month = now.getMonth();
  for (let i = 0; i < streak; i++) {
    const d = new Date(year, month, now.getDate() - i);
    if (d.getFullYear() !== year || d.getMonth() !== month) break;
    set.add(d.getDate());
  }
  return set;
}

export default function StreakCalendarScreen() {
  const { t } = useTranslation();
  const streak = useUserStore((s) => s.streak);
  const now = new Date();
  const { totalDays, firstWeekday } = monthMeta(now);
  const activeDays = activeDaysInMonth(now, streak);
  const week = [
    t('streakCalendar.weekday_mon', { defaultValue: '一' }),
    t('streakCalendar.weekday_tue', { defaultValue: '二' }),
    t('streakCalendar.weekday_wed', { defaultValue: '三' }),
    t('streakCalendar.weekday_thu', { defaultValue: '四' }),
    t('streakCalendar.weekday_fri', { defaultValue: '五' }),
    t('streakCalendar.weekday_sat', { defaultValue: '六' }),
    t('streakCalendar.weekday_sun', { defaultValue: '日' }),
  ];

  const cells: (number | null)[] = [];

  for (let i = 0; i < firstWeekday; i++) cells.push(null);
  for (let d = 1; d <= totalDays; d++) cells.push(d);

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <OckiStateScene title={t('streakCalendar.streak_n', { n: streak })} tone="yellow" mascotSize={160}>
        <OckiCard tone="white" style={styles.calendarCard}>
          <View style={styles.weekRow}>
            {week.map((label, index) => (
              <Text key={`${label}-${index}`} style={styles.weekLabel}>
                {label}
              </Text>
            ))}
          </View>
          <View style={styles.grid}>
            {cells.map((day, index) => {
              if (!day) {
                return <View key={`empty-${index}`} style={styles.cell} />;
              }
              const active = activeDays.has(day);
              const today = day === now.getDate();
              return (
                <View key={day} style={styles.cell}>
                  <View style={[styles.dayDot, active && styles.dayDotOn, today && styles.dayDotToday]}>
                    <Text style={[styles.dayText, active && styles.dayTextOn]}>{day}</Text>
                    {active ? (
                      <View style={styles.streakIconBadge}>
                        <Ionicons name="flame" size={10} color={OckiTheme.color.outlineStrong} />
                      </View>
                    ) : null}
                  </View>
                </View>
              );
            })}
          </View>
        </OckiCard>
      </OckiStateScene>
    </>
  );
}

const styles = StyleSheet.create({
  calendarCard: {
    gap: 12,
  },
  weekRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  weekLabel: {
    width: `${100 / 7}%`,
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '900',
    color: OckiTheme.color.textSecondary,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cell: {
    width: `${100 / 7}%`,
    alignItems: 'center',
    marginBottom: 8,
  },
  dayDot: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: OckiTheme.color.surfaceMuted,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    position: 'relative',
  },
  dayDotOn: {
    backgroundColor: OckiTheme.color.surfaceYellow,
  },
  dayDotToday: {
    transform: [{ scale: 1.06 }],
  },
  dayText: {
    fontSize: 13,
    fontWeight: '900',
    color: OckiTheme.color.textSecondary,
  },
  dayTextOn: {
    color: OckiTheme.color.outlineStrong,
  },
  streakIconBadge: {
    position: 'absolute',
    right: -4,
    top: -4,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#FFCF85',
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
