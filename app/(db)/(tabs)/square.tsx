import Ionicons from '@expo/vector-icons/Ionicons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { OckiAvatar } from '@/components/art/OckiMascot';
import { OckiCard } from '@/components/ui/OckiCard';
import { TabScreenScaffold } from '@/components/ui/TabScreenScaffold';
import { OckiTheme } from '@/constants/OckiTheme';
import { playUiTap } from '@/lib/audio/uiFeedback';
import { getRegionsConfig } from '@/lib/config/appConfig';
import { listAchievements, type AchievementRow } from '@/lib/db/achievementRepository';
import { listLatestNewsFeedItems, type NewsFeedItem } from '@/lib/db/newsFeedRepository';
import { listRecentResultCards, type ResultCardRow } from '@/lib/db/resultCardRepository';
import { displayRankLabel, rankScore } from '@/lib/rank/rankPresentation';
import { buildSquareLeaderboard } from '@/lib/square/leaderboard';
import {
  SQUARE_MESSAGE_PAYLOADS,
  SQUARE_MESSAGE_TEMPLATES,
  SQUARE_MOCK_MESSAGES,
  SQUARE_MOCK_USERS,
  type SquareMockUser,
} from '@/lib/square/mockSquareData';
import { buildLocalSquareFeedRows, type LocalSquareFeedRow } from '@/lib/square/squareFeed';
import { useUserStore } from '@/lib/stores/userStore';

function hashSeed(input: string) {
  let h = 0;
  for (let i = 0; i < input.length; i++) {
    h = (h * 31 + input.charCodeAt(i)) >>> 0;
  }
  return h;
}

function avatarVariantFromId(id: string): 'male' | 'female' {
  return hashSeed(id) % 2 === 0 ? 'male' : 'female';
}

function relativeTime(iso: string, locale: string) {
  const now = Date.now();
  const time = new Date(iso).getTime();
  if (!Number.isFinite(time)) return '--';

  const formatter = new Intl.RelativeTimeFormat(locale.startsWith('zh') ? 'zh-CN' : 'en-US', {
    numeric: 'auto',
  });
  const mins = Math.max(1, Math.floor((now - time) / 60000));
  if (mins < 60) return formatter.format(-mins, 'minute');
  const hours = Math.floor(mins / 60);
  if (hours < 24) return formatter.format(-hours, 'hour');
  return formatter.format(-Math.floor(hours / 24), 'day');
}

function renderTemplate(
  templateText: string,
  payload: Record<string, string | number>,
  rankText: string
) {
  return templateText
    .replace('{rank}', String(payload.rank ?? rankText))
    .replace('{star}', String(payload.star ?? 1))
    .replace('{achievement}', String(payload.achievement ?? '-'))
    .replace('{event}', String(payload.event ?? '-'));
}

type SquareFeedRow = {
  id: string;
  source: 'peer' | 'self_result' | 'self_achievement' | 'self_news' | 'self_growth';
  userId: string;
  createdAt: string;
  congratCount: number;
  user: SquareMockUser;
  content: string;
  rankDistance: number;
  iconEmoji: string;
  actionLabel?: string;
  actionTarget?:
    | { kind: 'result'; cardId: string }
    | { kind: 'achievement'; achievementId: string }
    | { kind: 'route'; pathname: '/communications' | '/world-map' | '/today-briefing' | '/growth' };
};

function pickRecommendedUsers(
  users: SquareMockUser[],
  currentScore: number,
  refreshTick: number,
  excludedIds: string[] = [],
  limit = 5
) {
  const excluded = new Set(excludedIds);
  const sortedByDiff = [...users]
    .filter((user) => !excluded.has(user.id))
    .sort((left, right) => {
      const leftDiff = Math.abs(rankScore(left.rankNameKey, left.starCount) - currentScore);
      const rightDiff = Math.abs(rankScore(right.rankNameKey, right.starCount) - currentScore);
      return leftDiff - rightDiff;
    });

  const pool = sortedByDiff.slice(0, Math.max(8, Math.min(12, sortedByDiff.length)));
  return pool
    .map((user) => ({ user, rnd: hashSeed(`${user.id}|${refreshTick}`) }))
    .sort((left, right) => left.rnd - right.rnd)
    .slice(0, limit)
    .map((item) => item.user);
}

