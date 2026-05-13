import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { OckiFigmaStage } from '@/components/ui/OckiFigmaStage';
import { SecondBatchIcon, type RankIconId } from '@/components/ui/SecondBatchIcon';
import { OckiTopStatusBar } from '@/components/ui/OckiTopStatusBar';
import { ACHIEVEMENT_DEFS, achievementProgress, type AchievementDef } from '@/lib/achievements/catalog';
import { playUiTap } from '@/lib/audio/uiFeedback';
import { getRankConfig } from '@/lib/config/appConfig';
import { rankXpStepValue, resolveRankXpSnapshot } from '@/lib/domain/rankXp';
import { useUserStore } from '@/lib/stores/userStore';
import { OckiFontFamily } from '@/lib/theme/typography';

const HOME_BG = require('../../../assets/images/home/home-background.png');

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
  achievementPanel: require('../../../assets/images/growth/growth-section-paper-bg-achievements.png'),
  ribbonStreak: require('../../../assets/images/growth/growth-ribbon-streak.png'),
  ribbonAchievement: require('../../../assets/images/growth/growth-ribbon-achievement.png'),
  flameStarLeft: require('../../../assets/images/growth/growth-flame-star-left.png'),
  flameStarRight: require('../../../assets/images/growth/growth-flame-star-right.png'),
  flameLarge: require('../../../assets/images/growth/growth-flame-large-active.png'),
  flameSmallActive: require('../../../assets/images/growth/growth-flame-small-active.png'),
  flameSmallIdle: require('../../../assets/images/growth/growth-flame-small-idle.png'),
  dayFocus: require('../../../assets/images/growth/growth-calendar-day-focus.png'),
  equipmentPanel: require('../../../assets/images/growth/growth-equipment-panel-bg.png'),
  shieldActive: require('../../../assets/images/growth/growth-shield-active.png'),
  shieldIdle: require('../../../assets/images/growth/growth-shield-idle.png'),
  shieldButton: require('../../../assets/images/growth/growth-shield-fill-button-active.png'),
  gem: require('../../../assets/images/growth/growth-gem.png'),
  calendarPanel: require('../../../assets/images/growth/growth-calendar-panel-bg.png'),
  ctaSmall: require('../../../assets/images/growth/growth-button-small-cta.png'),
  achievementCard: require('../../../assets/images/growth/growth-achievement-card-bg.png'),
} as const;

const FONT = OckiFontFamily.cartoon;
const UI_BOLD_FONT = OckiFontFamily.uiBold;
const FRAME_WIDTH = 393;
const PAGER_DOTS = [163, 178, 193] as const;
const CALENDAR_X = [169, 195, 221, 247, 273, 299, 325] as const;
const ACHIEVEMENT_LEFTS = [21, 103, 187, 270] as const;

const RANK_LABELS: Record<string, string> = {
  rank_apprentice: '初级 学徒',
  rank_assistant: '助理 学徒',
  rank_investigator: '正式 调查员',
  rank_researcher: '研究 学者',
  rank_analyst: '分析 专家',
  rank_inventor: '创造 发明家',
  rank_architect: '结构 建筑师',
  rank_navigator: '探索 领航员',
  rank_pioneer: '未来 开拓者',
};

