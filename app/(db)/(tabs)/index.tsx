import Ionicons from '@expo/vector-icons/Ionicons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Image as RNImage, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { OckiCard } from '@/components/ui/OckiCard';
import { OckiIcon, type OckiIconName } from '@/components/ui/OckiIcon';
import { MotionAttention, MotionPressable, MotionReveal } from '@/components/ui/OckiMotion';
import { TabScreenScaffold } from '@/components/ui/TabScreenScaffold';
import { OckiTheme } from '@/constants/OckiTheme';
import { logEvent } from '@/lib/analytics/telemetry';
import { playNewsFeedEvent } from '@/lib/audio/uiEvents';
import { playUiTap } from '@/lib/audio/uiFeedback';
import { getEconomyConfig, getRegionsConfig } from '@/lib/config/appConfig';
import { getTaskByIdOrFallback } from '@/lib/data/tasks/registry';
import { countUnclaimedAchievements } from '@/lib/db/achievementRepository';
import { insertGemTransaction } from '@/lib/db/gemTransactionRepository';
import {
  countUnreadNewsFeedItems,
  listLatestNewsFeedItems,
  type NewsFeedItem,
} from '@/lib/db/newsFeedRepository';
import { listNpcThreads } from '@/lib/db/npcThreadRepository';
import { refreshCost } from '@/lib/domain/gems';
import { canStartTaskForRegion } from '@/lib/domain/taskAccess';
import { getRegionLabel } from '@/lib/regions/regionPresentation';
import type { RailSlot } from '@/lib/tasks/distribution';
import { useEnergyStore } from '@/lib/stores/energyStore';
import { useUserStore } from '@/lib/stores/userStore';
import { useRef } from 'react';

function PinnedMapCard({
  highlighted = false,
  freshLabel,
}: {
  highlighted?: boolean;
  freshLabel: string;
}) {
  return (
    <MotionAttention active amplitude={highlighted ? 5 : 2} scaleTo={1.01} delayMs={highlighted ? 700 : 1800}>
      <View
        style={[
          styles.mapCardWrap,
          highlighted && styles.mapCardWrapHighlighted,
          { transform: [{ rotate: '-5deg' }] },
        ]}>
        {highlighted ? (
          <View style={styles.mapFreshBadge}>
            <Ionicons name="sparkles" size={12} color={OckiTheme.color.outlineStrong} />
            <Text style={styles.mapFreshBadgeText}>{freshLabel}</Text>
          </View>
        ) : null}
        <RNImage source={require('../../../assets/images/ocki-map-mini.png')} style={styles.mapCardImage} resizeMode="contain" />
      </View>
    </MotionAttention>
  );
}

type MissionType = 'mainline' | 'daily' | 'story';

function AbilityRewardIcons({ missionType }: { missionType: MissionType }) {
  const abilities: OckiIconName[] = missionType === 'mainline' ? ['judgment', 'questioning', 'autonomy'] : ['creativity', 'perception', 'collaboration'];
  return (
        <View style={styles.rewardIconRow}>
      {abilities.map((ability) => (
        <View key={ability} style={styles.rewardIconSquare}>
          <OckiIcon name={ability} />
        </View>
      ))}
    </View>

  );
}

function MissionCard({
  title,
  missionType,
  typeLabel,
  region,
  difficultyBadge,
  cta,
  duration,
  rewardLabel,
  done,
  tone,
  quirky,
  onPress,
}: {
  title: string;
  missionType: MissionType;
  typeLabel: string;
  region: string;
  difficultyBadge?: string;
  cta: string;
  duration: string;
  rewardLabel: string;
  done?: boolean;
  tone: 'yellow' | 'lavender';
  quirky: 'left' | 'right';
  onPress: () => void;
}) {
  const isMainline = missionType === 'mainline';
  return (
    <OckiCard
      tone={tone}
      style={[
        styles.missionCard,
        isMainline ? styles.missionCardMainline : styles.missionCardDaily,
        quirky === 'left' ? styles.missionCardLeft : styles.missionCardRight,
      ]}>
      <View style={[styles.missionTypeTag, isMainline ? styles.missionTypeTagMainline : styles.missionTypeTagDaily]}>
        <Ionicons name={isMainline ? 'star' : 'shield'} size={10} color={OckiTheme.color.outlineStrong} />
        <Text style={styles.missionTypeText}>{typeLabel}</Text>
      </View>
      <View style={styles.missionTopRow}>
        <View style={styles.regionPill}>
          <Ionicons name="location" size={12} color={OckiTheme.color.outlineStrong} />
          <Text style={styles.regionText}>{region}</Text>
        </View>
        <View style={styles.missionMetaWrap}>
          {difficultyBadge ? (
            <View style={styles.difficultyPill}>
              <Ionicons name="sparkles-outline" size={11} color={OckiTheme.color.outlineStrong} />
              <Text style={styles.difficultyPillText}>{difficultyBadge}</Text>
            </View>
          ) : null}
          <Text style={[styles.durationText, isMainline ? styles.durationTextMainline : styles.durationTextDaily]}>{duration}</Text>
        </View>
      </View>
      <Text style={styles.missionTitle} numberOfLines={3}>
        {title}
      </Text>
      <View style={styles.missionDivider} />
      <View style={styles.missionRewardRow}>
        <Text style={styles.rewardLabel}>{rewardLabel}</Text>
        <AbilityRewardIcons missionType={missionType} />
      </View>
      <View style={styles.missionBottomRow}>
        <MotionPressable
          style={[styles.missionButton, done && styles.missionButtonDone]}
          onPressIn={() => void playUiTap()}
          onPress={onPress}>
          <Text style={styles.missionButtonText}>{cta}</Text>
        </MotionPressable>
      </View>
    </OckiCard>
  );
}

