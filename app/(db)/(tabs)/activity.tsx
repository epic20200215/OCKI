import Ionicons from '@expo/vector-icons/Ionicons';
import { useMemo, useState } from 'react';
import {
  Alert,
  Image,
  ImageBackground,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type ImageSourcePropType,
  type TextStyle,
  type ViewStyle,
} from 'react-native';

import { OckiFigmaStage } from '@/components/ui/OckiFigmaStage';
import { OckiTopStatusBar } from '@/components/ui/OckiTopStatusBar';
import { playUiTap } from '@/lib/audio/uiFeedback';
import { useUserStore } from '@/lib/stores/userStore';
import { OckiFontStyles } from '@/lib/theme/typography';

type LeaderboardMode = 'week' | 'month';

type BoardUser = {
  id: string;
  name: string;
  score: number;
  avatar: ImageSourcePropType;
  tint: string;
  seedOrder: number;
};

type BoardConfig = {
  mode: LeaderboardMode;
  titlePrefix: string;
  titleHot: string;
  groupLabel: string;
  groupSizeLabel: string;
  subtitle: string;
  summaryPeriod: string;
  scoreUnit: string;
  topScoreUnit: string;
  countdownMinutes: number;
};

const BG = require('../../../assets/images/home/home-background.png');
const HEADER = require('../../../assets/images/activity/activity-header-banner-v2.png');
const TAB_ACTIVE = require('../../../assets/images/activity/activity-tab-active.png');
const TAB_IDLE = require('../../../assets/images/activity/activity-tab-idle.png');
const PANEL = require('../../../assets/images/activity/leaderboard-panel-v2.png');
const PODIUM_GOLD = require('../../../assets/images/activity/podium-card-gold-v2.png');
const PODIUM_BLUE = require('../../../assets/images/activity/podium-card-blue-v2.png');
const PODIUM_ORANGE = require('../../../assets/images/activity/podium-card-orange-v2.png');
const BADGE_1 = require('../../../assets/images/activity/rank-badge-1-v2.png');
const BADGE_2 = require('../../../assets/images/activity/rank-badge-2-v2.png');
const BADGE_3 = require('../../../assets/images/activity/rank-badge-3-v2.png');
const SUMMARY_PANEL = require('../../../assets/images/activity/summary-panel-v2.png');
const REWARD_RIBBON = require('../../../assets/images/activity/reward-ribbon-v2-gem.png');
const GEM_ICON = require('../../../assets/images/home/icon-gem.png');

const AVATAR_MALE = require('../../../assets/images/ocki-male.png');
const AVATAR_FEMALE = require('../../../assets/images/ocki-female.png');

const AVATAR_POOL = [AVATAR_MALE, AVATAR_FEMALE];
const TINT_POOL = ['#DFF2FF', '#FFE5F1', '#EAF5FF', '#FFF0E2', '#E9F7D7', '#F4EAFF', '#FFE3AA', '#E9FBFF'];

const WEEK_SELF_SCORE = 666;
const MONTH_SELF_STREAK = 16;
const TOP_THREE_REWARDS = [80, 50, 20] as const;
const MONTH_ROW_REWARDS = [80, 70, 60, 50, 40, 30, 20] as const;

const BOARD_CONFIGS: Record<LeaderboardMode, BoardConfig> = {
  week: {
    mode: 'week',
    titlePrefix: '本周段位',
    titleHot: '积分榜',
    groupLabel: '本周小组赛',
    groupSizeLabel: '本组 10 人',
    subtitle: '按本周获得的段位积分排名',
    summaryPeriod: '本周',
    scoreUnit: '积分',
    topScoreUnit: '积分',
    countdownMinutes: 2 * 24 * 60 + 12 * 60 + 45,
  },
  month: {
    mode: 'month',
    titlePrefix: '本月',
    titleHot: '连胜榜',
    groupLabel: '本月小组赛',
    groupSizeLabel: '本组 100 人',
    subtitle: '按本月连胜天数排名',
    summaryPeriod: '本月',
    scoreUnit: '连胜',
    topScoreUnit: '天连胜',
    countdownMinutes: 8 * 24 * 60 + 23 * 60 + 59,
  },
};