const ACHIEVEMENT_TITLES: Partial<Record<string, string>> = {
  ach_tasks_1: '初次委托',
  ach_tasks_20: '委托达人',
  ach_region_town_10: '成就标题',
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

const ACHIEVEMENT_SUBTITLES: Partial<Record<string, string>> = {
  ach_region_town_10: '完成委托10次',
  ach_tasks_20: '完成委托20次',
  ach_six_total_90: '能力总分90',
  ach_login_7: '连续登录7天',
};

type AchievementCard = {
  def: AchievementDef;
  progress: ReturnType<typeof achievementProgress>;
};

type RankSnapshot = ReturnType<typeof resolveRankXpSnapshot>;

function rankIconId(rankNameKey: string): RankIconId {
  return (rankNameKey.startsWith('rank_') ? rankNameKey : `rank_${rankNameKey}`) as RankIconId;
}

function rankThresholdKey(rankNameKey: string) {
  return rankNameKey.replace(/^rank_/, '');
}

function maxStarsForRank(rankConfig: ReturnType<typeof getRankConfig>, rankNameKey: string) {
  const key = rankThresholdKey(rankNameKey) as keyof typeof rankConfig.RANK_THRESHOLDS;
  return Math.max(1, rankConfig.RANK_THRESHOLDS[key]?.stars?.length ?? 5);
}

function rankStarLefts(maxStars: number) {
  const safeCount = Math.max(1, Math.min(5, maxStars));
  const center = 221.5;
  const spacing = 31.2;
  const start = center - ((safeCount - 1) * spacing) / 2;
  return Array.from({ length: safeCount }, (_, index) => start + index * spacing);
}

function pickAchievementCards(items: AchievementCard[]): AchievementCard[] {
  const preferredIds = ['ach_region_town_10', 'ach_tasks_20', 'ach_six_total_90', 'ach_login_7'];
  const byId = new Map(items.map((item) => [item.def.id, item]));
  const preferred = preferredIds.map((id) => byId.get(id)).filter((item): item is AchievementCard => Boolean(item));
  return [...preferred, ...items.filter((item) => !preferredIds.includes(item.def.id))].slice(0, 4);
}

function displayStreakDays(streak: number) {
  return Math.max(0, streak);
}

function GrowthRankCard({
  selectedRankKey,
  selectedRankIndex,
  selectedIsCurrent,
  selectedMaxStars,
  snapshot,
  onMoveRank,
}: {
  selectedRankKey: string;
  selectedRankIndex: number;
  selectedIsCurrent: boolean;
  selectedMaxStars: number;
  snapshot: RankSnapshot;
  onMoveRank: (delta: number) => void;
}) {
  const progressWidth = selectedIsCurrent ? Math.max(8, Math.round(147 * (snapshot.progressPercent / 100))) : 0;
  const starCount = selectedIsCurrent ? Math.min(snapshot.starCount, selectedMaxStars) : 0;
  const starLefts = rankStarLefts(selectedMaxStars);

  return (
    <View style={styles.rankCard}>
      <Image source={GROWTH_IMAGES.rankPanel} style={styles.rankPanelBg} resizeMode="stretch" />
      <Image source={GROWTH_IMAGES.ribbonRank} style={styles.rankRibbon} resizeMode="stretch" />
      <Text style={styles.rankRibbonText} allowFontScaling={false}>
        段位成长
      </Text>

      <Pressable style={styles.rankArrowLeft} onPress={() => onMoveRank(-1)} onPressIn={() => void playUiTap()}>
        <Image source={GROWTH_IMAGES.arrowLeft} style={styles.fullImage} resizeMode="contain" />
      </Pressable>
      <Pressable style={styles.rankArrowRight} onPress={() => onMoveRank(1)} onPressIn={() => void playUiTap()}>
        <Image source={GROWTH_IMAGES.arrowRight} style={styles.fullImage} resizeMode="contain" />
      </Pressable>

      <SecondBatchIcon id={rankIconId(selectedRankKey)} size={132} style={styles.rankMainIcon} />
      <Image source={GROWTH_IMAGES.sparkle} style={styles.rankSparkleLeft} resizeMode="contain" />
      <Image source={GROWTH_IMAGES.sparkle} style={styles.rankSparkleRight} resizeMode="contain" />

      <Text style={styles.rankName} numberOfLines={1} allowFontScaling={false}>
        {RANK_LABELS[selectedRankKey] ?? selectedRankKey}
      </Text>
      <Text style={styles.rankDesc} numberOfLines={1} allowFontScaling={false}>
        {selectedIsCurrent ? '每一步成长，都是未来的力量！' : '左右切换，预览未来段位。'}
      </Text>
      <Text style={styles.rankExp} allowFontScaling={false}>
        {selectedIsCurrent ? `${snapshot.xpIntoStar} / ${snapshot.xpForStar} EXP` : `第 ${selectedRankIndex + 1} 段`}
      </Text>

      <Image source={GROWTH_IMAGES.progressTrack} style={styles.rankProgressTrack} resizeMode="stretch" />
      {progressWidth > 0 ? (
        <Image source={GROWTH_IMAGES.progressFill} style={[styles.rankProgressFill, { width: progressWidth }]} resizeMode="stretch" />
      ) : null}

      {starLefts.map((left, index) => (
        <Image
          key={left}
          source={index < starCount ? GROWTH_IMAGES.starFilled : GROWTH_IMAGES.starEmpty}
          style={[styles.rankStar, { left }]}
          resizeMode="contain"
        />
      ))}

      {PAGER_DOTS.map((left, index) => (
        <Image
          key={left}
          source={index === 0 ? GROWTH_IMAGES.pagerActive : GROWTH_IMAGES.pagerIdle}
          style={[styles.pagerDot, { left }]}
          resizeMode="contain"
        />
      ))}
    </View>
  );
}

function StreakCalendar({ streak }: { streak: number }) {
  const litCount = Math.min(14, Math.max(0, displayStreakDays(streak)));
  const focusIndex = Math.min(13, Math.max(0, litCount - 1));

  return (
    <View style={styles.calendarLayer}>
      <Image source={GROWTH_IMAGES.calendarPanel} style={styles.calendarPanelBg} resizeMode="stretch" />
      {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((label, index) => (
        <Text key={label} style={[styles.weekLabel, { left: CALENDAR_X[index] - 11 }]} allowFontScaling={false}>
          {label}
        </Text>
      ))}
      {Array.from({ length: 14 }).map((_, index) => {
        const row = index < 7 ? 0 : 1;
        const dayNumber = index + 1;
        const center = CALENDAR_X[index % 7];
        const active = index < litCount;
        return (
          <View key={dayNumber}>
            {index === focusIndex ? <Image source={GROWTH_IMAGES.dayFocus} style={styles.dayFocus} resizeMode="stretch" /> : null}
            <Text
              style={[
                styles.dayNumber,
                {
                  left: center - 11,
                  top: row === 0 ? 68 : 117,
                  color: active ? '#5B351F' : '#92765B',
                },
              ]}
              allowFontScaling={false}>
              {dayNumber}
            </Text>
            <Image
              source={active ? GROWTH_IMAGES.flameSmallActive : GROWTH_IMAGES.flameSmallIdle}
              style={[styles.calendarFlame, { left: center - 7, top: row === 0 ? 86 : 133 }]}
              resizeMode="contain"
            />
          </View>
        );
      })}
    </View>
  );
}

function ShieldPanel({ onFill }: { onFill: () => void }) {
  return (
    <>
      <Image source={GROWTH_IMAGES.equipmentPanel} style={styles.equipmentPanelBg} resizeMode="stretch" />
      <Image source={GROWTH_IMAGES.shieldActive} style={styles.shieldUsed} resizeMode="contain" />
      <Text style={styles.shieldTitle} allowFontScaling={false}>
        防护罩
      </Text>
      <Text style={styles.shieldCount} allowFontScaling={false}>
        使用次数 1 / 2
      </Text>
      <Image source={GROWTH_IMAGES.shieldIdle} style={styles.shieldSlotOne} resizeMode="contain" />
      <Image source={GROWTH_IMAGES.shieldActive} style={styles.shieldSlotTwo} resizeMode="contain" />
      <Pressable style={styles.shieldButton} onPressIn={() => void playUiTap()} onPress={onFill}>
        <Image source={GROWTH_IMAGES.shieldButton} style={styles.fullImage} resizeMode="stretch" />
        <Text style={styles.shieldButtonText} allowFontScaling={false}>
          立刻充满防护罩
        </Text>
        <Image source={GROWTH_IMAGES.gem} style={styles.gemIcon} resizeMode="contain" />
        <Text style={styles.gemPrice} allowFontScaling={false}>
          200
        </Text>
      </Pressable>
    </>
  );
}

function GrowthStreakCard({ streak, onFillShield }: { streak: number; onFillShield: () => void }) {
  const days = displayStreakDays(streak);

  return (
    <View style={styles.streakCard}>
      <Image source={GROWTH_IMAGES.streakPanel} style={styles.streakPanelBg} resizeMode="stretch" />
      <Image source={GROWTH_IMAGES.ribbonStreak} style={styles.streakRibbon} resizeMode="stretch" />
      <Text style={styles.streakRibbonText} allowFontScaling={false}>
        连胜火焰
      </Text>

      <Image source={GROWTH_IMAGES.flameStarLeft} style={styles.flameStarLeft} resizeMode="contain" />
      <Image source={GROWTH_IMAGES.flameStarRight} style={styles.flameStarRight} resizeMode="contain" />
      <Image source={GROWTH_IMAGES.flameLarge} style={styles.flameLarge} resizeMode="contain" />

      <Text style={styles.streakSentence} allowFontScaling={false}>
        已连胜
      </Text>
      <Text style={styles.streakDays} allowFontScaling={false}>
        {days}
      </Text>
      <Text style={styles.streakDayUnit} allowFontScaling={false}>
        天
      </Text>
      <Text style={styles.streakNote} allowFontScaling={false}>
        坚持不懈，火焰永不熄灭！
      </Text>

      <StreakCalendar streak={days} />
      <ShieldPanel onFill={onFillShield} />
    </View>
  );
}

function AchievementMiniCard({ item, index, onPress }: { item: AchievementCard; index: number; onPress: () => void }) {
  const left = ACHIEVEMENT_LEFTS[index] ?? ACHIEVEMENT_LEFTS[0];
  const cardWidth = index === 0 ? 74 : 75;
  const title = ACHIEVEMENT_TITLES[item.def.id] ?? '成就标题';
  const subtitle = ACHIEVEMENT_SUBTITLES[item.def.id] ?? `完成目标${item.progress.target}次`;
  const fillWidth = Math.max(5, Math.round((index === 0 ? 37.493 : 38) * item.progress.ratio));

  return (
    <Pressable style={[styles.achievementMiniCard, { left, width: cardWidth }]} onPressIn={() => void playUiTap()} onPress={onPress}>
      <Image source={GROWTH_IMAGES.achievementCard} style={[styles.achievementCardBg, { width: cardWidth }]} resizeMode="stretch" />
      <SecondBatchIcon id={item.def.iconId} size={60} style={styles.achievementIcon} />
      <Text style={styles.achievementTitle} numberOfLines={1} allowFontScaling={false}>
        {title}
      </Text>
      <Text style={styles.achievementSubtitle} numberOfLines={1} allowFontScaling={false}>
        {subtitle}
      </Text>
      <Image source={GROWTH_IMAGES.progressTrack} style={styles.achievementTrack} resizeMode="stretch" />
      <Image source={GROWTH_IMAGES.progressFill} style={[styles.achievementFill, { width: fillWidth }]} resizeMode="stretch" />
      <Text style={styles.achievementProgress} allowFontScaling={false}>
        {item.progress.current} / {item.progress.target}
      </Text>
    </Pressable>
  );
}

function GrowthAchievementCard({ cards, onViewAll }: { cards: AchievementCard[]; onViewAll: () => void }) {
  return (
    <View style={styles.achievementCardPanel}>
      <Image source={GROWTH_IMAGES.achievementPanel} style={styles.achievementPanelBg} resizeMode="stretch" />
      <Image source={GROWTH_IMAGES.ribbonAchievement} style={styles.achievementRibbon} resizeMode="stretch" />
      <Text style={styles.achievementRibbonText} allowFontScaling={false}>
        成就勋章
      </Text>
      <Pressable style={styles.achievementCta} onPressIn={() => void playUiTap()} onPress={onViewAll}>
        <Image source={GROWTH_IMAGES.ctaSmall} style={styles.fullImage} resizeMode="stretch" />
        <Text style={styles.achievementCtaText} allowFontScaling={false}>
          查看全部
        </Text>
      </Pressable>
      {cards.map((item, index) => (
        <AchievementMiniCard key={item.def.id} item={item} index={index} onPress={onViewAll} />
      ))}
    </View>
  );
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
  const selectedMaxStars = selectedIsCurrent ? snapshot.maxStars : maxStarsForRank(rankConfig, selectedRankKey);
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
    const items = ACHIEVEMENT_DEFS.map((def) => ({ def, progress: achievementProgress(def, achievementMetrics) }));
    return pickAchievementCards(items);
  }, [achievementMetrics]);

  const moveRank = (delta: number) => {
    setSelectedRankIndex((value) => {
      const next = value + delta;
      if (next < 0) return rankConfig.RANK_NAMES.length - 1;
      if (next >= rankConfig.RANK_NAMES.length) return 0;
      return next;
    });
  };

  const goAchievements = () => router.push('/achievements');

  return (
    <View style={styles.safe}>
      <Image source={HOME_BG} style={styles.bg} resizeMode="cover" />
      <OckiFigmaStage>
        <View style={styles.topSlot}>
          <OckiTopStatusBar />
        </View>
        <View style={styles.canvas}>
          <GrowthRankCard
          selectedRankKey={selectedRankKey}
          selectedRankIndex={selectedRankIndex}
          selectedIsCurrent={selectedIsCurrent}
          selectedMaxStars={selectedMaxStars}
          snapshot={snapshot}
          onMoveRank={moveRank}
        />
          <GrowthStreakCard streak={streak} onFillShield={() => router.push('/streak-broken')} />
          <GrowthAchievementCard cards={achievementCards} onViewAll={goAchievements} />
        </View>
      </OckiFigmaStage>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#79C9F3',
    overflow: 'hidden',
  },
  bg: {
    position: 'absolute',
    left: '-4%',
    top: '-2%',
    width: '108%',
    height: '104%',
  },
  topSlot: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    height: 120,
    zIndex: 10,
  },
  canvas: {
    width: FRAME_WIDTH,
    height: 852,
    position: 'relative',
  },
  fullImage: {
    width: '100%',
    height: '100%',
  },
  rankCard: {
    position: 'absolute',
    left: 13,
    top: 114,
    width: 365,
    height: 225,
  },
  rankPanelBg: {
    position: 'absolute',
    left: 1,
    top: 0,
    width: 363,
    height: 225,
  },
  rankRibbon: {
    position: 'absolute',
    left: 11,
    top: 10,
    width: 150,
    height: 40,
  },
  rankRibbonText: {
    position: 'absolute',
    left: 57,
    top: 17,
    width: 87,
    height: 28,
    color: '#FFFFFF',
    fontFamily: FONT,
    fontSize: 15,
    fontWeight: '900',
    lineHeight: 19,
    textAlign: 'center',
    includeFontPadding: false,
    transform: [{ rotate: '-0.98deg' }],
  },
  rankArrowLeft: {
    position: 'absolute',
    left: 18,
    top: 100,
    width: 16,
    height: 26,
    zIndex: 4,
  },
  rankArrowRight: {
    position: 'absolute',
    left: 330,
    top: 100,
    width: 16,
    height: 26,
    zIndex: 4,
  },
  rankMainIcon: {
    position: 'absolute',
    left: 27,
    top: 35,
    width: 132,
    height: 152,
  },
  rankSparkleLeft: {
    position: 'absolute',
    left: 40,
    top: 59,
    width: 20,
    height: 22,
  },
  rankSparkleRight: {
    position: 'absolute',
    left: 145,
    top: 50,
    width: 18,
    height: 20,
  },
  rankName: {
    position: 'absolute',
    left: 163,
    top: 36,
    width: 162,
    height: 34,
    color: '#0D663E',
    fontFamily: FONT,
    fontSize: 20,
    fontWeight: '900',
    lineHeight: 32,
    textAlign: 'center',
    includeFontPadding: false,
  },
  rankDesc: {
    position: 'absolute',
    left: 162,
    top: 70,
    width: 170,
    height: 18,
    color: '#5B351F',
    fontFamily: FONT,
    fontSize: 12,
    fontWeight: '900',
    lineHeight: 18,
    textAlign: 'center',
    includeFontPadding: false,
  },
  rankExp: {
    position: 'absolute',
    left: 162,
    top: 107,
    width: 124,
    height: 22,
    color: '#4D321C',
    fontFamily: UI_BOLD_FONT,
    fontSize: 15,
    fontWeight: '900',
    lineHeight: 19,
    includeFontPadding: false,
  },
  rankProgressTrack: {
    position: 'absolute',
    left: 159,
    top: 132,
    width: 147,
    height: 19,
  },
  rankProgressFill: {
    position: 'absolute',
    left: 159,
    top: 132,
    height: 19,
  },
  rankStar: {
    position: 'absolute',
    top: 156,
    width: 21.145,
    height: 21,
  },
  pagerDot: {
    position: 'absolute',
    top: 202,
    width: 9,
    height: 9,
  },
  streakCard: {
    position: 'absolute',
    left: 13,
    top: 335,
    width: 365,
    height: 245,
  },
  streakPanelBg: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: 365,
    height: 245,
  },
  streakRibbon: {
    position: 'absolute',
    left: 11,
    top: 4,
    width: 150,
    height: 40,
  },
  streakRibbonText: {
    position: 'absolute',
    left: 57,
    top: 10,
    width: 90,
    height: 22,
    color: '#FFFFFF',
    fontFamily: FONT,
    fontSize: 15,
    fontWeight: '900',
    lineHeight: 19,
    textAlign: 'center',
    includeFontPadding: false,
    transform: [{ rotate: '-0.86deg' }],
  },
  flameStarLeft: {
    position: 'absolute',
    left: 12,
    top: 49,
    width: 50,
    height: 40,
    transform: [{ rotate: '-50deg' }],
  },
  flameStarRight: {
    position: 'absolute',
    left: 101,
    top: 49,
    width: 50,
    height: 40,
    transform: [{ rotate: '50deg' }],
  },
  flameLarge: {
    position: 'absolute',
    left: 49,
    top: 41,
    width: 62,
    height: 75,
  },
  streakSentence: {
    position: 'absolute',
    left: 27,
    top: 115,
    width: 64,
    height: 34,
    color: '#5B351F',
    fontFamily: FONT,
    fontSize: 15,
    fontWeight: '900',
    lineHeight: 29,
    textAlign: 'center',
    includeFontPadding: false,
  },
  streakDays: {
    position: 'absolute',
    left: 84,
    top: 113,
    width: 35,
    height: 34,
    color: '#FD5D00',
    fontFamily: UI_BOLD_FONT,
    fontSize: 20,
    fontWeight: '900',
    lineHeight: 29,
    textAlign: 'center',
    includeFontPadding: false,
  },
  streakDayUnit: {
    position: 'absolute',
    left: 119,
    top: 115,
    width: 24,
    height: 34,
    color: '#5B351F',
    fontFamily: FONT,
    fontSize: 15,
    fontWeight: '900',
    lineHeight: 29,
    textAlign: 'center',
    includeFontPadding: false,
  },
  streakNote: {
    position: 'absolute',
    left: 17,
    top: 139,
    width: 122,
    height: 18,
    color: '#2E1303',
    fontFamily: FONT,
    fontSize: 10,
    fontWeight: '900',
    lineHeight: 14,
    textAlign: 'center',
    includeFontPadding: false,
  },
  calendarLayer: {
    ...StyleSheet.absoluteFillObject,
  },
  calendarPanelBg: {
    position: 'absolute',
    left: 140,
    top: 32,
    width: 210,
    height: 136,
  },
  weekLabel: {
    position: 'absolute',
    top: 49,
    width: 22,
    height: 14,
    color: '#5B351F',
    fontFamily: UI_BOLD_FONT,
    fontSize: 10,
    fontWeight: '900',
    lineHeight: 12,
    textAlign: 'center',
    includeFontPadding: false,
  },
  dayNumber: {
    position: 'absolute',
    width: 22,
    height: 14,
    fontFamily: UI_BOLD_FONT,
    fontSize: 10,
    fontWeight: '900',
    lineHeight: 12,
    textAlign: 'center',
    includeFontPadding: false,
    zIndex: 2,
  },
  calendarFlame: {
    position: 'absolute',
    width: 15,
    height: 18,
    zIndex: 2,
  },
  dayFocus: {
    position: 'absolute',
    left: 259,
    top: 112,
    width: 29,
    height: 45,
    zIndex: 1,
  },
  equipmentPanelBg: {
    position: 'absolute',
    left: 16,
    top: 166,
    width: 333,
    height: 68,
  },
  shieldUsed: {
    position: 'absolute',
    left: 27,
    top: 182,
    width: 35,
    height: 35,
  },
  shieldTitle: {
    position: 'absolute',
    left: 67,
    top: 180,
    width: 84,
    height: 16,
    color: '#5B351F',
    fontFamily: FONT,
    fontSize: 15,
    fontWeight: '900',
    lineHeight: 14,
    includeFontPadding: false,
  },
  shieldCount: {
    position: 'absolute',
    left: 67,
    top: 202,
    width: 78,
    height: 16,
    color: '#5B351F',
    fontFamily: FONT,
    fontSize: 12,
    fontWeight: '900',
    lineHeight: 14,
    includeFontPadding: false,
  },
  shieldSlotOne: {
    position: 'absolute',
    left: 158,
    top: 182,
    width: 35,
    height: 35,
  },
  shieldSlotTwo: {
    position: 'absolute',
    left: 198,
    top: 182,
    width: 35,
    height: 35,
  },
  shieldButton: {
    position: 'absolute',
    left: 251,
    top: 190,
    width: 85,
    height: 32,
  },
  shieldButtonText: {
    position: 'absolute',
    left: -2,
    top: -13,
    width: 96,
    height: 14,
    color: '#5B351F',
    fontFamily: FONT,
    fontSize: 10,
    fontWeight: '900',
    lineHeight: 12,
    textAlign: 'center',
    includeFontPadding: false,
  },
  gemIcon: {
    position: 'absolute',
    left: 14,
    top: 6,
    width: 20,
    height: 20,
  },
  gemPrice: {
    position: 'absolute',
    left: 39,
    top: 9,
    width: 28,
    height: 14,
    color: '#5B351F',
    fontFamily: UI_BOLD_FONT,
    fontSize: 12,
    fontWeight: '900',
    lineHeight: 12,
    textAlign: 'center',
    includeFontPadding: false,
  },
  achievementCardPanel: {
    position: 'absolute',
    left: 13,
    top: 576,
    width: 365,
    height: 172,
  },
  achievementPanelBg: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: 365,
    height: 187,
  },
  achievementRibbon: {
    position: 'absolute',
    left: 11,
    top: 10,
    width: 150,
    height: 40,
  },
  achievementRibbonText: {
    position: 'absolute',
    left: 59,
    top: 19,
    width: 81,
    height: 22,
    color: '#FFFFFF',
    fontFamily: FONT,
    fontSize: 15,
    fontWeight: '900',
    lineHeight: 19,
    textAlign: 'center',
    includeFontPadding: false,
    transform: [{ rotate: '-0.85deg' }],
  },
  achievementCta: {
    position: 'absolute',
    left: 281,
    top: 13,
    width: 70,
    height: 31,
  },
  achievementCtaText: {
    position: 'absolute',
    left: 6,
    top: 9,
    width: 58,
    height: 18,
    color: '#5B351F',
    fontFamily: FONT,
    fontSize: 12,
    fontWeight: '900',
    lineHeight: 13,
    textAlign: 'center',
    includeFontPadding: false,
  },
  achievementMiniCard: {
    position: 'absolute',
    top: 45,
    height: 116,
    alignItems: 'center',
  },
  achievementCardBg: {
    position: 'absolute',
    left: 0,
    top: 0,
    height: 116,
  },
  achievementIcon: {
    position: 'absolute',
    left: 8,
    top: 1,
    width: 60,
    height: 60,
  },
  achievementTitle: {
    position: 'absolute',
    left: 4,
    top: 60,
    width: 67,
    height: 14,
    color: '#5B351F',
    fontFamily: FONT,
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0.6,
    lineHeight: 12,
    textAlign: 'center',
    includeFontPadding: false,
  },
  achievementSubtitle: {
    position: 'absolute',
    left: 4,
    top: 73,
    width: 67,
    height: 14,
    color: '#2C1203',
    fontFamily: FONT,
    fontSize: 8,
    fontWeight: '900',
    lineHeight: 12,
    textAlign: 'center',
    includeFontPadding: false,
  },
  achievementTrack: {
    position: 'absolute',
    left: 11,
    top: 91,
    width: 54,
    height: 7,
  },
  achievementFill: {
    position: 'absolute',
    left: 11,
    top: 91,
    height: 7,
  },
  achievementProgress: {
    position: 'absolute',
    left: 12,
    top: 100,
    width: 51,
    height: 9,
    color: '#6E4B27',
    fontFamily: UI_BOLD_FONT,
    fontSize: 8,
    fontWeight: '900',
    lineHeight: 11,
    textAlign: 'center',
    includeFontPadding: false,
  },
});
