import Ionicons from '@expo/vector-icons/Ionicons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { OckiAvatar } from '@/components/art/OckiMascot';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { TabScreenScaffold } from '@/components/ui/TabScreenScaffold';
import { OckiTheme } from '@/constants/OckiTheme';
import { playUiTap } from '@/lib/audio/uiFeedback';

import { listWeeklyReports, type WeeklyReportRow } from '@/lib/db/weeklyReportRepository';
import { displayRankLabel } from '@/lib/rank/rankPresentation';
import { useUserStore } from '@/lib/stores/userStore';

function ProfileMenuRow({
  icon,
  label,
  value,
  onPress,
  showDivider,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value?: string;
  onPress: () => void;
  showDivider?: boolean;
}) {
  return (
    <>
      <Pressable
        style={styles.menuRow}
        onPressIn={() => void playUiTap()}
        onPress={onPress}>

        <View style={styles.menuLeft}>
          <View style={styles.menuIcon}>
            <Ionicons name={icon} size={18} color={OckiTheme.color.outlineStrong} />
          </View>
          <Text style={styles.menuLabel}>{label}</Text>
        </View>
        <View style={styles.menuRight}>
          {value ? <Text style={styles.menuValue}>{value}</Text> : null}
          <Ionicons name="chevron-forward" size={18} color={OckiTheme.color.outlineStrong} />
        </View>
      </Pressable>
      {showDivider ? <View style={styles.menuDivider} /> : null}
    </>
  );
}

function compactK(n: number) {
  if (n < 1000) return String(n);
  return `${(n / 1000).toFixed(1)}k`;
}

function profileNumber(seed: number) {
  return 900 + (seed % 900);
}

function formatJoinedSince(iso: string, locale: string) {
  const date = new Date(iso);
  const value = Number.isFinite(date.getTime()) ? date : new Date();
  if (locale.startsWith('zh')) {
    return `${value.getFullYear()} 年 ${value.getMonth() + 1} 月加入`;
  }
  return `Joined ${value.toLocaleDateString(locale, { month: 'short', year: 'numeric' })}`;
}

export default function ProfileTab() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const db = useSQLiteContext();

  const streak = useUserStore((s) => s.streak);
  const gems = useUserStore((s) => s.gems);
  const profileCreatedAt = useUserStore((s) => s.profileCreatedAt);
  const localeOverride = useUserStore((s) => s.localeOverride);
  const lifetimeTaskCompletes = useUserStore((s) => s.lifetimeTaskCompletes);
  const rankNameKey = useUserStore((s) => s.evolutionRankNameKey);
  const rankStars = useUserStore((s) => s.evolutionStarCount);
  const followedUserIds = useUserStore((s) => s.followedUserIds);


  const [latestReport, setLatestReport] = useState<WeeklyReportRow | null>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      void listWeeklyReports(db, 1).then((rows) => {
        if (active) setLatestReport(rows[0] ?? null);
      });
      return () => {
        active = false;
      };
    }, [db])
  );

  const nickname = useMemo(() => `OCKI #${profileNumber(streak * 5 + lifetimeTaskCompletes * 9 + gems)}`, [gems, lifetimeTaskCompletes, streak]);
  const joinedSince = useMemo(
    () => formatJoinedSince(profileCreatedAt, i18n.resolvedLanguage || 'zh'),
    [i18n.resolvedLanguage, profileCreatedAt]
  );
  const rankLabel = displayRankLabel(rankNameKey, rankStars, i18n.resolvedLanguage || 'zh', (key) =>
    t(key as never)
  );


  const follows = followedUserIds.length;


  const fans = 600 + ((lifetimeTaskCompletes * 17 + streak * 9) % 1900);
  const languageValue = localeOverride === null ? t('profile.language_value_auto') : t(`settings.lang_${localeOverride.replace('-', '_')}` as never);

  return (
    <TabScreenScaffold>

      <View style={styles.profileTopWrap}>
        <View style={styles.avatarOuter}>
          <OckiAvatar size={124} variant="male" withShadow={false} />
        </View>
        <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.72} style={styles.name}>{nickname}</Text>

        <Text style={styles.joined}>{joinedSince}</Text>
      </View>

      <View style={styles.metricsRow}>
        <View style={styles.metricCard}>
          <Text style={styles.metricLabel}>{t('profile.streak_label')}</Text>
          <Text style={[styles.metricValue, styles.metricValueBlue]}>{streak} {t('profile.days')}</Text>
        </View>
        <View style={styles.metricCard}>
          <Text style={styles.metricLabel}>{t('profile.rank_label')}</Text>
          <Text numberOfLines={1} style={[styles.metricValue, styles.metricValuePink]}>{rankLabel}</Text>
        </View>
      </View>

      <View style={styles.followCard}>
        <View style={styles.followCol}>
          <Text style={styles.followLabel}>{t('profile.following')}</Text>
          <Text style={styles.followValueBlue}>{follows}</Text>
        </View>
        <View style={styles.followDivider} />
        <View style={styles.followCol}>
          <Text style={styles.followLabel}>{t('profile.followers')}</Text>
          <Text style={styles.followValuePink}>{compactK(fans)}</Text>
        </View>
      </View>

      <View style={styles.weeklyCard}>
        <View style={styles.weeklyLeft}>
          <View style={styles.weeklyIconWrap}>
            <Ionicons name="newspaper-outline" size={20} color={OckiTheme.color.outlineStrong} />
          </View>
          <View style={styles.weeklyTextWrap}>
            <Text style={styles.weeklyTitle}>{t('profile.weekly_title')}</Text>
            <Text style={styles.weeklyBody}>{latestReport ? t('profile.weekly_body_ready', { count: latestReport.tasks_completed }) : t('profile.weekly_hint')}</Text>
          </View>
        </View>
        <PrimaryButton title={t('profile.weekly_generate')} onPress={() => router.push('/weekly-report')} style={styles.weeklyBtn} />
      </View>

      <View style={styles.settingsCard}>
        <ProfileMenuRow
          icon="globe-outline"
          label={t('profile.menu_language')}
          value={languageValue}
          onPress={() => router.push('/settings/language')}
          showDivider
        />
        <ProfileMenuRow
          icon="notifications-outline"
          label={t('profile.menu_reminders')}
          onPress={() => router.push('/settings/reminders')}
          showDivider
        />
        <ProfileMenuRow
          icon="shield-outline"
          label={t('profile.menu_parent')}
          onPress={() => router.push('/parent-gate')}
          showDivider
        />
        <ProfileMenuRow icon="settings-outline" label={t('profile.menu_about')} onPress={() => router.push('/about')} />
      </View>
    </TabScreenScaffold>
  );
}