const WEEK_USERS = makeUsers([
  ['u_tiantian', '甜甜圈', 999],
  ['u_xiaofei', '小飞侠', 824],
  ['u_prince', '星星王子', 722],
  ['u_shumiao', '小树芽', 555],
  ['u_xingtang', '星星糖', 444],
  ['u_xiaoyu', '小雨', 333],
  ['u_lele', '乐乐', 222],
  ['u_doudou', '豆豆', 111],
  ['u_xiaoju', '小橘', 11],
]);

const MONTH_USERS = makeUsers([
  ['m_tiantian', '甜甜圈', 26],
  ['m_xiaofei', '小飞侠', 24],
  ['m_prince', '星星王子', 22],
  ['m_shumiao', '小树芽', 15],
  ['m_xingtang', '星星糖', 14],
  ['m_xiaoyu', '小雨', 13],
  ['m_lele', '乐乐', 12],
  ['m_doudou', '豆豆', 11],
  ['m_xiaoju', '小橘', 10],
  ['m_mili', '米粒', 9],
  ['m_qingqing', '晴晴', 8],
  ['m_paopao', '泡泡', 7],
  ['m_keke', '可可', 6],
  ['m_buding', '小布丁', 5],
  ['m_ali', '阿栗', 4],
  ['m_haixing', '小海星', 3],
  ['m_taotao', '桃桃', 2],
  ['m_lanlan', '蓝蓝', 1],
]);

const OUTLINE_OFFSETS = [
  [-1, -1],
  [0, -1],
  [1, -1],
  [-1, 0],
  [1, 0],
  [-1, 1],
  [0, 1],
  [1, 1],
] as const;

function makeUsers(entries: [string, string, number][]) {
  return entries.map(([id, name, score], index) => ({
    id,
    name,
    score,
    avatar: AVATAR_POOL[index % AVATAR_POOL.length],
    tint: TINT_POOL[index % TINT_POOL.length],
    seedOrder: index,
  }));
}

function minutesToCountdown(totalMinutes: number) {
  const days = Math.floor(totalMinutes / (24 * 60));
  const hours = Math.floor((totalMinutes % (24 * 60)) / 60);
  const minutes = totalMinutes % 60;
  return `剩余 ${days}天 ${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:59`;
}

function sortRows(rows: BoardUser[]) {
  return [...rows].sort((a, b) => b.score - a.score || a.seedOrder - b.seedOrder);
}

function rewardForRank(mode: LeaderboardMode, rank: number) {
  if (rank <= 3) return TOP_THREE_REWARDS[rank - 1];
  if (mode === 'month' && rank <= 10) return MONTH_ROW_REWARDS[rank - 4];
  return null;
}

function OutlinedText({
  children,
  strokeColor,
  strokeWidth = 1,
  style,
  textStyle,
}: {
  children: string;
  strokeColor: string;
  strokeWidth?: number;
  style: ViewStyle;
  textStyle: TextStyle;
}) {
  return (
    <View pointerEvents="none" style={style}>
      {OUTLINE_OFFSETS.map(([x, y]) => (
        <Text
          key={`${x}-${y}`}
          importantForAccessibility="no-hide-descendants"
          style={[styles.outlineText, textStyle, { color: strokeColor, left: x * strokeWidth, top: y * strokeWidth }]}
          numberOfLines={1}
          allowFontScaling={false}>
          {children}
        </Text>
      ))}
      <Text style={[styles.outlineText, textStyle]} numberOfLines={1} allowFontScaling={false}>
        {children}
      </Text>
    </View>
  );
}

function Avatar({ row, size }: { row: BoardUser; size: number }) {
  return (
    <View style={[styles.avatarFrame, { width: size, height: size, borderRadius: size / 2, backgroundColor: row.tint }]}>
      <Image source={row.avatar} style={styles.avatarImage} resizeMode="cover" />
    </View>
  );
}