function TimedEventCard({
  title,
  body,
  rewardValue,
  done,
  state,
  showDoubleBanner,
  doubleBannerText,
  claimText,
  rewardPrefix,
  quirky,
}: {
  title: string;
  body: string;
  rewardValue: number;
  done: boolean;
  state: 'active' | 'done' | 'locked';
  showDoubleBanner?: boolean;
  doubleBannerText?: string;
  claimText: string;
  rewardPrefix: string;
  quirky: 'top' | 'bottom';
}) {
  return (
    <View style={[styles.eventCard, state === 'done' ? styles.eventCardDone : state === 'locked' ? styles.eventCardLocked : styles.eventCardActive, quirky === 'top' ? styles.eventCardTop : styles.eventCardBottom]}>
      <View style={[styles.eventIconWrap, state === 'done' ? styles.eventIconWrapDone : state === 'locked' ? styles.eventIconWrapLocked : styles.eventIconWrapPending]}>
        <Ionicons name={state === 'done' ? 'checkmark' : state === 'locked' ? 'time-outline' : 'star'} size={24} color={OckiTheme.color.outlineStrong} />
      </View>
      <View style={styles.eventCopy}>
        <View style={styles.eventTitleRow}>
          <Text style={styles.eventTitle}>{title}</Text>
          {showDoubleBanner ? (
            <View style={styles.doubleBanner}>
              <Text style={styles.doubleBannerText}>{doubleBannerText}</Text>
            </View>
          ) : null}
        </View>
        <Text style={styles.eventBody} numberOfLines={1}>
          {body}
        </Text>
        <View style={styles.eventRewardRow}>
          <Text style={styles.eventRewardPrefix}>{rewardPrefix}{rewardValue}</Text>
          <OckiIcon name="gem" size={15} />
        </View>
      </View>
      <MotionAttention active={done} amplitude={5} scaleTo={1.03} delayMs={220}>
        <View style={[styles.claimButton, !done && styles.claimButtonDisabled, done && styles.claimButtonGlow]}>
          <Text style={[styles.claimButtonText, !done && styles.claimButtonTextDisabled]}>{claimText}</Text>
        </View>
      </MotionAttention>
    </View>
  );
}

