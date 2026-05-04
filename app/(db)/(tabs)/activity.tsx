import Ionicons from '@expo/vector-icons/Ionicons';
import { Alert, Image, ImageBackground, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { OckiTopStatusBar } from '@/components/ui/OckiTopStatusBar';
import { playUiTap } from '@/lib/audio/uiFeedback';
import { useUserStore } from '@/lib/stores/userStore';

type BoardUser = {
  id: string;
  name: string;
  xp: number;
};

const BG = require('../../../assets/images/home/home-background.png');
const HEADER = require('../../../assets/images/activity/activity-header-banner.png');
const WEEK_TAB = require('../../../assets/images/activity/activity-tab-week-active.png');
const MONTH_TAB = require('../../../assets/images/activity/activity-tab-month-idle.png');
const PANEL = require('../../../assets/images/activity/leaderboard-panel.png');
const PODIUM_GOLD = require('../../../assets/images/activity/podium-card-gold.png');
const PODIUM_BLUE = require('../../../assets/images/activity/podium-card-blue.png');
const PODIUM_ORANGE = require('../../../assets/images/activity/podium-card-orange.png');
const BADGE_1 = require('../../../assets/images/activity/rank-badge-1.png');
const BADGE_2 = require('../../../assets/images/activity/rank-badge-2.png');
const BADGE_3 = require('../../../assets/images/activity/rank-badge-3.png');
const ROW_HIGHLIGHT = require('../../../assets/images/activity/leaderboard-row-highlight.png');
const SUMMARY_PANEL = require('../../../assets/images/activity/summary-panel.png');
const REWARD_RIBBON = require('../../../assets/images/activity/reward-ribbon.png');
const GEM_ICON = require('../../../assets/images/home/icon-gem.png');
const PLAYER_AVATAR = require('../../../assets/images/ocki-male.png');

const SEEDED_SELF_XP = 398;
const TOP_THREE_REWARDS = [120, 80, 50] as const;
const FAKE_USERS: BoardUser[] = [
  { id: 'u_xiaoyu', name: '小宇同学', xp: 520 },
  { id: 'u_tangtang', name: '糖糖', xp: 475 },
  { id: 'u_prince', name: '星星王子', xp: 410 },
  { id: 'u_shumiao', name: '小树芽', xp: 365 },
  { id: 'u_xingtang', name: '星星糖', xp: 342 },
  { id: 'u_xiaoyu_rain', name: '小雨', xp: 310 },
  { id: 'u_lele', name: '乐乐', xp: 280 },
  { id: 'u_doudou', name: '豆豆', xp: 260 },
  { id: 'u_xiaoju', name: '小橘', xp: 230 },
];

function minutesToCountdown(totalMinutes: number) {
  const days = Math.floor(totalMinutes / (24 * 60));
  const hours = Math.floor((totalMinutes % (24 * 60)) / 60);
  const minutes = totalMinutes % 60;
  return `剩余 ${days}天 ${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:30`;
}

function Avatar({ size, tint }: { size: number; tint: string }) {
  return (
    <View style={[styles.avatarFrame, { width: size, height: size, borderRadius: size / 2, backgroundColor: tint }]}>
      <Image source={PLAYER_AVATAR} style={styles.avatarImage} resizeMode="cover" />
    </View>
  );
}

function ActivityPill({
  icon,
  label,
  tone,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  tone: 'blue' | 'green';
}) {
  return (
    <View style={[styles.infoPill, tone === 'blue' ? styles.infoPillBlue : styles.infoPillGreen]}>
      <Ionicons name={icon} size={17} color={tone === 'blue' ? '#1672C9' : '#3D8B22'} />
      <Text style={[styles.infoPillText, tone === 'blue' ? styles.infoPillTextBlue : styles.infoPillTextGreen]}>
        {label}
      </Text>
    </View>
  );
}

function PodiumCard({
  row,
  rank,
  reward,
  source,
  badge,
  tall,
  tint,
}: {
  row: BoardUser;
  rank: 1 | 2 | 3;
  reward: number;
  source: number;
  badge: number;
  tall?: boolean;
  tint: string;
}) {
  return (
    <ImageBackground source={source} resizeMode="stretch" style={[styles.podiumCard, tall && styles.podiumCardTall]}>
      <Image source={badge} style={styles.rankBadge} resizeMode="contain" />
      <Text style={styles.rankBadgeText}>{rank}</Text>
      <Avatar size={tall ? 66 : 58} tint={tint} />
      <Text style={styles.podiumName} numberOfLines={1}>{row.name}</Text>
      <Text style={styles.podiumXp}><Text style={styles.podiumXpNumber}>{row.xp}</Text> 积分</Text>
      <View style={styles.rewardRibbon}>
        <Image source={REWARD_RIBBON} style={styles.rewardRibbonBg} resizeMode="stretch" />
        <Image source={GEM_ICON} style={styles.rewardGem} resizeMode="contain" />
        <Text style={styles.rewardText}>x{reward}</Text>
      </View>
    </ImageBackground>
  );
}

function BoardRow({ row, rank, self, compact }: { row: BoardUser; rank: number; self: boolean; compact: boolean }) {
  return (
    <View style={[styles.rowWrap, compact && styles.rowWrapCompact]}>
      {self ? <Image source={ROW_HIGHLIGHT} style={styles.rowHighlight} resizeMode="stretch" /> : null}
      <Text style={[styles.rowRank, self && styles.selfText]}>{rank}</Text>
      <Avatar size={compact ? 30 : 34} tint={self ? '#FFE3AA' : '#DFF2FF'} />
      <Text style={styles.rowName} numberOfLines={1}>{row.name}</Text>
      <Text style={[styles.rowXp, self && styles.selfText]}>{row.xp} 积分</Text>
    </View>
  );
}

export default function ActivityTab() {
  const { height } = useWindowDimensions();
  const compact = height < 940;
  const weeklyXp = useUserStore((s) => s.weeklyRankXp);
  const addGems = useUserStore((s) => s.addGems);
  const weeklyLeaderboard = useUserStore((s) => s.weeklyLeaderboard);
  const activateCurrentLeaderboardWeek = useUserStore((s) => s.activateCurrentLeaderboardWeek);
  const settleWeeklyLeaderboard = useUserStore((s) => s.settleWeeklyLeaderboard);
  const selfXp = weeklyXp > 0 ? weeklyXp : SEEDED_SELF_XP;
  const rows = [...FAKE_USERS, { id: 'self', name: '我', xp: selfXp }]
    .sort((a, b) => b.xp - a.xp)
    .slice(0, 10);
  const topThree = rows.slice(0, 3);
  const listRows = rows.slice(3);
  const myRank = rows.findIndex((row) => row.id === 'self') + 1;
  const thirdXp = rows[2]?.xp ?? 0;
  const gapToThird = Math.max(0, thirdXp - selfXp + 1);
  const canReward = myRank > 0 && myRank <= 3;
  const status = weeklyLeaderboard.status;
  const countdown = minutesToCountdown(2 * 24 * 60 + 12 * 60 + 45);

  const handleSettlement = () => {
    void playUiTap();
    if (status === 'pending_claim' && canReward) {
      addGems(myRank === 1 ? 120 : myRank === 2 ? 80 : 50);
    }
    settleWeeklyLeaderboard('pending_continue');
    activateCurrentLeaderboardWeek();
  };

  const openMonth = () => {
    void playUiTap();
    Alert.alert('本月活动', '月榜活动正在准备中，先参加本周小组赛。');
  };

  const openRewardInfo = () => {
    void playUiTap();
    Alert.alert('排行榜奖励', '每周按段位积分排名。前三名可获得晶币奖励，点击领取后进入新一周。');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <Image source={BG} style={styles.bg} resizeMode="cover" blurRadius={3} />
      <View style={styles.bgWash} />
      <View style={styles.topSlot}>
        <OckiTopStatusBar />
      </View>

      <View style={[styles.content, compact && styles.contentCompact]}>
        <Image source={HEADER} style={[styles.header, compact && styles.headerCompact]} resizeMode="stretch" />

        <View style={[styles.tabs, compact && styles.tabsCompact]}>
          <ImageBackground source={WEEK_TAB} resizeMode="stretch" style={styles.activityTab}>
            <Ionicons name="star" size={22} color="#FFF176" />
            <Text style={styles.weekTabText}>本周活动</Text>
          </ImageBackground>
          <Pressable style={styles.monthTabPressable} onPress={openMonth}>
            <ImageBackground source={MONTH_TAB} resizeMode="stretch" style={styles.activityTab}>
              <Text style={styles.monthTabText}>本月活动</Text>
              <View style={styles.redDot} />
            </ImageBackground>
          </Pressable>
        </View>

        <ImageBackground source={PANEL} resizeMode="stretch" style={[styles.panel, compact && styles.panelCompact]}>
          <View style={styles.panelHeader}>
            <View style={styles.panelTitleWrap}>
              <Text style={styles.panelTitle}>本周段位<Text style={styles.panelTitleHot}>积分榜</Text></Text>
              <View style={styles.pillRow}>
                <ActivityPill icon="people" label="本周小组赛" tone="blue" />
                <ActivityPill icon="person" label="本组 10 人" tone="green" />
              </View>
              <Text style={styles.panelSubtitle}>按本周获得的段位积分排名</Text>
            </View>
            <Pressable style={styles.countdownBox} onPress={openRewardInfo}>
              <Ionicons name="time-outline" size={19} color="#9B5124" />
              <Text style={styles.countdownText}>{countdown}</Text>
            </Pressable>
          </View>

          {status !== 'active' ? (
            <Pressable style={styles.settleButton} onPress={handleSettlement}>
              <Text style={styles.settleText}>{status === 'pending_claim' ? '领取奖励' : '继续参加'}</Text>
            </Pressable>
          ) : null}

          <View style={[styles.podium, compact && styles.podiumCompact]}>
            {topThree[1] ? (
              <PodiumCard row={topThree[1]} rank={2} reward={TOP_THREE_REWARDS[1]} source={PODIUM_BLUE} badge={BADGE_2} tint="#EAF5FF" />
            ) : null}
            {topThree[0] ? (
              <PodiumCard row={topThree[0]} rank={1} reward={TOP_THREE_REWARDS[0]} source={PODIUM_GOLD} badge={BADGE_1} tall tint="#E8F4FF" />
            ) : null}
            {topThree[2] ? (
              <PodiumCard row={topThree[2]} rank={3} reward={TOP_THREE_REWARDS[2]} source={PODIUM_ORANGE} badge={BADGE_3} tint="#FFF0E2" />
            ) : null}
          </View>

          <View style={styles.listPanel}>
            {listRows.map((row, index) => (
              <BoardRow key={row.id} row={row} rank={index + 4} self={row.id === 'self'} compact={compact} />
            ))}
          </View>

          <ImageBackground source={SUMMARY_PANEL} resizeMode="stretch" style={styles.summaryPanel}>
            <View style={styles.summaryCell}>
              <Text style={styles.summaryLabel}>我的排名</Text>
              <Text style={styles.summaryValue}>#{myRank || '-'}</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryCell}>
              <Text style={styles.summaryLabel}>本周</Text>
              <Text style={styles.summaryValue}>{selfXp}<Text style={styles.summaryUnit}> 积分</Text></Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryCell}>
              <Text style={styles.summaryLabel}>距离第 3 名</Text>
              <Text style={styles.summarySmall}>还差 <Text style={styles.summaryValueInline}>{gapToThird}</Text> 积分</Text>
            </View>
          </ImageBackground>
        </ImageBackground>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#7AD2FA',
    overflow: 'hidden',
  },
  bg: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  bgWash: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  topSlot: {
    paddingHorizontal: 10,
    zIndex: 8,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingTop: 4,
    paddingBottom: 4,
  },
  contentCompact: {
    paddingTop: 0,
  },
  header: {
    width: '96%',
    height: 104,
    marginTop: -2,
    zIndex: 3,
  },
  headerCompact: {
    height: 92,
  },
  tabs: {
    width: '89%',
    height: 50,
    flexDirection: 'row',
    marginTop: -7,
    zIndex: 4,
  },
  tabsCompact: {
    height: 44,
    marginTop: -9,
  },
  activityTab: {
    flex: 1,
    height: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  monthTabPressable: {
    flex: 1,
  },
  weekTabText: {
    color: '#FFFFFF',
    fontSize: 22,
    lineHeight: 27,
    fontWeight: '900',
    textShadowColor: '#8A3E14',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 0,
  },
  monthTabText: {
    color: '#4A3321',
    fontSize: 22,
    lineHeight: 27,
    fontWeight: '900',
  },
  redDot: {
    position: 'absolute',
    right: 22,
    top: 9,
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: '#4A1E10',
    backgroundColor: '#F04B20',
  },
  panel: {
    flex: 1,
    width: '94%',
    marginTop: -8,
    paddingHorizontal: 13,
    paddingTop: 20,
    paddingBottom: 13,
  },
  panelCompact: {
    paddingTop: 16,
    paddingBottom: 10,
  },
  panelHeader: {
    minHeight: 96,
    flexDirection: 'row',
    gap: 6,
  },
  panelTitleWrap: {
    flex: 1,
    alignItems: 'center',
  },
  panelTitle: {
    color: '#2B1D15',
    fontSize: 27,
    lineHeight: 34,
    fontWeight: '900',
  },
  panelTitleHot: {
    color: '#F05A28',
  },
  pillRow: {
    marginTop: 5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  infoPill: {
    minHeight: 27,
    borderRadius: 7,
    borderWidth: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingHorizontal: 8,
    backgroundColor: '#F7FBFF',
  },
  infoPillBlue: {
    borderColor: '#8DBDEB',
  },
  infoPillGreen: {
    borderColor: '#A4CF7A',
    backgroundColor: '#F2FFE9',
  },
  infoPillText: {
    fontSize: 13,
    lineHeight: 16,
    fontWeight: '900',
  },
  infoPillTextBlue: {
    color: '#1672C9',
  },
  infoPillTextGreen: {
    color: '#3D8B22',
  },
  panelSubtitle: {
    marginTop: 9,
    color: '#2C231F',
    fontSize: 15,
    lineHeight: 19,
    fontWeight: '900',
  },
  countdownBox: {
    marginTop: 12,
    width: 132,
    height: 39,
    borderRadius: 13,
    borderWidth: 2,
    borderColor: '#D39A5A',
    backgroundColor: '#FFF9EC',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  countdownText: {
    color: '#6B351B',
    fontSize: 11,
    lineHeight: 15,
    fontWeight: '900',
  },
  settleButton: {
    position: 'absolute',
    right: 24,
    top: 76,
    zIndex: 5,
    height: 34,
    minWidth: 86,
    borderRadius: 15,
    borderWidth: 2,
    borderColor: '#8B5D1B',
    backgroundColor: '#FFC222',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  settleText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900',
  },
  podium: {
    height: 198,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    gap: 6,
    marginTop: 0,
  },
  podiumCompact: {
    height: 174,
  },
  podiumCard: {
    width: '30%',
    height: 166,
    alignItems: 'center',
    paddingTop: 25,
  },
  podiumCardTall: {
    height: 190,
    width: '32%',
    paddingTop: 28,
  },
  rankBadge: {
    position: 'absolute',
    top: -18,
    width: 45,
    height: 45,
  },
  rankBadgeText: {
    position: 'absolute',
    top: -6,
    color: '#3B241A',
    fontSize: 21,
    lineHeight: 25,
    fontWeight: '900',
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
    marginTop: 6,
    color: '#4A2F20',
    fontSize: 13,
    lineHeight: 17,
    fontWeight: '900',
  },
  podiumXp: {
    color: '#4A2F20',
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '900',
  },
  podiumXpNumber: {
    color: '#D85A2B',
    fontSize: 18,
  },
  rewardRibbon: {
    position: 'absolute',
    bottom: 10,
    width: 78,
    height: 27,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rewardRibbonBg: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  rewardGem: {
    position: 'absolute',
    left: 14,
    width: 18,
    height: 18,
  },
  rewardText: {
    marginLeft: 20,
    color: '#FFFFFF',
    fontSize: 15,
    lineHeight: 19,
    fontWeight: '900',
  },
  listPanel: {
    flex: 1,
    marginTop: 4,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: '#E2B46F',
    backgroundColor: '#FFF9EC',
    paddingHorizontal: 8,
    paddingVertical: 6,
    gap: 1,
  },
  rowWrap: {
    height: 35,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    position: 'relative',
    overflow: 'hidden',
  },
  rowWrapCompact: {
    height: 31,
  },
  rowHighlight: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  rowRank: {
    width: 30,
    textAlign: 'center',
    color: '#3B241A',
    fontSize: 17,
    lineHeight: 21,
    fontWeight: '900',
    zIndex: 2,
  },
  selfText: {
    color: '#D95B2D',
  },
  rowName: {
    flex: 1,
    color: '#3B241A',
    fontSize: 16,
    lineHeight: 20,
    fontWeight: '900',
    zIndex: 2,
  },
  rowXp: {
    color: '#3B241A',
    fontSize: 15,
    lineHeight: 19,
    fontWeight: '900',
    zIndex: 2,
  },
  summaryPanel: {
    height: 66,
    marginTop: 6,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
  },
  summaryCell: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryDivider: {
    width: 2,
    height: 42,
    backgroundColor: '#E0B06C',
  },
  summaryLabel: {
    color: '#3B241A',
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '900',
  },
  summaryValue: {
    color: '#D95B2D',
    fontSize: 26,
    lineHeight: 30,
    fontWeight: '900',
  },
  summaryUnit: {
    color: '#3B241A',
    fontSize: 15,
  },
  summarySmall: {
    color: '#3B241A',
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '900',
  },
  summaryValueInline: {
    color: '#D95B2D',
    fontSize: 20,
  },
});