function toLocalSquareRows(rows: LocalSquareFeedRow[], selfUser: SquareMockUser): SquareFeedRow[] {
  return rows.map((row) => ({
    id: row.id,
    source: row.source,
    userId: selfUser.id,
    createdAt: row.createdAt,
    congratCount: row.congratCount,
    user: selfUser,
    content: row.body,
    rankDistance: -1,
    iconEmoji: row.iconEmoji,
    actionLabel: row.actionLabel,
    actionTarget:
      row.source === 'self_result'
        ? { kind: 'result', cardId: row.cardId }
        : row.source === 'self_achievement'
          ? { kind: 'achievement', achievementId: row.achievementId }
          : { kind: 'route', pathname: row.route },
  }));
}

export default function SquareTab() {
  const router = useRouter();
  const db = useSQLiteContext();
  const { t, i18n } = useTranslation();
  const evolutionRankNameKey = useUserStore((state) => state.evolutionRankNameKey);
  const evolutionStarCount = useUserStore((state) => state.evolutionStarCount);
  const growthEvents = useUserStore((state) => state.growthEvents);
  const followedIds = useUserStore((state) => state.followedUserIds);
  const lifetimeTaskCompletes = useUserStore((state) => state.lifetimeTaskCompletes);
  const toggleFollowedUser = useUserStore((state) => state.toggleFollowedUser);

  const [refreshTick, setRefreshTick] = useState(0);
  const [hiddenRecommendedIds, setHiddenRecommendedIds] = useState<string[]>([]);
  const [refreshBannedIds, setRefreshBannedIds] = useState<string[]>([]);
  const [recommendedIds, setRecommendedIds] = useState<string[]>([]);
  const [celebratedIds, setCelebratedIds] = useState<string[]>([]);
  const [recentResults, setRecentResults] = useState<ResultCardRow[]>([]);
  const [recentAchievements, setRecentAchievements] = useState<AchievementRow[]>([]);
  const [recentNews, setRecentNews] = useState<NewsFeedItem[]>([]);

  const myScore = useMemo(
    () => rankScore(evolutionRankNameKey, evolutionStarCount),
    [evolutionRankNameKey, evolutionStarCount]
  );

  const selfUser = useMemo<SquareMockUser>(
    () => ({
      id: 'self',
      nickname: t('square.self_nickname'),
      avatarEmoji: '✨',
      avatarColor: '#FFE28A',
      rankNameKey: evolutionRankNameKey,
      starCount: evolutionStarCount,
    }),
    [evolutionRankNameKey, evolutionStarCount, t]
  );

  const leaderboard = useMemo(
    () =>
      buildSquareLeaderboard({
        selfUser,
        mockUsers: SQUARE_MOCK_USERS,
        followedIds,
        lifetimeTaskCompletes,
        regions: getRegionsConfig().REGIONS,
      }),
    [followedIds, lifetimeTaskCompletes, selfUser]
  );

  useFocusEffect(
    useCallback(() => {
      let alive = true;
      void Promise.all([
        listRecentResultCards(db, 4),
        listAchievements(db),
        listLatestNewsFeedItems(db, 8),
      ]).then(([cards, achievements, news]) => {
        if (!alive) return;
        setRecentResults(cards);
        setRecentAchievements(achievements.slice(0, 4));
        setRecentNews(news);
      });

      return () => {
        alive = false;
      };
    }, [db])
  );

  useEffect(() => {
    const baseExcluded = [...hiddenRecommendedIds, ...followedIds];
    const excluded =
      refreshBannedIds.length > 0 ? [...baseExcluded, ...refreshBannedIds] : baseExcluded;
    let picked = pickRecommendedUsers(SQUARE_MOCK_USERS, myScore, refreshTick, excluded, 5);

    if (picked.length === 0 && refreshBannedIds.length > 0) {
      picked = pickRecommendedUsers(SQUARE_MOCK_USERS, myScore, refreshTick, baseExcluded, 5);
      setRefreshBannedIds([]);
    }

    setRecommendedIds(picked.map((user) => user.id));
  }, [followedIds, hiddenRecommendedIds, myScore, refreshTick, refreshBannedIds]);

  const recommendedUsers = useMemo(
    () =>
      recommendedIds
        .map((id) => SQUARE_MOCK_USERS.find((user) => user.id === id))
        .filter(Boolean) as SquareMockUser[],
    [recommendedIds]
  );

  const messageRows = useMemo(() => {
    const byUser = new Map(SQUARE_MOCK_USERS.map((user) => [user.id, user]));
    const byTemplate = new Map(SQUARE_MESSAGE_TEMPLATES.map((tpl) => [tpl.id, tpl]));
    const localRows = toLocalSquareRows(
      buildLocalSquareFeedRows(recentResults, recentAchievements, recentNews, growthEvents),
      selfUser
    );
    const peerRows: SquareFeedRow[] = [];

    for (const msg of SQUARE_MOCK_MESSAGES) {
      const user = byUser.get(msg.userId);
      const template = byTemplate.get(msg.templateId);
      if (!user || !template) continue;

      const payload = SQUARE_MESSAGE_PAYLOADS[msg.id] ?? {};
      const templateText = i18n.resolvedLanguage?.startsWith('zh') ? template.zh : template.en;
      const rankText = t(`rank.${user.rankNameKey}` as never);
      peerRows.push({
        id: msg.id,
        source: 'peer',
        userId: msg.userId,
        createdAt: msg.createdAt,
        congratCount: msg.congratCount,
        user,
        content: renderTemplate(templateText, payload, rankText),
        rankDistance: Math.abs(rankScore(user.rankNameKey, user.starCount) - myScore),
        iconEmoji: template.iconEmoji,
      });
    }

    return [...localRows, ...peerRows].sort((left, right) => {
      if (left.rankDistance !== right.rankDistance) return left.rankDistance - right.rankDistance;
      return +new Date(right.createdAt) - +new Date(left.createdAt);
    });
  }, [
    growthEvents,
    i18n.resolvedLanguage,
    myScore,
    recentAchievements,
    recentNews,
    recentResults,
    selfUser,
    t,
  ]);

  const onDismissRecommended = useCallback((userId: string) => {
    setHiddenRecommendedIds((prev) => (prev.includes(userId) ? prev : [...prev, userId]));
    setRecommendedIds((prev) => prev.filter((id) => id !== userId));
  }, []);

  const onRefreshRecommended = useCallback(() => {
    setRefreshBannedIds((prev) => Array.from(new Set([...prev, ...recommendedIds])));
    setRefreshTick((value) => value + 1);
  }, [recommendedIds]);

  const onCelebrate = useCallback((messageId: string) => {
    setCelebratedIds((prev) => (prev.includes(messageId) ? prev : [...prev, messageId]));
  }, []);

  const openMessageTarget = useCallback(
    (row: SquareFeedRow) => {
      if (!row.actionTarget) return;

      if (row.actionTarget.kind === 'result') {
        router.push({
          pathname: '/result-detail/[cardId]' as never,
          params: { cardId: row.actionTarget.cardId },
        });
        return;
      }

      if (row.actionTarget.kind === 'achievement') {
        router.push({
          pathname: '/achievement-unlock/[achievementId]' as never,
          params: { achievementId: row.actionTarget.achievementId },
        });
        return;
      }

      router.push(row.actionTarget.pathname as never);
    },
    [router]
  );

  const selfVisibleInLeaderboard = leaderboard.rows.some((row) => row.isSelf);

  return (
    <TabScreenScaffold>
      <View style={styles.sectionHeaderRow}>
        <Text style={styles.sectionTitle}>{t('square.friends_title')}</Text>
        <Pressable
          style={styles.refreshBtn}
          onPressIn={() => void playUiTap()}
          onPress={onRefreshRecommended}>
          <Ionicons name="refresh" size={16} color={OckiTheme.color.outlineStrong} />
          <Text style={styles.refreshText}>{t('square.refresh')}</Text>
        </Pressable>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.friendRail}>
        {recommendedUsers.map((user, index) => {
          const isFollowed = followedIds.includes(user.id);
          return (
            <View key={user.id} style={[styles.friendCard, index % 2 ? styles.tiltB : styles.tiltA]}>
              <Pressable style={styles.closeBtn} onPress={() => onDismissRecommended(user.id)}>
                <Ionicons name="close" size={14} color={OckiTheme.color.outlineStrong} />
              </Pressable>
              <View style={styles.friendAvatar}>
                <OckiAvatar size={68} variant={avatarVariantFromId(user.id)} />
              </View>
              <Text numberOfLines={1} style={styles.friendName}>
                {user.nickname}
              </Text>
              <Text style={styles.friendRank}>
                {displayRankLabel(user.rankNameKey, user.starCount, i18n.resolvedLanguage || 'zh', t)}
              </Text>
              <Pressable
                style={[styles.followBtn, isFollowed && styles.followBtnOn]}
                onPressIn={() => void playUiTap()}
                onPress={() => toggleFollowedUser(user.id)}>
                <Text style={styles.followBtnText}>
                  {isFollowed ? t('square.following') : t('square.follow')}
                </Text>
              </Pressable>
            </View>
          );
        })}
      </ScrollView>

      <View style={styles.feedTitleRow}>
        <Text style={[styles.sectionTitle, styles.messageSectionTitle]}>{t('square.leaderboard_title')}</Text>
        <Pressable
          style={styles.linkPill}
          onPressIn={() => void playUiTap()}
          onPress={() => router.push('/world-map' as never)}>
          <Ionicons name="map-outline" size={14} color={OckiTheme.color.outlineStrong} />
          <Text style={styles.linkPillText}>{t('square.leaderboard_map')}</Text>
        </Pressable>
      </View>

      <OckiCard tone="white" style={styles.leaderboardCard}>
        <View style={styles.leaderboardHeroRow}>
          <View style={styles.leaderboardHeroText}>
            <Text style={styles.leaderboardBadge}>{t('square.leaderboard_badge')}</Text>
            <Text style={styles.leaderboardRegion}>{leaderboard.activeRegionName}</Text>
            <Text style={styles.leaderboardHint}>
              {leaderboard.nextRegionName
                ? t('square.leaderboard_hint_next', {
                    unlocked: leaderboard.unlockedRegionCount,
                    total: leaderboard.totalRegionCount,
                    region: leaderboard.nextRegionName,
                  })
                : t('square.leaderboard_hint_done', {
                    unlocked: leaderboard.unlockedRegionCount,
                    total: leaderboard.totalRegionCount,
                  })}
            </Text>
          </View>
          <View style={styles.leaderboardStatPill}>
            <Text style={styles.leaderboardStatValue}>#{leaderboard.selfRow.position}</Text>
            <Text style={styles.leaderboardStatLabel}>{t('square.leaderboard_my_rank')}</Text>
          </View>
        </View>

        <View style={styles.leaderboardList}>
          {leaderboard.rows.map((row) => (
            <View
              key={row.userId}
              style={[styles.leaderboardRow, row.isSelf && styles.leaderboardRowSelf]}>
              <View style={styles.leaderboardLeft}>
                <View
                  style={[
                    styles.leaderboardPlace,
                    row.position <= 3 && styles.leaderboardPlaceTop,
                  ]}>
                  <Text style={styles.leaderboardPlaceText}>{row.position}</Text>
                </View>
                <View style={styles.leaderboardAvatar}>
                  <OckiAvatar size={40} variant={avatarVariantFromId(row.userId)} />
                </View>
                <View style={styles.leaderboardTextWrap}>
                  <View style={styles.leaderboardNameRow}>
                    <Text numberOfLines={1} style={styles.leaderboardName}>
                      {row.nickname}
                    </Text>
                    {row.isSelf ? (
                      <View style={[styles.rowFlag, styles.rowFlagSelf]}>
                        <Text style={styles.rowFlagText}>{t('square.leaderboard_flag_self')}</Text>
                      </View>
                    ) : null}
                    {!row.isSelf && row.isFollowed ? (
                      <View style={[styles.rowFlag, styles.rowFlagFollowed]}>
                        <Text style={styles.rowFlagText}>{t('square.leaderboard_flag_following')}</Text>
                      </View>
                    ) : null}
                  </View>
                  <Text style={styles.leaderboardRank}>
                    {displayRankLabel(row.rankNameKey, row.starCount, i18n.resolvedLanguage || 'zh', t)}
                  </Text>
                </View>
              </View>
              <View style={styles.leaderboardScoreWrap}>
                <Text style={styles.leaderboardScore}>{row.score}</Text>
                <Text style={styles.leaderboardScoreLabel}>{t('square.leaderboard_score')}</Text>
              </View>
            </View>
          ))}
        </View>

        {!selfVisibleInLeaderboard ? (
          <View style={styles.selfSummaryCard}>
            <Text style={styles.selfSummaryTitle}>
              {t('square.leaderboard_summary_title', { position: leaderboard.selfRow.position })}
            </Text>
            <Text style={styles.selfSummaryBody}>
              {leaderboard.gapToNext === null
                ? t('square.leaderboard_summary_done')
                : t('square.leaderboard_summary_gap', { score: leaderboard.gapToNext })}
            </Text>
          </View>
        ) : null}
      </OckiCard>

      <View style={styles.feedTitleRow}>
        <Text style={[styles.sectionTitle, styles.messageSectionTitle]}>
          {t('square.message_center_title')}
        </Text>
        <View style={styles.feedHintPill}>
          <Text style={styles.feedHintText}>{t('square.feed_hint')}</Text>
        </View>
      </View>

      <View style={styles.messageList}>
        {messageRows.map((row, index) => {
          const celebrated = celebratedIds.includes(row.id);
          const displayCongrats = row.congratCount + (celebrated ? 1 : 0);

          return (
            <View
              key={row.id}
              style={[
                styles.messageCard,
                index % 2 ? styles.msgTiltA : styles.msgTiltB,
                row.source !== 'peer' && styles.messageCardSelf,
              ]}>
              <View style={styles.messageTopRow}>
                <View style={styles.messageAvatar}>
                  <OckiAvatar size={46} variant={avatarVariantFromId(row.userId)} />
                </View>
                <View style={styles.messageHeaderTextWrap}>
                  <Text style={styles.messageName}>{row.user.nickname}</Text>
                  <Text style={styles.messageMeta}>
                    {displayRankLabel(
                      row.user.rankNameKey,
                      row.user.starCount,
                      i18n.resolvedLanguage || 'zh',
                      t
                    )}{' '}
                    · {relativeTime(row.createdAt, i18n.resolvedLanguage || 'zh')}
                  </Text>
                </View>
                <View style={styles.messageIconWrap}>
                  <Text style={styles.messageIconEmoji}>{row.iconEmoji}</Text>
                </View>
              </View>

              <Text style={styles.messageContent}>{row.content}</Text>

              <View style={styles.messageBottomRow}>
                <View style={styles.messageActions}>
                  <Pressable
                    style={[styles.congratsBtn, celebrated && styles.congratsBtnOn]}
                    onPressIn={() => void playUiTap()}
                    onPress={() => onCelebrate(row.id)}>
                    <Text style={styles.congratsBtnText}>
                      {celebrated ? t('square.congrats_done') : t('square.congrats')}
                    </Text>
                  </Pressable>
                  {row.actionLabel ? (
                    <Pressable
                      style={styles.detailBtn}
                      onPressIn={() => void playUiTap()}
                      onPress={() => openMessageTarget(row)}>
                      <Text style={styles.detailBtnText}>{row.actionLabel}</Text>
                    </Pressable>
                  ) : null}
                </View>
                <View style={styles.countWrap}>
                  <Text style={styles.countEmoji}>🎉</Text>
                  <Text style={styles.countText}>{displayCongrats}</Text>
                </View>
              </View>
            </View>
          );
        })}
      </View>
    </TabScreenScaffold>
  );
}