export default function HomeTab() {
  const { t } = useTranslation();
  const router = useRouter();
  const db = useSQLiteContext();
  const tickRecovery = useEnergyStore((s) => s.tickRecovery);
  const spendForTask = useEnergyStore((s) => s.spendForTask);
  const dailyBundle = useUserStore((s) => s.dailyBundle);
  const distributionStage = useUserStore((s) => s.distributionStage);
  const ensureDailyBundle = useUserStore((s) => s.ensureDailyBundle);
  const taskRailSlots = useUserStore((s) => s.taskRailSlots);
  const syncStructuredTaskRail = useUserStore((s) => s.syncStructuredTaskRail);
  const syncStreakForCalendarDay = useUserStore((s) => s.syncStreakForCalendarDay);
  const pendingStreakBroken = useUserStore((s) => s.pendingStreakBroken);
  const firstGrowthGuided = useUserStore((s) => s.firstGrowthGuided);
  const dailyGuidedCompleted = useUserStore((s) => s.dailyGuidedCompleted);
  const firstRankAnimationSeen = useUserStore((s) => s.firstRankAnimationSeen);
  const refreshDailyTasksWithGems = useUserStore((s) => s.refreshDailyTasksWithGems);
  const lifetimeTaskCompletes = useUserStore((s) => s.lifetimeTaskCompletes);
  const [latestNews, setLatestNews] = useState<NewsFeedItem | null>(null);
  const [unreadNewsCount, setUnreadNewsCount] = useState(0);
  const [unreadThreadCount, setUnreadThreadCount] = useState(0);
  const [unclaimedAchievementCount, setUnclaimedAchievementCount] = useState(0);
  const lastPlayedNewsId = useRef<string | null>(null);

  useEffect(() => {
    tickRecovery();
  }, [tickRecovery]);

  useEffect(() => {
    ensureDailyBundle();
  }, [ensureDailyBundle]);

  useEffect(() => {
    syncStructuredTaskRail();
  }, [syncStructuredTaskRail]);

  useEffect(() => {
    syncStreakForCalendarDay();
  }, [syncStreakForCalendarDay]);

  const refreshWorldSignals = useCallback(() => {
    let alive = true;
    void Promise.all([
      listLatestNewsFeedItems(db, 1),
      listNpcThreads(db),
      countUnclaimedAchievements(db),
      countUnreadNewsFeedItems(db),
    ])
      .then(([items, threads, achievementCount, unreadNews]) => {
        if (!alive) return;
        setLatestNews(items[0] ?? null);
        setUnreadNewsCount(unreadNews);
        setUnreadThreadCount(
          threads.reduce((sum, thread) => sum + thread.unread_count, 0)
        );
        setUnclaimedAchievementCount(achievementCount);
      })
      .catch(() => {
        if (!alive) return;
        setLatestNews(null);
        setUnreadNewsCount(0);
        setUnreadThreadCount(0);
        setUnclaimedAchievementCount(0);
      });
    return () => {
      alive = false;
    };
  }, [db]);

  useFocusEffect(
    useCallback(() => {
      return refreshWorldSignals();
    }, [refreshWorldSignals, lifetimeTaskCompletes, taskRailSlots])
  );

  useEffect(() => {
    if (!latestNews || unreadNewsCount <= 0) return;
    if (lastPlayedNewsId.current === latestNews.news_id) return;
    lastPlayedNewsId.current = latestNews.news_id;
    void playNewsFeedEvent(latestNews.category);
  }, [latestNews, unreadNewsCount]);

  const economy = getEconomyConfig();
  const regions = getRegionsConfig().REGIONS;
  const cost = economy.ENERGY_COST_PER_TASK;
  const regionNameMap = Object.fromEntries(
    regions.map((region) => [
      region.region_id,
      getRegionLabel(region.region_id, region.short_name ?? region.name ?? region.region_id),
    ])
  );

  const startTask = (role: 'main' | 'sub') => {
    if (!dailyBundle) return;
    const taskId = role === 'main' ? dailyBundle.mainTaskId : dailyBundle.subTaskId;
    const taskDef = getTaskByIdOrFallback(taskId);
    if (role === 'main' && dailyBundle.mainDone) return;
    if (role === 'sub' && dailyBundle.subDone) return;
    const access = canStartTaskForRegion(regions, taskDef.region_id, lifetimeTaskCompletes);
    if (!access.ok) {
      router.push({ pathname: '/region-locked', params: { regionId: access.region_id, required: String(access.required) } });
      return;
    }
    if (!spendForTask(cost)) {
      router.push('/energy-low');
      return;
    }
    router.push({ pathname: '/demo-task', params: { taskId, role } });
  };

  const startStructuredTask = (slot: RailSlot) => {
    const taskDef = getTaskByIdOrFallback(slot.task_id);
    const access = canStartTaskForRegion(regions, taskDef.region_id, lifetimeTaskCompletes);
    if (!access.ok) {
      router.push({
        pathname: '/region-locked',
        params: { regionId: access.region_id, required: String(access.required) },
      });
      return;
    }
    if (!spendForTask(cost)) {
      router.push('/energy-low');
      return;
    }
    router.push({
      pathname: '/demo-task',
      params: {
        taskId: slot.task_id,
        role: slot.slot_kind === 'mainline' ? 'main' : 'sub',
      },
    });
  };

  const onRefreshDaily = () => {
    const state = useUserStore.getState();
    const refreshPrice = refreshCost(economy.REFRESH_COST_SEQUENCE, state.dailyRefreshCount);
    const result = refreshDailyTasksWithGems(new Date());
    if (result === 'ok') {
      logEvent('daily_refresh', { cost: refreshPrice });
      void insertGemTransaction(db, { amount: -refreshPrice, type: 'spend', source: 'daily_refresh' });
    } else if (result === 'no_gems') {
      router.push('/refresh-blocked');
    }
  };

  if (!dailyBundle) {
    return <TabScreenScaffold scroll={false}><View style={styles.loadingWrap} /></TabScreenScaffold>;
  }

  const mainTask = getTaskByIdOrFallback(dailyBundle.mainTaskId);
  const subTask = getTaskByIdOrFallback(dailyBundle.subTaskId);
  const structuredSlots = taskRailSlots.filter((slot) => !slot.locked);
  const hasStructuredRail = structuredSlots.length > 0;
  const showGrowthHoldCard =
    distributionStage === 'fixed_first_batch' &&
    !hasStructuredRail &&
    (firstGrowthGuided ? !dailyGuidedCompleted || !firstRankAnimationSeen : false);
  const heroSlot = hasStructuredRail ? structuredSlots[0]! : null;
  const allDone = hasStructuredRail ? false : dailyBundle.mainDone && dailyBundle.subDone;
  const pendingCount = hasStructuredRail
    ? structuredSlots.length
    : Number(!dailyBundle.mainDone) + Number(!dailyBundle.subDone);
  const completedCount = Number(dailyBundle.mainDone) + Number(dailyBundle.subDone);
  const isWeekend = [0, 6].includes(new Date().getDay());
  const dailyEventDone = completedCount >= 1;
  const weekendEventDone = isWeekend && completedCount >= 2;
  const dailyEventRewardValue = 20;
  const weekendEventRewardValue = dailyEventRewardValue * 2;
  const latestNewsFollowupRoute = latestNews
    ? latestNews.category === 'region_unlock'
      ? '/world-map'
      : latestNews.category === 'achievement_unlock'
        ? '/achievements'
        : latestNews.category === 'player_highlight'
          ? '/tasks'
          : '/communications'
    : '/today-briefing';
  const latestNewsFollowupLabel = latestNews
    ? latestNews.category === 'region_unlock'
      ? t('home.follow_map')
      : latestNews.category === 'achievement_unlock'
        ? unclaimedAchievementCount > 0
          ? t('home.follow_achievement_count', { count: unclaimedAchievementCount })
          : t('home.follow_achievement')
        : latestNews.category === 'player_highlight'
          ? t('home.follow_result')
          : unreadThreadCount > 0
            ? t('home.follow_thread_count', { count: unreadThreadCount })
            : t('home.follow_communications')
    : t('home.follow_briefing');
  const latestNewsFollowupIcon = latestNews
    ? latestNews.category === 'region_unlock'
      ? 'map-outline'
      : latestNews.category === 'achievement_unlock'
        ? 'ribbon-outline'
        : latestNews.category === 'player_highlight'
          ? 'sparkles-outline'
          : 'mail-outline'
    : 'newspaper-outline';

  return (
    <TabScreenScaffold>
      {pendingStreakBroken ? (
        <MotionPressable onPressIn={() => void playUiTap()} onPress={() => router.push('/streak-broken')}>
          <OckiCard tone="warm" style={styles.bannerCard}>
            <View style={styles.bannerIconWrap}>
              <Ionicons name="flame-outline" size={18} color={OckiTheme.color.outlineStrong} />
            </View>
            <View style={styles.bannerTextWrap}>
              <Text style={styles.bannerTitle}>{t('home.streak_banner_title')}</Text>
              <Text style={styles.bannerBody}>{t('home.streak_broken_banner')}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={OckiTheme.color.outlineStrong} />
          </OckiCard>
        </MotionPressable>
      ) : null}

      <OckiCard tone="white" style={styles.heroCard}>
        <View style={styles.heroContent}>
          <View style={styles.heroTopRow}>
            <View style={styles.heroCopy}>
              <Text style={styles.heroBadge}>{t('home.hero_badge')}</Text>
              <Text style={styles.heroTitleTop}>{t('home.hero_title_top')}</Text>
              <Text style={styles.heroTitleBottom}>{t('home.hero_title_bottom')}</Text>
            </View>
            <PinnedMapCard
              highlighted={latestNews?.category === 'region_unlock'}
              freshLabel={t('home.map_new')}
            />
          </View>
          <MotionAttention active amplitude={4} scaleTo={1.01} delayMs={900}>
            <MotionPressable
              style={styles.heroButton}
              onPressIn={() => void playUiTap()}
              onPress={
                heroSlot
                  ? () => startStructuredTask(heroSlot)
                  : allDone
                    ? onRefreshDaily
                    : dailyBundle.mainDone
                      ? () => startTask('sub')
                      : () => startTask('main')
              }>
              <View style={styles.heroButtonInner}>
                <Text style={styles.heroButtonText}>
                  {heroSlot
                    ? heroSlot.slot_kind === 'onboarding'
                      ? t('home.cta_finish_task')
                      : t('home.ctaStart')
                    : t('home.ctaStart')}
                </Text>
                <View style={styles.heroButtonIconWrap}>
                  <Ionicons name="navigate" size={18} color="#34D957" style={{ transform: [{ rotate: '45deg' }] }} />
                </View>
              </View>
            </MotionPressable>
          </MotionAttention>
        </View>
      </OckiCard>

      {latestNews ? (
        <MotionAttention active={unreadNewsCount > 0 || latestNews.category === 'region_unlock'}>
          <OckiCard
            tone={latestNews.category === 'region_unlock' ? 'yellow' : 'mint'}
            style={styles.newsCard}>
            <View style={styles.newsHeader}>
              <Text style={styles.newsBadge}>{t('home.follow_briefing_badge')}</Text>
              <Ionicons
                name={latestNews.category === 'region_unlock' ? 'map-outline' : 'newspaper-outline'}
                size={18}
                color={OckiTheme.color.outlineStrong}
              />
            </View>
            <Text style={styles.newsTitle}>{latestNews.title}</Text>
            <Text style={styles.newsBody}>{latestNews.body}</Text>
            <View style={styles.feedbackRow}>
              <MotionPressable
                style={styles.feedbackPill}
                onPressIn={() => void playUiTap()}
                onPress={() => router.push('/today-briefing' as never)}>
                <Ionicons name="newspaper-outline" size={14} color={OckiTheme.color.outlineStrong} />
                <Text style={styles.feedbackPillText}>
                  {unreadNewsCount > 0
                    ? t('home.follow_briefing_count', { count: unreadNewsCount })
                    : t('home.follow_briefing')}
                </Text>
              </MotionPressable>
              <MotionPressable
                style={styles.feedbackPill}
                onPressIn={() => void playUiTap()}
                onPress={() => router.push(latestNewsFollowupRoute as never)}>
                <Ionicons
                  name={latestNewsFollowupIcon as keyof typeof Ionicons.glyphMap}
                  size={14}
                  color={OckiTheme.color.outlineStrong}
                />
                <Text style={styles.feedbackPillText}>{latestNewsFollowupLabel}</Text>
              </MotionPressable>
              <MotionPressable
                style={styles.feedbackPill}
                onPressIn={() => void playUiTap()}
                onPress={() => router.push('/achievements' as never)}>
                <Ionicons name="ribbon-outline" size={14} color={OckiTheme.color.outlineStrong} />
                <Text style={styles.feedbackPillText}>
                  {unclaimedAchievementCount > 0
                    ? t('home.follow_achievement_count', { count: unclaimedAchievementCount })
                    : t('home.follow_achievement')}
                </Text>
              </MotionPressable>
            </View>
          </OckiCard>
        </MotionAttention>
      ) : null}

      {showGrowthHoldCard ? (
        <MotionAttention active>
          <OckiCard tone="yellow" style={styles.holdCard}>
            <View style={styles.holdCardHeader}>
              <Ionicons name="sparkles-outline" size={18} color={OckiTheme.color.outlineStrong} />
              <Text style={styles.holdCardTitle}>{t('home.hold_title')}</Text>
            </View>
            <Text style={styles.holdCardBody}>
              {!dailyGuidedCompleted
                ? t('home.hold_body_growth')
                : t('home.hold_body_rank')}
            </Text>
            <MotionPressable
              style={styles.holdCardButton}
              onPressIn={() => void playUiTap()}
              onPress={() => router.push('/(db)/(tabs)/growth' as never)}>
              <Text style={styles.holdCardButtonText}>{t('home.hold_cta')}</Text>
            </MotionPressable>
          </OckiCard>
        </MotionAttention>
      ) : null}

      <View style={styles.sectionHeader}>
        <View>
          <Text style={styles.sectionTitle}>{t('home.section_world_commissions')}</Text>
          <Text style={styles.sectionHint}>{t('home.section_world_commissions_hint', { count: pendingCount })}</Text>
        </View>
        <MotionPressable style={styles.overviewButton} onPressIn={() => void playUiTap()} onPress={() => router.push('/world-map' as never)}>
          <Text style={styles.overviewButtonText}>{t('home.overview_map')}</Text>
        </MotionPressable>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.missionRail}>
        {hasStructuredRail
          ? structuredSlots.map((slot, index) => {
              const task = getTaskByIdOrFallback(slot.task_id);
              const missionType = slot.slot_kind === 'mainline' ? 'mainline' : 'daily';
              const typeLabel =
                slot.slot_kind === 'onboarding'
                  ? t('home.onboarding_tag')
                  : slot.slot_kind === 'mainline'
                    ? t('home.primary_tag')
                    : t('home.side_tag');
              const duration =
                task.countdown_hours != null
                  ? `${task.countdown_hours}h`
                  : missionType === 'mainline'
                    ? t('home.duration_main')
                    : t('home.duration_side');
              return (
                <MotionReveal key={slot.slot_id} delayMs={index * 90} distance={14}>
                  <MissionCard
                    title={task.title}
                    missionType={missionType}
                    typeLabel={typeLabel}
                    region={regionNameMap[task.region_id] ?? task.region_id}
                    difficultyBadge={slot.resolved_difficulty_badge ?? task.ui_difficulty_badge}
                    cta={slot.slot_kind === 'onboarding' ? t('home.cta_finish_task') : t('home.ctaStart')}
                    duration={duration}
                    rewardLabel={t('home.reward_preview')}
                    tone={index % 2 === 0 ? 'yellow' : 'lavender'}
                    quirky={index % 2 === 0 ? 'left' : 'right'}
                    onPress={() => startStructuredTask(slot)}
                  />
                </MotionReveal>
              );
            })
          : (
            <>
              <MotionReveal delayMs={0} distance={14}>
                <MissionCard
                  title={mainTask.title}
                  missionType="mainline"
                  typeLabel={t('home.primary_tag')}
                  region={regionNameMap[mainTask.region_id] ?? mainTask.region_id}
                  difficultyBadge={mainTask.ui_difficulty_badge}
                  cta={dailyBundle.mainDone ? t('home.done_today') : t('home.cta_continue')}
                  duration={t('home.duration_main')}
                  rewardLabel={t('home.reward_preview')}
                  done={dailyBundle.mainDone}
                  tone="yellow"
                  quirky="left"
                  onPress={() => startTask('main')}
                />
              </MotionReveal>
              <MotionReveal delayMs={90} distance={14}>
                <MissionCard
                  title={subTask.title}
                  missionType="daily"
                  typeLabel={t('home.side_tag')}
                  region={regionNameMap[subTask.region_id] ?? subTask.region_id}
                  difficultyBadge={subTask.ui_difficulty_badge}
                  cta={dailyBundle.subDone ? t('home.done_today') : t('home.cta_explore')}
                  duration={t('home.duration_side')}
                  rewardLabel={t('home.reward_preview')}
                  done={dailyBundle.subDone}
                  tone="lavender"
                  quirky="right"
                  onPress={() => startTask('sub')}
                />
              </MotionReveal>
            </>
          )}
      </ScrollView>


      <View style={styles.sectionHeader}>
        <View>
          <Text style={styles.sectionTitle}>{t('home.section_activities')}</Text>
        </View>
      </View>

      <View style={styles.eventStack}>
        <MotionReveal delayMs={0} distance={12}>
          <TimedEventCard
            title={t('home.daily_title')}
            body={dailyEventDone ? t('home.daily_done_body') : t('home.daily_body')}
            rewardValue={dailyEventRewardValue}
            done={dailyEventDone}
            state={dailyEventDone ? 'done' : 'active'}
            claimText={t('home.event_claim')}
            rewardPrefix={t('home.event_reward_prefix')}
            quirky="top"
          />
        </MotionReveal>
        <MotionReveal delayMs={90} distance={12}>
          <TimedEventCard
            title={t('home.weekend_title')}
            body={weekendEventDone ? t('home.weekend_body_done') : isWeekend ? t('home.weekend_body') : t('home.weekend_body_closed')}
            rewardValue={weekendEventRewardValue}
            done={weekendEventDone}
            state={weekendEventDone ? 'done' : isWeekend ? 'active' : 'locked'}
            showDoubleBanner
            doubleBannerText={t('home.event_double_bonus')}
            claimText={t('home.event_claim')}
            rewardPrefix={t('home.event_reward_prefix')}
            quirky="bottom"
          />
        </MotionReveal>
      </View>
    </TabScreenScaffold>
  );
}