const styles = StyleSheet.create({
  profileTopWrap: {
    alignItems: 'center',
    marginBottom: 14,
  },
  avatarOuter: {
    width: 148,
    height: 148,
    borderRadius: 74,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  starBadge: {
    position: 'absolute',
    right: 4,
    bottom: 10,
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#F9D70E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: {
    width: 300,
    fontSize: 28,
    lineHeight: 32,
    fontWeight: '700',
    color: OckiTheme.color.outlineStrong,
    textAlign: 'center',
  },


  joined: {
    marginTop: 2,
    fontSize: 20,
    fontWeight: '700',
    color: '#5E578D',
  },
  metricsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  metricCard: {
    flex: 1,
    minHeight: 94,
    borderRadius: 30,
    borderWidth: 4,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#1A2442',
    shadowOpacity: 0.2,
    shadowRadius: 0,
    shadowOffset: { width: 3, height: 4 },
    elevation: 6,
    transform: [{ rotate: '-0.4deg' }],
  },
  metricLabel: {
    fontSize: 13,
    fontWeight: '800',
    color: '#6E6A8F',
    textTransform: 'uppercase',
    textAlign: 'center',
  },
  metricValue: {
    marginTop: 6,
    fontSize: 24,
    fontWeight: '800',
    textAlign: 'center',
    width: '100%',
  },

  metricValueBlue: {
    color: '#3556FF',
  },
  metricValuePink: {
    color: '#D3135A',
    fontSize: 21,
  },
  followCard: {
    borderRadius: 34,
    borderWidth: 4,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFFFFF',
    paddingVertical: 14,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#1A2442',
    shadowOpacity: 0.2,
    shadowRadius: 0,
    shadowOffset: { width: 3, height: 4 },
    elevation: 6,
    transform: [{ rotate: '0.35deg' }],
  },
  followCol: {
    flex: 1,
    alignItems: 'center',
  },
  followDivider: {
    width: 2,
    height: 42,
    backgroundColor: '#D5D8E7',
  },
  followLabel: {
    fontSize: 16,
    fontWeight: '800',
    color: '#6E6A8F',
  },
  followValueBlue: {
    marginTop: 4,
    fontSize: 30,
    lineHeight: 34,
    fontWeight: '800',
    color: '#3556FF',
  },
  followValuePink: {
    marginTop: 4,
    fontSize: 30,
    lineHeight: 34,
    fontWeight: '800',
    color: '#D3135A',
  },

  weeklyCard: {
    borderRadius: 24,
    borderWidth: 4,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginBottom: 14,
    shadowColor: '#1A2442',
    shadowOpacity: 0.2,
    shadowRadius: 0,
    shadowOffset: { width: 3, height: 5 },
    elevation: 6,
    transform: [{ rotate: '-0.35deg' }],
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  weeklyLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  weeklyIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  weeklyTextWrap: {
    flex: 1,
  },
  weeklyTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: OckiTheme.color.outlineStrong,
  },

  weeklyBody: {
    marginTop: 2,
    fontSize: 14,
    fontWeight: '700',
    color: '#5E578D',
  },
  weeklyBtn: {
    minWidth: 92,
  },
  settingsCard: {
    borderRadius: 26,
    borderWidth: 4,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFFFFF',
    padding: 10,
    gap: 10,
    marginBottom: 12,
    shadowColor: '#1A2442',
    shadowOpacity: 0.2,
    shadowRadius: 0,
    shadowOffset: { width: 3, height: 5 },
    elevation: 6,
    transform: [{ rotate: '0.3deg' }],
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 18,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  menuIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#F6F7FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: OckiTheme.color.outlineStrong,
  },

  menuRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginLeft: 8,
  },
  menuValue: {
    fontSize: 14,
    fontWeight: '800',
    color: '#5E578D',
  },
  menuDivider: {
    borderBottomWidth: 2,
    borderBottomColor: '#C9CFDF',
    borderStyle: 'dashed',
    marginVertical: -2,
  },
});
