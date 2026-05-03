import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Image, ImageBackground, Pressable, StyleSheet, Text, View } from 'react-native';

import { SecondBatchIcon, type AchievementIconId, type RankIconId } from '@/components/ui/SecondBatchIcon';
import { TabScreenScaffold } from '@/components/ui/TabScreenScaffold';
import { ACHIEVEMENT_DEFS, achievementProgress, type AchievementDef } from '@/lib/achievements/catalog';
import { playUiTap } from '@/lib/audio/uiFeedback';
import { getRankConfig } from '@/lib/config/appConfig';
import { rankXpStepValue, resolveRankXpSnapshot } from '@/lib/domain/rankXp';
import { useUserStore } from '@/lib/stores/userStore';

const GROWTH_IMAGES = {
  rankPanel: require('../../../assets/images/growth/growth-rank-panel-bg.png'),
  ribbonRank: require('../../../assets/images/growth/growth-ribbon-rank.png'),
  arrowLeft: require('../../../assets/images/growth/growth-arrow-left.png'),
  arrowRight: require('../../../assets/images/growth/growth-arrow-right.png'),
  sparkle: require('../../../assets/images/growth/growth-decor-sparkle.png'),
  starFilled: require('../../../assets/images/growth/growth-star-filled.png'),
  starEmpty: require('../../../assets/images/growth/growth-star-empty.png'),
  progressTrack: require('../../../assets/images/growth/growth-progress-track-large.png'),
  progressFill: require('../../../assets/images/growth/growth-progress-fill-large.png'),
  pagerActive: require('../../../assets/images/growth/growth-pager-dot-active.png'),
  pagerIdle: require('../../../assets/images/growth/growth-pager-dot-idle.png'),
  streakPanel: require('../../../assets/images/growth/growth-section-paper-bg-shared.png'),
  ribbonStreak: require('../../../assets/images/growth/growth-ribbon-streak.png'),
  flameLarge: require('../../../assets/images/growth/growth-flame-large-active.png'),
  flameSmallActive: require('../../../assets/images/growth/growth-flame-small-active.png'),
  flameSmallIdle: require('../../../assets/images/growth/growth-flame-small-idle.png'),
  dayFocus: require('../../../assets/images/growth/growth-calendar-day-focus.png'),
  shieldActive: require('../../../assets/images/growth/growth-shield-active.png'),
  shieldIdle: require('../../../assets/images/growth/growth-shield-idle.png'),
  shieldButton: require('../../../assets/images/growth/growth-shield-fill-button-active.png'),
  gem: require('../../../assets/images/growth/growth-gem.png'),
  achievementPanel: require('../../../assets/images/growth/growth-achievement-card-bg.png'),
  ribbonAchievement: require('../../../assets/images/growth/growth-ribbon-achievement.png'),
  ctaSmall: require('../../../assets/images/growth/growth-button-small-cta.png'),
  achievementCard: require('../../../assets/images/growth/growth-calendar-panel-bg.png'),
  progressTrackMini: require('../../../assets/images/growth/growth-progress-track-mini.png'),
  progressFillMini: require('../../../assets/images/growth/growth-progress-fill-mini.png'),
} as const;

const RANK_LABELS: Record<string, string> = {
  rank_apprentice: '见习调查员',
  rank_assistant: '助理调查员',
  rank_investigator: '调查员',
  rank_researcher: '研究员',
  rank_analyst: '分析师',
  rank_inventor: '发明家',
  rank_architect: '架构师',
  rank_navigator: '领航员',
  rank_pioneer: '开拓者',
};

const ACHIEVEMENT_TITLES: Partial<Record<string, string>> = {
  ach_tasks_1: '初次委托',
  ach_tasks_20: '任务达人',
  ach_region_town_10: '初探寻宠',
  ach_region_beach_10: '海岸足迹',
  ach_rank_1: '升星学徒',
  ach_rank_8: '段位大师',
  ach_login_7: '七日连击',
  ach_login_30: '月度节奏',
  ach_streak_7: '节奏新星',
  ach_streak_21: '节奏王者',
  ach_six_total_90: '知识新芽',
  ach_six_total_180: '能力大师',
};

const WEEK_LABELS = ['日', '一', '二', '三', '四', '五', '六'];

function rankIconId(rankNameKey: string): RankIconId {
  return (rankNameKey.startsWith('rank_') ? rankNameKey : `rank_${rankNameKey}`) as RankIconId;
}