const styles = StyleSheet.create({
  loadingWrap: { flex: 1 },
  bannerCard: {
    marginBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  bannerIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: OckiTheme.color.surfaceYellow,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
  },
  bannerTextWrap: { flex: 1 },
  bannerTitle: { fontSize: 14, fontWeight: '900', color: OckiTheme.color.outlineStrong },
  bannerBody: { marginTop: 2, fontSize: 12, color: OckiTheme.color.textSecondary, fontWeight: '700' },
  heroCard: {
    marginBottom: 14,
    overflow: 'hidden',
    borderRadius: 24,
    borderWidth: 4,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FEFDF8',
    paddingTop: 12,
    paddingBottom: 12,
  },
  newsCard: {
    marginBottom: 14,
    gap: 8,
  },
  holdCard: {
    marginBottom: 14,
    gap: 10,
  },
  holdCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  holdCardTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  holdCardBody: {
    fontSize: 13,
    lineHeight: 20,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
  },
  holdCardButton: {
    alignSelf: 'flex-start',
    minHeight: 40,
    paddingHorizontal: 14,
    borderRadius: 18,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  holdCardButtonText: {
    fontSize: 13,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  newsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  newsBadge: {
    fontSize: 12,
    fontWeight: '900',
    color: OckiTheme.color.moodAiAccent,
  },
  newsTitle: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  newsBody: {
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
  },
  feedbackRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  feedbackPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  feedbackPillText: {
    fontSize: 12,
    fontWeight: '800',
    color: OckiTheme.color.outlineStrong,
  },
  heroContent: { gap: 10 },
  heroTopRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 },
  heroCopy: { flex: 1, paddingRight: 2 },
  heroBadge: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 6,
    backgroundColor: '#FFAD4D',
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    color: '#FFFFFF',
    fontSize: 16,
    lineHeight: 18,
    fontWeight: '900',
    marginBottom: 10,
    transform: [{ rotate: '-3deg' }],
  },
  heroTitleTop: { marginTop: 2, fontSize: 44, lineHeight: 48, fontWeight: '900', color: OckiTheme.color.outlineStrong, letterSpacing: -0.3 },
  heroTitleBottom: { marginTop: -2, fontSize: 44, lineHeight: 48, fontWeight: '900', color: '#FFA94F', letterSpacing: -0.3 },
  heroTitleUnderline: {
    marginTop: -2,
    alignSelf: 'flex-start',
    fontSize: 18,
    lineHeight: 20,
    transform: [{ rotate: '-1deg' }],
  },
  mapCardWrap: {
    width: 178,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    paddingTop: 2,
    marginRight: -4,
  },
  mapCardWrapHighlighted: {
    marginTop: -2,
    shadowColor: '#F7C948',
    shadowOpacity: 0.32,
    shadowRadius: 0,
    shadowOffset: { width: 0, height: 5 },
    elevation: 6,
  },
  mapFreshBadge: {
    position: 'absolute',
    top: 6,
    right: 14,
    zIndex: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 999,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFE384',
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  mapFreshBadgeText: {
    fontSize: 10,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  mapCardImage: {
    width: 166,
    height: 146,
    transform: [{ translateY: -2 }],
  },
  pinDot: {
    position: 'absolute',
    top: -2,
    right: 52,
    zIndex: 4,
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FF5A57',
  },
  mapCardInner: {
    width: 136,
    height: 146,
    borderRadius: 18,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 8,
    position: 'relative',
    zIndex: 2,
  },
  mapMarkTag: {
    position: 'absolute',
    right: 12,
    bottom: 12,
    backgroundColor: OckiTheme.color.outlineStrong,
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  mapMark: {
    fontSize: 11,
    lineHeight: 12,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.2,
  },
  heroButton: {
    minHeight: 64,
    borderRadius: 22,
    backgroundColor: '#34D957',
    borderWidth: 4,
    borderColor: OckiTheme.color.outlineStrong,
    paddingHorizontal: 24,
    marginHorizontal: -4,
    width: '100%',
    shadowColor: '#1A2442',
    shadowOpacity: 0.25,
    shadowRadius: 0,
    shadowOffset: { width: 5, height: 5 },
    elevation: 5,
  },
  heroButtonInner: { minHeight: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', alignSelf: 'center', gap: 10 },
  heroButtonText: {
    fontSize: 42,
    lineHeight: 42,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
    textAlign: 'center',
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
  heroButtonIconWrap: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: OckiTheme.color.outlineStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 10 },
  sectionTitle: { fontSize: 24, fontWeight: '800', color: OckiTheme.color.outlineStrong },
  sectionHint: { marginTop: 4, fontSize: 12, color: OckiTheme.color.textSecondary, fontWeight: '700' },
  overviewButton: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 14,
    backgroundColor: '#E8F0FF',
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    transform: [{ rotate: '-2deg' }],
  },
  overviewButtonText: { fontSize: 13, fontWeight: '900', color: OckiTheme.color.brandDeep },
  missionRail: { gap: 14, paddingBottom: 10, paddingTop: 14, paddingRight: 8 },
  missionCard: {
    width: 304,
    minHeight: 232,
    paddingHorizontal: 14,
    paddingTop: 24,
    paddingBottom: 14,
    borderWidth: 4,
    borderColor: OckiTheme.color.outlineStrong,
    borderRadius: 26,
    gap: 10,
  },
  missionCardMainline: { backgroundColor: '#FFE25F' },
  missionCardDaily: { backgroundColor: '#F7F5FF' },
  missionCardLeft: { marginTop: 4, marginLeft: 8, transform: [{ rotate: '-1deg' }] },
  missionCardRight: { marginTop: 10, transform: [{ rotate: '0.9deg' }] },
  missionTypeTag: {
    position: 'absolute',
    left: 14,
    top: -18,
    zIndex: 3,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  missionTypeTagMainline: { backgroundColor: '#FFD20F' },
  missionTypeTagDaily: { backgroundColor: '#AFA6F6' },
  missionTypeText: { fontSize: 16, lineHeight: 18, fontWeight: '900', color: OckiTheme.color.outlineStrong },
  missionTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  regionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFFFFF',
  },
  missionMetaWrap: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  difficultyPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFFFFF',
  },
  difficultyPillText: { fontSize: 11, lineHeight: 12, fontWeight: '900', color: OckiTheme.color.outlineStrong },
  regionText: { fontSize: 14, lineHeight: 16, fontWeight: '900', color: OckiTheme.color.outlineStrong },
  durationText: { fontSize: 14, lineHeight: 16, fontWeight: '400', color: OckiTheme.color.outlineStrong },
  durationTextMainline: { color: OckiTheme.color.outlineStrong },
  durationTextDaily: { color: OckiTheme.color.outlineStrong },
  missionTitle: { fontSize: 24, lineHeight: 32, fontWeight: '900', color: OckiTheme.color.outlineStrong, minHeight: 98, letterSpacing: 0 },
  missionDivider: {
    borderTopWidth: 2,
    borderStyle: 'dashed',
    borderTopColor: OckiTheme.color.outlineStrong,
    marginTop: 4,
    marginBottom: 2,
  },
  rewardLabel: { fontSize: 14, lineHeight: 16, color: OckiTheme.color.outlineStrong, fontWeight: '400' },
  missionRewardRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  missionBottomRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 10, paddingTop: 2 },
  rewardIconRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  rewardIconSquare: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  missionButton: {
    minHeight: 56,
    borderRadius: 16,
    backgroundColor: '#FFB257',
    borderWidth: 4,
    borderColor: OckiTheme.color.outlineStrong,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
    minWidth: 160,
  },
  missionButtonDone: { backgroundColor: OckiTheme.color.surfaceMuted },
  missionButtonText: { fontSize: 20, lineHeight: 24, fontWeight: '900', color: OckiTheme.color.outlineStrong },
  eventStack: { gap: 12, paddingBottom: 6 },
  eventCard: {
    minHeight: 112,
    borderRadius: 24,
    borderWidth: 4,
    borderColor: OckiTheme.color.outlineStrong,
    paddingHorizontal: 12,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  eventCardActive: { backgroundColor: '#FFF2C9' },
  eventCardDone: { backgroundColor: '#DFF9D7' },
  eventCardLocked: { backgroundColor: '#EBECF4' },
  eventCardTop: { transform: [{ rotate: '-0.8deg' }] },
  eventCardBottom: { transform: [{ rotate: '0.9deg' }] },
  eventIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 14,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  eventIconWrapDone: { backgroundColor: '#53DA63' },
  eventIconWrapPending: { backgroundColor: '#FFB257' },
  eventIconWrapLocked: { backgroundColor: '#C8CCDA' },
  eventCopy: { flex: 1, gap: 2, paddingRight: 4 },
  eventTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  eventTitle: { fontSize: 24, lineHeight: 28, fontWeight: '800', color: OckiTheme.color.outlineStrong, letterSpacing: -0.1 },
  doubleBanner: {
    marginLeft: 'auto',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
    backgroundColor: '#FF3B3B',
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    transform: [{ rotate: '-2deg' }],
  },
  doubleBannerText: { fontSize: 10, fontWeight: '900', color: '#FFFFFF' },
  eventBody: { fontSize: 12, lineHeight: 16, color: OckiTheme.color.textSecondary, fontWeight: '700' },
  eventRewardRow: { marginTop: 1, flexDirection: 'row', alignItems: 'center', gap: 4 },
  eventRewardPrefix: { fontSize: 13, lineHeight: 17, color: OckiTheme.color.outlineStrong, fontWeight: '900' },
  claimButton: {
    width: 62,
    minHeight: 56,
    borderRadius: 18,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFD96A',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  claimButtonDisabled: { backgroundColor: '#C7C5CE' },
  claimButtonGlow: {
    shadowColor: '#FFD557',
    shadowOpacity: 0.6,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
  claimButtonText: { fontSize: 16, lineHeight: 18, fontWeight: '900', color: OckiTheme.color.outlineStrong },
  claimButtonTextDisabled: { color: '#666270' },
});