const styles = StyleSheet.create({
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 28,
    lineHeight: 32,
    fontWeight: '800',
    color: OckiTheme.color.outlineStrong,
  },
  refreshBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    borderRadius: 14,
    backgroundColor: '#FFF0AA',
    paddingHorizontal: 10,
    paddingVertical: 6,
    shadowColor: '#18213E',
    shadowOpacity: 0.3,
    shadowRadius: 0,
    shadowOffset: { width: 2, height: 4 },
    elevation: 6,
    transform: [{ rotate: '1deg' }],
  },
  refreshText: {
    fontSize: 14,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  friendRail: {
    gap: 12,
    paddingBottom: 10,
    marginBottom: 16,
  },
  friendCard: {
    width: 158,
    borderWidth: 4,
    borderColor: OckiTheme.color.outlineStrong,
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingTop: 12,
    paddingBottom: 12,
    shadowColor: '#111A38',
    shadowOpacity: 0.38,
    shadowRadius: 0,
    shadowOffset: { width: 3, height: 5 },
    elevation: 7,
    position: 'relative',
  },
  tiltA: { transform: [{ rotate: '-1.2deg' }] },
  tiltB: { transform: [{ rotate: '0.8deg' }] },
  closeBtn: {
    position: 'absolute',
    right: 8,
    top: 8,
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  friendAvatar: {
    width: 68,
    height: 68,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  friendName: {
    marginTop: 10,
    fontSize: 16,
    lineHeight: 20,
    fontWeight: '700',
    color: OckiTheme.color.outlineStrong,
    width: '100%',
    textAlign: 'center',
  },
  friendRank: {
    marginTop: 4,
    fontSize: 12,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
  },
  followBtn: {
    marginTop: 10,
    width: '100%',
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    borderRadius: 999,
    backgroundColor: '#5A3BFF',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 40,
  },
  followBtnOn: {
    backgroundColor: '#8A8F9F',
  },
  followBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  feedTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 12,
  },
  linkPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  linkPillText: {
    fontSize: 12,
    fontWeight: '800',
    color: OckiTheme.color.outlineStrong,
  },
  leaderboardCard: {
    marginBottom: 18,
    gap: 14,
  },
  leaderboardHeroRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  leaderboardHeroText: {
    flex: 1,
  },
  leaderboardBadge: {
    fontSize: 12,
    fontWeight: '900',
    color: '#4F63D7',
  },
  leaderboardRegion: {
    marginTop: 4,
    fontSize: 28,
    lineHeight: 32,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  leaderboardHint: {
    marginTop: 4,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
  },
  leaderboardStatPill: {
    minWidth: 92,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    borderRadius: 18,
    backgroundColor: '#FFF6CF',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  leaderboardStatValue: {
    fontSize: 24,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  leaderboardStatLabel: {
    marginTop: 2,
    fontSize: 12,
    fontWeight: '800',
    color: OckiTheme.color.outlineStrong,
  },
  leaderboardList: {
    gap: 10,
  },
  leaderboardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  leaderboardRowSelf: {
    backgroundColor: '#FFF7D9',
  },
  leaderboardLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  leaderboardPlace: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#EFF1FA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  leaderboardPlaceTop: {
    backgroundColor: '#FFE68B',
  },
  leaderboardPlaceText: {
    fontSize: 14,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  leaderboardAvatar: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  leaderboardTextWrap: {
    flex: 1,
  },
  leaderboardNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  leaderboardName: {
    flexShrink: 1,
    fontSize: 16,
    fontWeight: '800',
    color: OckiTheme.color.outlineStrong,
  },
  rowFlag: {
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  rowFlagSelf: {
    backgroundColor: '#FFE68B',
  },
  rowFlagFollowed: {
    backgroundColor: '#D8F4FF',
  },
  rowFlagText: {
    fontSize: 10,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  leaderboardRank: {
    marginTop: 4,
    fontSize: 12,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
  },
  leaderboardScoreWrap: {
    alignItems: 'flex-end',
  },
  leaderboardScore: {
    fontSize: 20,
    fontWeight: '900',
    color: '#3556FF',
  },
  leaderboardScoreLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: OckiTheme.color.textSecondary,
  },
  selfSummaryCard: {
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    borderRadius: 18,
    backgroundColor: '#F5EDFF',
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 4,
  },
  selfSummaryTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: OckiTheme.color.outlineStrong,
  },
  selfSummaryBody: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
  },
  feedHintPill: {
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    borderRadius: 999,
    backgroundColor: '#FFF7D9',
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  feedHintText: {
    fontSize: 12,
    fontWeight: '800',
    color: OckiTheme.color.outlineStrong,
  },
  messageSectionTitle: {
    marginBottom: 0,
  },
  messageList: {
    gap: 12,
    paddingBottom: 24,
  },
  messageCard: {
    borderWidth: 4,
    borderColor: OckiTheme.color.outlineStrong,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingTop: 12,
    paddingBottom: 12,
    shadowColor: '#0F1834',
    shadowOpacity: 0.34,
    shadowRadius: 0,
    shadowOffset: { width: 3, height: 5 },
    elevation: 7,
  },
  messageCardSelf: {
    backgroundColor: '#FFF7D9',
  },
  msgTiltA: { transform: [{ rotate: '-0.6deg' }] },
  msgTiltB: { transform: [{ rotate: '0.5deg' }] },
  messageTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  messageAvatar: {
    width: 46,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
  },
  messageHeaderTextWrap: {
    flex: 1,
  },
  messageName: {
    fontSize: 16,
    fontWeight: '700',
    color: OckiTheme.color.outlineStrong,
  },
  messageMeta: {
    marginTop: 2,
    fontSize: 12,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
  },
  messageIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF4BE',
  },
  messageIconEmoji: {
    fontSize: 22,
  },
  messageContent: {
    marginTop: 10,
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '600',
    color: OckiTheme.color.outlineStrong,
  },
  messageBottomRow: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  messageActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  congratsBtn: {
    borderWidth: 3,
    borderColor: '#7ED0FF',
    borderRadius: 14,
    paddingHorizontal: 16,
    minHeight: 42,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EAF9FF',
  },
  congratsBtnOn: {
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#EEE9FF',
  },
  congratsBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#20AFFF',
  },
  detailBtn: {
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    borderRadius: 14,
    paddingHorizontal: 14,
    minHeight: 42,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  detailBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: OckiTheme.color.outlineStrong,
  },
  countWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 2,
    borderColor: '#E0E0E0',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: '#FFFFFF',
  },
  countEmoji: {
    fontSize: 15,
  },
  countText: {
    fontSize: 22,
    lineHeight: 24,
    fontWeight: '800',
    color: '#8B8B8B',
  },
});