function recentTwoWeeks(streak: number) {
  return Array.from({ length: 14 }).map((_, index) => ({
    id: index,
    dayNumber: index + 1,
    lit: index < Math.min(14, Math.max(0, streak)),
    focused: index === Math.min(13, Math.max(0, streak - 1)),
  }));
}

type AchievementCard = {
  def: AchievementDef;
  progress: ReturnType<typeof achievementProgress>;
};

function pickAchievementCards(items: AchievementCard[]): AchievementCard[] {
  const preferredIds = ['ach_region_town_10', 'ach_tasks_20', 'ach_six_total_90', 'ach_login_7'];
  const byId = new Map(items.map((item) => [item.def.id, item]));
  const preferred = preferredIds.map((id) => byId.get(id)).filter((item): item is AchievementCard => Boolean(item));
  return [...preferred, ...items.filter((item) => !preferredIds.includes(item.def.id))].slice(0, 4);
}

export default function GrowthTab() {
  const router = useRouter();
  const rankConfig = getRankConfig();
  const rankXpTotal = useUserStore((s) => s.rankXpTotal);
  const streak = useUserStore((s) => s.streak);
  const lifetimeTaskCompletes = useUserStore((s) => s.lifetimeTaskCompletes);
  const loginDays = useUserStore((s) => s.loginDays);
  const regionTaskCounts = useUserStore((s) => s.regionTaskCounts);
  const snapshot = useMemo(() => resolveRankXpSnapshot(rankXpTotal, rankConfig), [rankConfig, rankXpTotal]);
  const currentRankIndex = Math.max(0, rankConfig.RANK_NAMES.indexOf(snapshot.rankNameKey));
  const [selectedRankIndex, setSelectedRankIndex] = useState(currentRankIndex);

  useEffect(() => {
    setSelectedRankIndex(currentRankIndex);
  }, [currentRankIndex]);

  const selectedRankKey = rankConfig.RANK_NAMES[selectedRankIndex] ?? snapshot.rankNameKey;
  const selectedIsCurrent = selectedRankKey === snapshot.rankNameKey;
  const calendar = useMemo(() => recentTwoWeeks(streak), [streak]);
  const achievementMetrics = useMemo(
    () => ({
      totalTasks: lifetimeTaskCompletes,
      regionTaskCounts,
      rankStep: rankXpStepValue(snapshot),
      loginDays,
      streakDays: streak,
      sixAbilitiesTotal: 0,
    }),
    [lifetimeTaskCompletes, loginDays, regionTaskCounts, snapshot, streak]
  );
  const achievementCards = useMemo(() => {
    const items = ACHIEVEMENT_DEFS.map((def) => ({ def, progress: achievementProgress(def, achievementMetrics) })).filter(
      (item) => !item.progress.unlocked
    );
    return pickAchievementCards(items);
  }, [achievementMetrics]);

  const moveRank = (delta: number) => {
    void playUiTap();
    setSelectedRankIndex((value) => {
      const next = value + delta;
      if (next < 0) return rankConfig.RANK_NAMES.length - 1;
      if (next >= rankConfig.RANK_NAMES.length) return 0;
      return next;
    });
  };

  return (
    <TabScreenScaffold>
      <View style={styles.screenContent}>
        <ImageBackground source={GROWTH_IMAGES.rankPanel} resizeMode="stretch" style={[styles.panel, styles.rankPanel]}>
          <Image source={GROWTH_IMAGES.ribbonRank} style={styles.rankRibbon} resizeMode="contain" />
          <Pressable style={styles.arrowLeft} onPress={() => moveRank(-1)} onPressIn={() => void playUiTap()}>
            <Image source={GROWTH_IMAGES.arrowLeft} style={styles.fullImage} resizeMode="contain" />
          </Pressable>
          <Pressable style={styles.arrowRight} onPress={() => moveRank(1)} onPressIn={() => void playUiTap()}>
            <Image source={GROWTH_IMAGES.arrowRight} style={styles.fullImage} resizeMode="contain" />
          </Pressable>
          <Image source={GROWTH_IMAGES.sparkle} style={styles.rankSparkleLeft} resizeMode="contain" />
          <Image source={GROWTH_IMAGES.sparkle} style={styles.rankSparkleRight} resizeMode="contain" />
          <SecondBatchIcon id={rankIconId(selectedRankKey)} size={132} style={styles.rankMainIcon} />
          <Text style={styles.rankName} numberOfLines={1} allowFontScaling={false}>
            {RANK_LABELS[selectedRankKey] ?? selectedRankKey}
          </Text>
          <Text style={styles.rankDesc} numberOfLines={2} allowFontScaling={false}>
            {selectedIsCurrent ? '每一步成长，都是未来的力量！' : '左右切换，预览未来段位。'}
          </Text>
          <Text style={styles.rankExp} allowFontScaling={false}>
            {selectedIsCurrent ? `${snapshot.xpIntoStar} / ${snapshot.xpForStar} EXP` : `第 ${selectedRankIndex + 1} 段`}
          </Text>
          <Image source={GROWTH_IMAGES.progressTrack} style={styles.rankProgressTrack} resizeMode="stretch" />
          <Image
            source={GROWTH_IMAGES.progressFill}
            style={[styles.rankProgressFill, { width: Math.max(8, Math.round(136 * (selectedIsCurrent ? snapshot.progressPercent / 100 : 0))) }]}
            resizeMode="stretch"
          />
          <View style={styles.starRow}>
            {Array.from({ length: snapshot.maxStars }).map((_, index) => (
              <Image
                key={index}
                source={selectedIsCurrent && index < snapshot.starCount ? GROWTH_IMAGES.starFilled : GROWTH_IMAGES.starEmpty}
                style={styles.rankStar}
                resizeMode="contain"
              />
            ))}
          </View>
          <View style={styles.pagerRow}>
            {[0, 1, 2].map((index) => (
              <Image key={index} source={index === 0 ? GROWTH_IMAGES.pagerActive : GROWTH_IMAGES.pagerIdle} style={styles.pagerDot} />
            ))}
          </View>
        </ImageBackground>

        <ImageBackground source={GROWTH_IMAGES.streakPanel} resizeMode="stretch" style={[styles.panel, styles.streakPanel]}>
          <Image source={GROWTH_IMAGES.ribbonStreak} style={styles.sectionRibbon} resizeMode="contain" />
          <Image source={GROWTH_IMAGES.flameLarge} style={styles.flameLarge} resizeMode="contain" />
          <Text style={styles.streakTitle} allowFontScaling={false}>
            已连胜 {streak} 天
          </Text>
          <View style={styles.calendarPanel}>
            <View style={styles.weekRow}>
              {WEEK_LABELS.map((label) => (
                <Text key={label} style={styles.weekLabel} allowFontScaling={false}>
                  {label}
                </Text>
              ))}
            </View>
            <View style={styles.calendarGrid}>
              {calendar.map((day) => (
                <View key={day.id} style={styles.dayCell}>
                  {day.focused ? <Image source={GROWTH_IMAGES.dayFocus} style={styles.dayFocus} resizeMode="stretch" /> : null}
                  <Text style={styles.dayNumber} allowFontScaling={false}>
                    {day.dayNumber}
                  </Text>
                  <Image
                    source={day.lit ? GROWTH_IMAGES.flameSmallActive : GROWTH_IMAGES.flameSmallIdle}
                    style={styles.flameSmall}
                    resizeMode="contain"
                  />
                </View>
              ))}
            </View>
          </View>
          <View style={styles.shieldPanel}>
            <Image source={GROWTH_IMAGES.shieldActive} style={styles.shieldMain} resizeMode="contain" />
            <Text style={styles.shieldTitle} allowFontScaling={false}>
              防护罩
            </Text>
            <Text style={styles.shieldCount} allowFontScaling={false}>
              已使用 1/2
            </Text>
            <Image source={GROWTH_IMAGES.shieldIdle} style={styles.shieldSlotA} resizeMode="contain" />
            <Image source={GROWTH_IMAGES.shieldActive} style={styles.shieldSlotB} resizeMode="contain" />
            <Pressable
              style={styles.shieldButton}
              onPressIn={() => void playUiTap()}
              onPress={() => router.push('/streak-broken')}>
              <Image source={GROWTH_IMAGES.shieldButton} style={styles.fullImage} resizeMode="stretch" />
              <Text style={styles.shieldButtonText} allowFontScaling={false}>
                充满防护罩
              </Text>
              <Image source={GROWTH_IMAGES.gem} style={styles.gemIcon} resizeMode="contain" />
              <Text style={styles.gemPrice} allowFontScaling={false}>
                200
              </Text>
            </Pressable>
          </View>
        </ImageBackground>

        <ImageBackground source={GROWTH_IMAGES.achievementPanel} resizeMode="stretch" style={[styles.panel, styles.achievementPanel]}>
          <Image source={GROWTH_IMAGES.ribbonAchievement} style={styles.sectionRibbon} resizeMode="contain" />
          <Pressable style={styles.achievementCta} onPressIn={() => void playUiTap()} onPress={() => router.push('/achievements')}>
            <Image source={GROWTH_IMAGES.ctaSmall} style={styles.fullImage} resizeMode="stretch" />
            <Text style={styles.achievementCtaText} allowFontScaling={false}>
              查看全部
            </Text>
          </Pressable>
          <View style={styles.achievementCards}>
            {achievementCards.map(({ def, progress }) => (
              <Pressable
                key={def.id}
                style={styles.achievementCard}
                onPressIn={() => void playUiTap()}
                onPress={() => router.push('/achievements')}>
                <Image source={GROWTH_IMAGES.achievementCard} style={styles.achievementCardBg} resizeMode="stretch" />
                <SecondBatchIcon id={def.iconId as AchievementIconId} size={44} style={styles.achievementIcon} />
                <Text style={styles.achievementTitle} numberOfLines={1} allowFontScaling={false}>
                  {ACHIEVEMENT_TITLES[def.id] ?? '成长成就'}
                </Text>
                <Image source={GROWTH_IMAGES.progressTrackMini} style={styles.miniTrack} resizeMode="stretch" />
                <Image
                  source={GROWTH_IMAGES.progressFillMini}
                  style={[styles.miniFill, { width: Math.max(5, Math.round(51 * progress.ratio)) }]}
                  resizeMode="stretch"
                />
                <Text style={styles.achievementProgress} allowFontScaling={false}>
                  {progress.current}/{progress.target}
                </Text>
              </Pressable>
            ))}
          </View>
        </ImageBackground>
      </View>
    </TabScreenScaffold>
  );
}

