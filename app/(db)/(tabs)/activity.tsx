import Ionicons from '@expo/vector-icons/Ionicons';
import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { OckiIcon } from '@/components/ui/OckiIcon';
import { TabScreenScaffold } from '@/components/ui/TabScreenScaffold';
import { OckiTheme } from '@/constants/OckiTheme';
import { playUiTap } from '@/lib/audio/uiFeedback';
import { useUserStore } from '@/lib/stores/userStore';

type BoardUser = {
  id: string;
  name: string;
  xp: number;
  avatar: string;
};

const FAKE_USERS: BoardUser[] = [
  { id: 'u_ling', name: '星野凌', xp: 520, avatar: '凌' },
  { id: 'u_qiqi', name: '琪琪AI', xp: 475, avatar: '琪' },
  { id: 'u_momo', name: '墨墨', xp: 430, avatar: '墨' },
  { id: 'u_yuan', name: '圆子', xp: 360, avatar: '圆' },
  { id: 'u_xia', name: '夏木', xp: 320, avatar: '夏' },
  { id: 'u_tao', name: '桃汽水', xp: 280, avatar: '桃' },
  { id: 'u_nai', name: '奈奈', xp: 230, avatar: '奈' },
  { id: 'u_qing', name: '青团', xp: 180, avatar: '青' },
  { id: 'u_bo', name: '小波', xp: 120, avatar: '波' },
];

export default function ActivityTab() {
  const weeklyXp = useUserStore((s) => s.weeklyRankXp);
  const gems = useUserStore((s) => s.gems);
  const addGems = useUserStore((s) => s.addGems);
  const weeklyLeaderboard = useUserStore((s) => s.weeklyLeaderboard);
  const activateCurrentLeaderboardWeek = useUserStore((s) => s.activateCurrentLeaderboardWeek);
  const settleWeeklyLeaderboard = useUserStore((s) => s.settleWeeklyLeaderboard);

  const rows = useMemo(() => {
    const me: BoardUser = { id: 'self', name: '我', xp: weeklyXp, avatar: '我' };
    return [...FAKE_USERS, me].sort((a, b) => b.xp - a.xp).slice(0, 10);
  }, [weeklyXp]);
  const myRank = rows.findIndex((row) => row.id === 'self') + 1;
  const prev = rows[myRank - 2];
  const gap = prev ? Math.max(0, prev.xp - weeklyXp + 1) : 0;
  const canReward = myRank > 0 && myRank <= 3;
  const status = weeklyLeaderboard.status;

  const handleSettlement = () => {
    void playUiTap();
    if (status === 'pending_claim' && canReward) {
      addGems(myRank === 1 ? 120 : myRank === 2 ? 80 : 50);
    }
    settleWeeklyLeaderboard('pending_continue');
    activateCurrentLeaderboardWeek();
  };

  return (
    <TabScreenScaffold>
      <View style={styles.hero}>
        <View style={styles.heroCopy}>
          <Text style={styles.kicker}>本周活动</Text>
          <Text style={styles.title}>段位 EXP 排行榜</Text>
          <Text style={styles.body}>
            每周累计 EXP 决定排名，前三名获得晶币奖励。
          </Text>
        </View>
        <View style={styles.gemBadge}>
          <OckiIcon name="gem" size={28} />
          <Text style={styles.gemText}>{gems}</Text>
        </View>
      </View>

      <View style={styles.myPanel}>
        <Text style={styles.myRank}>我的排名 #{myRank || '-'}</Text>
        <Text style={styles.myXp}>{weeklyXp} EXP</Text>
        <Text style={styles.myHint}>
          {gap === 0 ? '保持活跃，前三奖励正在向你招手。' : `再获得 ${gap} EXP 可追上上一名。`}
        </Text>
      </View>

      {status !== 'active' ? (
        <Pressable style={styles.settleButton} onPress={handleSettlement}>
          <Text style={styles.settleText}>{status === 'pending_claim' ? '领取奖励' : '继续参加'}</Text>
        </Pressable>
      ) : null}

      <View style={styles.podium}>
        {rows.slice(0, 3).map((row, index) => (
          <View key={row.id} style={[styles.podiumCard, index === 0 && styles.podiumCardFirst]}>
            <Text style={styles.podiumRank}>#{index + 1}</Text>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{row.avatar}</Text>
            </View>
            <Text style={styles.podiumName} numberOfLines={1}>{row.name}</Text>
            <Text style={styles.podiumXp}>{row.xp} EXP</Text>
          </View>
        ))}
      </View>

      <View style={styles.list}>
        {rows.slice(3).map((row, index) => (
          <View key={row.id} style={[styles.listRow, row.id === 'self' && styles.selfRow]}>
            <Text style={styles.rowRank}>#{index + 4}</Text>
            <View style={styles.rowAvatar}>
              <Text style={styles.rowAvatarText}>{row.avatar}</Text>
            </View>
            <Text style={styles.rowName}>{row.name}</Text>
            <Text style={styles.rowXp}>{row.xp} EXP</Text>
          </View>
        ))}
      </View>

      <View style={styles.eventCard}>
        <Ionicons name="sparkles" size={26} color={OckiTheme.color.outlineStrong} />
        <View style={styles.eventCopy}>
          <Text style={styles.eventTitle}>限时委托会放在这里</Text>
          <Text style={styles.eventBody}>后续活动任务将统一进入活动页，不再占用首页。</Text>
        </View>
      </View>
    </TabScreenScaffold>
  );
}