function ActivityPill({
  icon,
  label,
  tone,
  style,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  tone: 'blue' | 'green';
  style: ViewStyle;
}) {
  const isBlue = tone === 'blue';

  return (
    <View style={[styles.infoPill, isBlue ? styles.infoPillBlue : styles.infoPillGreen, style]}>
      <Ionicons name={icon} size={12} color={isBlue ? '#1672C9' : '#3D8B22'} />
      <Text style={[styles.infoPillText, isBlue ? styles.infoPillTextBlue : styles.infoPillTextGreen]} numberOfLines={1} allowFontScaling={false}>
        {label}
      </Text>
    </View>
  );
}

function RewardRibbon({ reward, style }: { reward: number; style: ViewStyle }) {
  return (
    <ImageBackground source={REWARD_RIBBON} resizeMode="stretch" style={[styles.rewardRibbon, style]}>
      <Image source={GEM_ICON} style={styles.rewardGem} resizeMode="contain" />
      <OutlinedText
        strokeColor="#7A270E"
        style={styles.rewardTextBox}
        textStyle={styles.rewardText}
        strokeWidth={1}
      >{`x${reward}`}</OutlinedText>
    </ImageBackground>
  );
}

function PodiumCard({
  row,
  rank,
  config,
  source,
  badge,
  style,
}: {
  row: BoardUser;
  rank: 1 | 2 | 3;
  config: BoardConfig;
  source: ImageSourcePropType;
  badge: ImageSourcePropType;
  style: ViewStyle;
}) {
  const reward = rewardForRank(config.mode, rank) ?? 0;
  const tall = rank === 1;

  return (
    <View style={[styles.podiumSlot, style]}>
      <ImageBackground source={source} resizeMode="stretch" style={styles.podiumBg}>
        <Image source={badge} style={[styles.rankBadge, tall && styles.rankBadgeTall]} resizeMode="contain" />
        <Avatar row={row} size={tall ? 56 : 50} />
        <Text style={styles.podiumName} numberOfLines={1} allowFontScaling={false}>
          {row.name}
        </Text>
        <Text style={styles.podiumScore} numberOfLines={1} allowFontScaling={false}>
          <Text style={styles.podiumScoreNumber}>{row.score}</Text>
          {config.mode === 'month' ? config.topScoreUnit : ` ${config.topScoreUnit}`}
        </Text>
      </ImageBackground>
      <RewardRibbon reward={reward} style={styles.podiumReward} />
    </View>
  );
}

function BoardRow({
  row,
  rank,
  self,
  config,
}: {
  row: BoardUser;
  rank: number;
  self: boolean;
  config: BoardConfig;
}) {
  const monthMode = config.mode === 'month';
  const reward = rewardForRank(config.mode, rank);

  return (
    <View style={styles.rowWrap}>
      <Text style={[styles.rowRank, self && styles.selfText]} allowFontScaling={false}>
        {rank}
      </Text>
      <Avatar row={row} size={20} />
      <Text style={[styles.rowName, self && styles.selfText]} numberOfLines={1} allowFontScaling={false}>
        {row.name}
      </Text>
      {monthMode && reward ? (
        <View style={styles.rowReward}>
          <Text style={styles.rowRewardGem} allowFontScaling={false}>
            ◆
          </Text>
          <Text style={styles.rowRewardText} allowFontScaling={false}>
            x{reward}
          </Text>
        </View>
      ) : null}
      <Text style={styles.rowScore} numberOfLines={1} allowFontScaling={false}>
        {row.score}
        {monthMode ? ' 天连胜' : '积分'}
      </Text>
    </View>
  );
}

function ActivityTabButton({
  active,
  label,
  onPress,
  left,
}: {
  active: boolean;
  label: string;
  onPress: () => void;
  left: number;
}) {
  return (
    <Pressable style={[styles.activityTabPressable, { left }]} onPress={onPress}>
      <Image source={active ? TAB_ACTIVE : TAB_IDLE} resizeMode="stretch" style={styles.activityTabImage} />
      {active ? (
        <OutlinedText
          strokeColor="#4E2803"
          style={styles.activityTabTextBox}
          textStyle={styles.activityTabTextActive}
          strokeWidth={1}>
          {label}
        </OutlinedText>
      ) : (
        <Text style={styles.activityTabTextIdle} numberOfLines={1} allowFontScaling={false}>
          {label}
        </Text>
      )}
    </Pressable>
  );
}