const styles = StyleSheet.create({
  screenContent: {
    alignItems: 'center',
    gap: 10,
    paddingTop: 10,
    paddingBottom: 24,
  },
  panel: {
    width: 365,
    position: 'relative',
    overflow: 'visible',
  },
  rankPanel: {
    height: 225,
  },
  rankRibbon: {
    position: 'absolute',
    left: 9,
    top: -10,
    width: 150,
    height: 40,
  },
  sectionRibbon: {
    position: 'absolute',
    left: 9,
    top: 4,
    width: 150,
    height: 40,
  },
  arrowLeft: {
    position: 'absolute',
    left: 16,
    top: 90,
    width: 16,
    height: 26,
  },
  arrowRight: {
    position: 'absolute',
    right: 17,
    top: 90,
    width: 16,
    height: 26,
  },
  fullImage: {
    width: '100%',
    height: '100%',
  },
  rankSparkleLeft: {
    position: 'absolute',
    left: 47,
    top: 43,
    width: 20,
    height: 22,
  },
  rankSparkleRight: {
    position: 'absolute',
    left: 153,
    top: 47,
    width: 18,
    height: 20,
  },
  rankMainIcon: {
    position: 'absolute',
    left: 60,
    top: 22,
    width: 132,
    height: 152,
  },
  rankName: {
    position: 'absolute',
    left: 194,
    top: 44,
    width: 128,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '900',
    color: '#4D321C',
    includeFontPadding: false,
  },
  rankDesc: {
    position: 'absolute',
    left: 175,
    top: 90,
    width: 160,
    fontSize: 15,
    lineHeight: 19,
    fontWeight: '900',
    color: '#7A5530',
    textAlign: 'center',
    includeFontPadding: false,
  },
  rankExp: {
    position: 'absolute',
    left: 178,
    top: 126,
    width: 124,
    fontSize: 15,
    lineHeight: 19,
    fontWeight: '900',
    color: '#5C432E',
    textAlign: 'center',
    includeFontPadding: false,
  },
  rankProgressTrack: {
    position: 'absolute',
    left: 173,
    top: 147,
    width: 138,
    height: 19,
  },
  rankProgressFill: {
    position: 'absolute',
    left: 175,
    top: 149,
    height: 15,
  },
  starRow: {
    position: 'absolute',
    left: 180,
    top: 176,
    flexDirection: 'row',
    gap: 10,
  },
  rankStar: {
    width: 21,
    height: 21,
  },
  pagerRow: {
    position: 'absolute',
    left: 163,
    top: 211,
    flexDirection: 'row',
    gap: 6,
  },
  pagerDot: {
    width: 9,
    height: 9,
  },
  streakPanel: {
    height: 245,
  },
  flameLarge: {
    position: 'absolute',
    left: 50,
    top: 57,
    width: 76,
    height: 93,
  },
  streakTitle: {
    position: 'absolute',
    left: 27,
    top: 159,
    width: 130,
    fontSize: 23,
    lineHeight: 29,
    fontWeight: '900',
    color: '#5B351F',
    textAlign: 'center',
    includeFontPadding: false,
  },
  calendarPanel: {
    position: 'absolute',
    left: 136,
    top: 32,
    width: 210,
    height: 136,
    paddingHorizontal: 9,
    paddingTop: 9,
  },
  weekRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
  },
  weekLabel: {
    width: 24,
    fontSize: 10,
    lineHeight: 14,
    fontWeight: '900',
    color: '#6D4C2E',
    textAlign: 'center',
    includeFontPadding: false,
  },
  calendarGrid: {
    marginTop: 4,
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: 27,
    height: 48,
    alignItems: 'center',
    position: 'relative',
  },
  dayFocus: {
    position: 'absolute',
    top: -1,
    width: 29,
    height: 45,
  },
  dayNumber: {
    marginTop: 1,
    fontSize: 9,
    lineHeight: 12,
    fontWeight: '900',
    color: '#5C432E',
    includeFontPadding: false,
  },
  flameSmall: {
    marginTop: 3,
    width: 15,
    height: 18,
  },
  shieldPanel: {
    position: 'absolute',
    left: 16,
    top: 165,
    width: 331,
    height: 68,
  },
  shieldMain: {
    position: 'absolute',
    left: 10,
    top: 0,
    width: 43,
    height: 52,
  },
  shieldTitle: {
    position: 'absolute',
    left: 60,
    top: 9,
    width: 70,
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '900',
    color: '#4D321C',
    includeFontPadding: false,
  },
  shieldCount: {
    position: 'absolute',
    left: 60,
    top: 33,
    width: 80,
    fontSize: 11,
    lineHeight: 15,
    fontWeight: '900',
    color: '#875F35',
    includeFontPadding: false,
  },
  shieldSlotA: {
    position: 'absolute',
    left: 132,
    top: 0,
    width: 43,
    height: 52,
  },
  shieldSlotB: {
    position: 'absolute',
    left: 179,
    top: 0,
    width: 43,
    height: 52,
  },
  shieldButton: {
    position: 'absolute',
    left: 238,
    top: 11,
    width: 80,
    height: 42,
  },
  shieldButtonText: {
    position: 'absolute',
    left: 3,
    top: 1,
    width: 74,
    fontSize: 10,
    lineHeight: 13,
    fontWeight: '900',
    color: '#FFFFFF',
    textAlign: 'center',
    includeFontPadding: false,
  },
  gemIcon: {
    position: 'absolute',
    left: 12,
    top: 22,
    width: 13,
    height: 13,
  },
  gemPrice: {
    position: 'absolute',
    left: 30,
    top: 21,
    width: 35,
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '900',
    color: '#FFF06B',
    includeFontPadding: false,
  },
  achievementPanel: {
    height: 172,
    marginBottom: 10,
  },
  achievementCta: {
    position: 'absolute',
    right: 16,
    top: 8,
    width: 70,
    height: 31,
  },
  achievementCtaText: {
    position: 'absolute',
    left: 4,
    top: 7,
    width: 62,
    fontSize: 11,
    lineHeight: 15,
    fontWeight: '900',
    color: '#FFFFFF',
    textAlign: 'center',
    includeFontPadding: false,
  },
  achievementCards: {
    position: 'absolute',
    left: 17,
    top: 46,
    flexDirection: 'row',
    gap: 10,
  },
  achievementCard: {
    width: 75,
    height: 116,
    position: 'relative',
    alignItems: 'center',
  },
  achievementCardBg: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: 75,
    height: 116,
  },
  achievementIcon: {
    position: 'absolute',
    top: 12,
    width: 44,
    height: 44,
  },
  achievementTitle: {
    position: 'absolute',
    top: 65,
    width: 67,
    fontSize: 10,
    lineHeight: 13,
    fontWeight: '900',
    color: '#5B351F',
    textAlign: 'center',
    includeFontPadding: false,
  },
  miniTrack: {
    position: 'absolute',
    left: 12,
    top: 91,
    width: 51,
    height: 5,
  },
  miniFill: {
    position: 'absolute',
    left: 12,
    top: 91,
    height: 5,
  },
  achievementProgress: {
    position: 'absolute',
    top: 99,
    width: 51,
    fontSize: 9,
    lineHeight: 12,
    fontWeight: '900',
    color: '#6E4B27',
    textAlign: 'center',
    includeFontPadding: false,
  },
});