const styles = StyleSheet.create({
  hero: {
    borderRadius: 26,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFF1BA',
    padding: 16,
    flexDirection: 'row',
    gap: 12,
    marginBottom: 14,
  },
  heroCopy: { flex: 1 },
  kicker: { fontSize: 13, fontWeight: '900', color: '#E8662A' },
  title: { marginTop: 4, fontSize: 28, lineHeight: 32, fontWeight: '900', color: OckiTheme.color.outlineStrong },
  body: { marginTop: 6, fontSize: 14, lineHeight: 20, fontWeight: '800', color: '#684626' },
  gemBadge: {
    width: 84,
    height: 72,
    borderRadius: 20,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  gemText: { fontSize: 18, fontWeight: '900', color: OckiTheme.color.outlineStrong },
  myPanel: {
    borderRadius: 22,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#E8F8FF',
    padding: 14,
    marginBottom: 12,
  },
  myRank: { fontSize: 20, fontWeight: '900', color: OckiTheme.color.outlineStrong },
  myXp: { marginTop: 4, fontSize: 30, fontWeight: '900', color: '#E8662A' },
  myHint: { marginTop: 4, fontSize: 13, lineHeight: 18, fontWeight: '800', color: '#5B5A69' },
  settleButton: {
    height: 50,
    borderRadius: 20,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFC222',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  settleText: { fontSize: 18, fontWeight: '900', color: '#FFFFFF' },
  podium: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'flex-end',
    marginBottom: 12,
  },
  podiumCard: {
    flex: 1,
    minHeight: 132,
    borderRadius: 20,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFF8E8',
    alignItems: 'center',
    padding: 8,
  },
  podiumCardFirst: { minHeight: 154, backgroundColor: '#FFE37D' },
  podiumRank: { fontSize: 18, fontWeight: '900', color: '#E8662A' },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#8FD5FF', alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: OckiTheme.color.outlineStrong },
  avatarText: { fontSize: 18, fontWeight: '900', color: OckiTheme.color.outlineStrong },
  podiumName: { marginTop: 6, fontSize: 13, fontWeight: '900', color: OckiTheme.color.outlineStrong },
  podiumXp: { marginTop: 4, fontSize: 12, fontWeight: '900', color: '#684626' },
  list: { gap: 8, marginBottom: 14 },
  listRow: { height: 48, borderRadius: 16, borderWidth: 2, borderColor: OckiTheme.color.outlineStrong, backgroundColor: '#FFFFFF', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, gap: 8 },
  selfRow: { backgroundColor: '#FFF1BA' },
  rowRank: { width: 36, fontSize: 15, fontWeight: '900', color: '#E8662A' },
  rowAvatar: { width: 30, height: 30, borderRadius: 15, backgroundColor: '#D8F4C8', alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: OckiTheme.color.outlineStrong },
  rowAvatarText: { fontSize: 13, fontWeight: '900', color: OckiTheme.color.outlineStrong },
  rowName: { flex: 1, fontSize: 15, fontWeight: '900', color: OckiTheme.color.outlineStrong },
  rowXp: { fontSize: 13, fontWeight: '900', color: '#684626' },
  eventCard: { flexDirection: 'row', gap: 10, borderRadius: 22, borderWidth: 3, borderColor: OckiTheme.color.outlineStrong, backgroundColor: '#E9FFE8', padding: 14 },
  eventCopy: { flex: 1 },
  eventTitle: { fontSize: 17, fontWeight: '900', color: OckiTheme.color.outlineStrong },
  eventBody: { marginTop: 3, fontSize: 13, lineHeight: 18, fontWeight: '800', color: '#5B5A69' },
});