export default function ActivityTab() {
  const [mode, setMode] = useState<LeaderboardMode>('week');
  const addGems = useUserStore((s) => s.addGems);
  const weeklyLeaderboard = useUserStore((s) => s.weeklyLeaderboard);
  const activateCurrentLeaderboardWeek = useUserStore((s) => s.activateCurrentLeaderboardWeek);
  const settleWeeklyLeaderboard = useUserStore((s) => s.settleWeeklyLeaderboard);
  const config = BOARD_CONFIGS[mode];

  const rows = useMemo(() => {
    const selfScore = mode === 'week' ? WEEK_SELF_SCORE : MONTH_SELF_STREAK;
    const users = mode === 'week' ? WEEK_USERS : MONTH_USERS;
    return sortRows([
      ...users,
      {
        id: 'self',
        name: '我的昵称',
        score: selfScore,
        avatar: AVATAR_FEMALE,
        tint: '#FFE3AA',
        seedOrder: 3.5,
      },
    ]).slice(0, mode === 'week' ? 10 : 100);
  }, [mode]);

  const topThree = rows.slice(0, 3);
  const listRows = rows.slice(3);
  const myRank = rows.findIndex((row) => row.id === 'self') + 1;
  const countdown = minutesToCountdown(config.countdownMinutes);
  const status = weeklyLeaderboard.status;

  const summaryScore = mode === 'week' ? 398 : MONTH_SELF_STREAK;
  const summaryScoreText = mode === 'week' ? `${summaryScore}积分` : `${summaryScore} 连胜`;
  const summaryGapText = mode === 'week' ? '还差 12 积分' : '差 6 连胜';

  const switchMode = (nextMode: LeaderboardMode) => {
    void playUiTap();
    setMode(nextMode);
  };

  const handleSettlement = () => {
    void playUiTap();
    if (status === 'pending_claim' && myRank > 0 && myRank <= 3) {
      addGems(myRank === 1 ? 80 : myRank === 2 ? 50 : 20);
    }
    settleWeeklyLeaderboard('pending_continue');
    activateCurrentLeaderboardWeek();
  };

  const openRewardInfo = () => {
    void playUiTap();
    Alert.alert(
      '排行榜规则',
      mode === 'week'
        ? '每周按段位积分排名。前三名可获得晶币奖励，领取后进入新一周。'
        : '每月按连胜天数排名。前十名可获得晶币奖励，继续下滑可查看本组 100 人。'
    );
  };

  return (
    <View style={styles.safe}>
      <Image source={BG} style={styles.bg} resizeMode="cover" />
      <OckiFigmaStage>
        <View style={styles.topBarSlot}>
          <OckiTopStatusBar />
        </View>

        <Image source={HEADER} style={styles.header} resizeMode="stretch" />

        <View style={styles.tabs}>
          <ActivityTabButton active={mode === 'week'} label="本周活动" onPress={() => switchMode('week')} left={0} />
          <ActivityTabButton active={mode === 'month'} label="本月活动" onPress={() => switchMode('month')} left={150} />
        </View>

        <ImageBackground source={PANEL} resizeMode="stretch" style={styles.panel}>
          <View style={styles.panelTitleRow}>
            <Text style={styles.panelTitle} numberOfLines={1} allowFontScaling={false}>
              {config.titlePrefix}
            </Text>
            <Text style={[styles.panelTitle, styles.panelTitleHot]} numberOfLines={1} allowFontScaling={false}>
              {config.titleHot}
            </Text>
          </View>

          <Pressable style={styles.countdownBox} onPress={openRewardInfo}>
            <Ionicons name="time-outline" size={14} color="#9B5124" />
            <Text style={styles.countdownText} numberOfLines={1} allowFontScaling={false}>
              {countdown}
            </Text>
          </Pressable>

          <Text style={styles.panelSubtitle} numberOfLines={1} allowFontScaling={false}>
            {config.subtitle}
          </Text>
          <ActivityPill icon="people" label={config.groupLabel} tone="blue" style={styles.groupPill} />
          <ActivityPill icon="person" label={config.groupSizeLabel} tone="green" style={styles.peoplePill} />

          {mode === 'week' && status !== 'active' ? (
            <Pressable style={styles.settleButton} onPress={handleSettlement}>
              <OutlinedText strokeColor="#8A3E14" style={styles.settleTextBox} textStyle={styles.settleText} strokeWidth={1}>
                {status === 'pending_claim' ? '领取奖励' : '继续参加'}
              </OutlinedText>
            </Pressable>
          ) : null}

          {topThree[1] ? <PodiumCard row={topThree[1]} rank={2} config={config} source={PODIUM_BLUE} badge={BADGE_2} style={styles.podium2} /> : null}
          {topThree[0] ? <PodiumCard row={topThree[0]} rank={1} config={config} source={PODIUM_GOLD} badge={BADGE_1} style={styles.podium1} /> : null}
          {topThree[2] ? <PodiumCard row={topThree[2]} rank={3} config={config} source={PODIUM_ORANGE} badge={BADGE_3} style={styles.podium3} /> : null}

          <View style={styles.listPanel}>
            <ScrollView contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false} nestedScrollEnabled>
              {listRows.map((row, index) => (
                <BoardRow key={row.id} row={row} rank={index + 4} self={row.id === 'self'} config={config} />
              ))}
            </ScrollView>
          </View>

          <ImageBackground source={SUMMARY_PANEL} resizeMode="stretch" style={styles.summaryPanel}>
            <View style={styles.summaryCellLeft}>
              <Text style={styles.summaryLabel} allowFontScaling={false}>
                我的排名
              </Text>
              <Text style={styles.summaryValue} allowFontScaling={false}>
                #{myRank || '-'}
              </Text>
            </View>
            <View style={styles.summaryDividerLeft} />
            <View style={styles.summaryCellCenter}>
              <Text style={styles.summaryLabel} allowFontScaling={false}>
                {config.summaryPeriod}
              </Text>
              <Text style={styles.summaryValueSmall} numberOfLines={1} allowFontScaling={false}>
                {summaryScoreText}
              </Text>
            </View>
            <View style={styles.summaryDividerRight} />
            <View style={styles.summaryCellRight}>
              <Text style={styles.summaryLabel} allowFontScaling={false}>
                距离第 3 名
              </Text>
              <Text style={styles.summaryGap} numberOfLines={1} allowFontScaling={false}>
                {summaryGapText}
              </Text>
            </View>
          </ImageBackground>
        </ImageBackground>
      </OckiFigmaStage>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#7AD2FA',
    overflow: 'hidden',
  },
  bg: {
    position: 'absolute',
    left: '-4%',
    top: '-2%',
    width: '108%',
    height: '104%',
  },
  topBarSlot: {
    position: 'absolute',
    left: 4,
    top: 0,
    width: 385,
    height: 120,
  },
  header: {
    position: 'absolute',
    left: 18,
    top: 100,
    width: 356,
    height: 122,
  },
  tabs: {
    position: 'absolute',
    left: 46,
    top: 189,
    width: 300,
    height: 58,
    zIndex: 6,
  },
  activityTabPressable: {
    position: 'absolute',
    top: 4,
    width: 150,
    height: 50,
  },
  activityTabImage: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: 150,
    height: 50,
  },
  activityTabTextBox: {
    position: 'absolute',
    left: 8,
    top: 12,
    width: 134,
    height: 32,
  },
  activityTabTextActive: {
    ...OckiFontStyles.fontCartoon,
    width: 134,
    height: 32,
    color: '#FFFFFF',
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '900',
    textAlign: 'center',
    includeFontPadding: false,
  },
  activityTabTextIdle: {
    ...OckiFontStyles.fontCartoon,
    position: 'absolute',
    left: 8,
    top: 12,
    width: 134,
    height: 32,
    color: '#4B2E15',
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '900',
    textAlign: 'center',
    includeFontPadding: false,
  },
  panel: {
    position: 'absolute',
    left: 14,
    top: 223,
    width: 365,
    height: 522,
    overflow: 'visible',
  },
  panelTitleRow: {
    position: 'absolute',
    left: 32,
    top: 32,
    width: 190,
    height: 50,
    flexDirection: 'row',
    alignItems: 'center',
  },
  panelTitle: {
    ...OckiFontStyles.fontTitle,
    color: '#2B1D15',
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '900',
    includeFontPadding: false,
  },
  panelTitleHot: {
    color: '#F05A28',
  },
  countdownBox: {
    position: 'absolute',
    left: 225,
    top: 39,
    width: 107,
    height: 33,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#C99250',
    backgroundColor: '#FFF9EF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingHorizontal: 4,
  },
  countdownText: {
    flex: 1,
    color: '#7B301A',
    fontSize: 10,
    lineHeight: 14,
    fontWeight: '900',
    includeFontPadding: false,
  },
  panelSubtitle: {
    position: 'absolute',
    left: 90,
    top: 79,
    width: 186,
    height: 25,
    color: '#3D2412',
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '900',
    textAlign: 'center',
    includeFontPadding: false,
  },
  infoPill: {
    position: 'absolute',
    height: 24,
    borderRadius: 6,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingHorizontal: 7,
    backgroundColor: '#F7FBFF',
  },
  groupPill: {
    left: 92,
    top: 110,
    width: 84,
  },
  peoplePill: {
    left: 188,
    top: 110,
    width: 84,
  },
  infoPillBlue: {
    borderColor: '#8DBDEB',
  },
  infoPillGreen: {
    borderColor: '#A4CF7A',
    backgroundColor: '#F2FFE9',
  },
  infoPillText: {
    ...OckiFontStyles.fontCartoon,
    fontSize: 10,
    lineHeight: 14,
    fontWeight: '900',
    includeFontPadding: false,
  },
  infoPillTextBlue: {
    color: '#1672C9',
  },
  infoPillTextGreen: {
    color: '#3D8B22',
  },
  settleButton: {
    position: 'absolute',
    right: 26,
    top: 76,
    zIndex: 8,
    width: 82,
    height: 30,
    borderRadius: 14,
    backgroundColor: '#FFC222',
    borderWidth: 2,
    borderColor: '#8B5D1B',
  },
  settleTextBox: {
    position: 'absolute',
    left: 0,
    top: 5,
    width: 82,
    height: 20,
  },
  settleText: {
    ...OckiFontStyles.fontCartoon,
    color: '#FFFFFF',
    width: 82,
    height: 20,
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '900',
    textAlign: 'center',
    includeFontPadding: false,
  },
  podiumSlot: {
    position: 'absolute',
  },
  podium1: {
    left: 124,
    top: 115,
    width: 118,
    height: 205,
  },
  podium2: {
    left: 24,
    top: 140,
    width: 110,
    height: 180,
  },
  podium3: {
    left: 231,
    top: 140,
    width: 110,
    height: 180,
  },
  podiumBg: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    paddingTop: 58,
  },
  rankBadge: {
    position: 'absolute',
    top: 0,
    width: 42,
    height: 42,
  },
  rankBadgeTall: {
    top: 0,
  },
  avatarFrame: {
    borderWidth: 2,
    borderColor: '#2D3156',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  podiumName: {
    ...OckiFontStyles.fontTitle,
    marginTop: 10,
    width: 86,
    color: '#4A2F20',
    fontSize: 13,
    lineHeight: 16,
    fontWeight: '900',
    textAlign: 'center',
    includeFontPadding: false,
  },
  podiumScore: {
    ...OckiFontStyles.fontTitle,
    width: 96,
    color: '#E14A20',
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '900',
    textAlign: 'center',
    includeFontPadding: false,
  },
  podiumScoreNumber: {
    fontSize: 16,
  },
  podiumReward: {
    position: 'absolute',
    left: 9,
    bottom: 0,
    width: 92,
    height: 43,
  },
  rewardRibbon: {
    justifyContent: 'center',
  },
  rewardGem: {
    position: 'absolute',
    left: 21,
    top: 14,
    width: 17,
    height: 17,
  },
  rewardTextBox: {
    position: 'absolute',
    left: 42,
    top: 12,
    width: 41,
    height: 18,
  },
  rewardText: {
    ...OckiFontStyles.fontCartoon,
    width: 41,
    height: 18,
    color: '#FFFFFF',
    fontSize: 15,
    lineHeight: 18,
    fontWeight: '900',
    includeFontPadding: false,
  },
  listPanel: {
    position: 'absolute',
    left: 18,
    top: 320,
    width: 329,
    height: 152,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#F0CF95',
    backgroundColor: 'rgba(255,253,247,0.88)',
    overflow: 'hidden',
    paddingTop: 5,
  },
  listContent: {
    paddingBottom: 8,
  },
  rowWrap: {
    height: 20,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(234,203,149,0.48)',
  },
  rowRank: {
    ...OckiFontStyles.fontTitle,
    width: 42,
    color: '#3D2412',
    fontSize: 15,
    lineHeight: 18,
    fontWeight: '900',
    textAlign: 'center',
    includeFontPadding: false,
  },
  selfText: {
    color: '#D8491E',
  },
  rowName: {
    ...OckiFontStyles.fontTitle,
    marginLeft: 14,
    width: 84,
    color: '#3D2412',
    fontSize: 13,
    lineHeight: 17,
    fontWeight: '900',
    includeFontPadding: false,
  },
  rowReward: {
    width: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  rowRewardGem: {
    color: '#D8491E',
    fontSize: 10,
    lineHeight: 14,
    includeFontPadding: false,
  },
  rowRewardText: {
    ...OckiFontStyles.fontCartoon,
    color: '#D8491E',
    fontSize: 12,
    lineHeight: 14,
    fontWeight: '900',
    includeFontPadding: false,
  },
  rowScore: {
    ...OckiFontStyles.fontTitle,
    flex: 1,
    paddingRight: 15,
    color: '#3D2412',
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '900',
    textAlign: 'right',
    includeFontPadding: false,
  },
  summaryPanel: {
    position: 'absolute',
    left: 16,
    top: 463,
    width: 332,
    height: 66,
  },
  summaryCellLeft: {
    position: 'absolute',
    left: 7,
    top: 13,
    width: 102,
    height: 47,
    alignItems: 'center',
  },
  summaryCellCenter: {
    position: 'absolute',
    left: 112,
    top: 13,
    width: 105,
    height: 47,
    alignItems: 'center',
  },
  summaryCellRight: {
    position: 'absolute',
    left: 221,
    top: 13,
    width: 105,
    height: 47,
    alignItems: 'center',
  },
  summaryDividerLeft: {
    position: 'absolute',
    left: 109,
    top: 13,
    width: 1,
    height: 42,
    backgroundColor: '#E0B06C',
  },
  summaryDividerRight: {
    position: 'absolute',
    left: 219,
    top: 13,
    width: 1,
    height: 42,
    backgroundColor: '#E0B06C',
  },
  summaryLabel: {
    ...OckiFontStyles.fontCartoon,
    width: '100%',
    color: '#3D2412',
    fontSize: 13,
    lineHeight: 17,
    fontWeight: '900',
    textAlign: 'center',
    includeFontPadding: false,
  },
  summaryValue: {
    ...OckiFontStyles.fontTitle,
    width: '100%',
    color: '#D8491E',
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '900',
    textAlign: 'center',
    includeFontPadding: false,
  },
  summaryValueSmall: {
    ...OckiFontStyles.fontTitle,
    width: '100%',
    color: '#D8491E',
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '900',
    textAlign: 'center',
    includeFontPadding: false,
  },
  summaryGap: {
    ...OckiFontStyles.fontTitle,
    width: '100%',
    color: '#D8491E',
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '900',
    textAlign: 'center',
    includeFontPadding: false,
  },
  outlineText: {
    position: 'absolute',
  },
});
