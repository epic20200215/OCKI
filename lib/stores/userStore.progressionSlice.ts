import type { StateCreator } from 'zustand';

import {
  getDailyTasksConfig,
  getEconomyConfig,
  getRankConfig,
  getRewardsConfig,
} from '@/lib/config/appConfig';
import { ConfigManager } from '@/lib/config/configManager';
import { toCalendarDay } from '@/lib/domain/calendar';
import { assignTasksForCalendarDay, assignTasksForCalendarDayWithVariant } from '@/lib/domain/dailyAssignment';
import { advanceExplorationLicenseProgress } from '@/lib/domain/explorationLicense';
import { mainTaskGems, refreshCost, streakMilestoneGems } from '@/lib/domain/gems';
import type { SixAbilities } from '@/lib/domain/rank';
import {
  compareRankSnapshot,
  normalizeRankSnapshot,
  type RankSnapshot,
} from '@/lib/domain/rankDisplay';
import { bumpSixAfterTask } from '@/lib/domain/sixAbilitiesProgress';
import { buildStructuredAbilityRewards } from '@/lib/domain/taskAbilityRewards';
import {
  applyMissedDaysWithFreezes,
  computeMissedDays,
  onQualifyingTaskComplete,
  streakRepairPrice,
} from '@/lib/domain/streak';
import { listNewlyUnlockedRegions } from '@/lib/domain/regions';
import { appendFollowupQueue, buildTaskRail, deriveDistributionStage } from '@/lib/tasks/distribution';
import { getStructuredTaskById } from '@/lib/data/tasks/registry';
import type { GrowthLogGain, TaskCompletionResult, UserProfileState } from '@/lib/stores/userStore.types';

type ProgressionSlice = Pick<
  UserProfileState,
  | 'ensureDailyBundle'
  | 'recordTaskCompletion'
  | 'recordStructuredCommissionCompletion'
  | 'syncStreakForCalendarDay'
  | 'dismissPendingStreakBroken'
  | 'repairStreakWithGems'
  | 'buyStreakFreeze'
  | 'refreshDailyTasksWithGems'
  | 'setEvolutionProgress'
  | 'recordStructuredTaskCompletion'
  | 'syncStructuredTaskRail'
>;

export const createProgressionSlice: StateCreator<
  UserProfileState,
  [],
  [],
  ProgressionSlice
> = (set, get) => ({
  ensureDailyBundle: (now = new Date()) => {
    const day = toCalendarDay(now);
    const { MAIN_POOL, SUB_POOL } = getDailyTasksConfig();
    set((s) => {
      const isNewLoginDay = s.lastLoginCalendarDay !== day;
      if (s.dailyBundle?.calendarDay === day) {
        if (!isNewLoginDay) return {};
        return {
          loginDays: s.loginDays + 1,
          lastLoginCalendarDay: day,
        };
      }
      const { mainTaskId, subTaskId } = assignTasksForCalendarDay(day, MAIN_POOL, SUB_POOL);
      return {
        dailyBundle: {
          calendarDay: day,
          mainTaskId,
          subTaskId,
          mainDone: false,
          subDone: false,
        },
        dailyRefreshCount: 0,
        loginDays: isNewLoginDay ? s.loginDays + 1 : s.loginDays,
        lastLoginCalendarDay: day,
      };
    });
  },
  recordTaskCompletion: (role, regionId, taskTitle, now = new Date()): TaskCompletionResult | null => {
    const day = toCalendarDay(now);
    get().ensureDailyBundle(now);
    const s = get();
    const b = s.dailyBundle;
    if (!b || b.calendarDay !== day) return null;
    if (role === 'main' && b.mainDone) return null;
    if (role === 'sub' && b.subDone) return null;
    const rewards = getRewardsConfig();
    const gemDelta = role === 'main' ? mainTaskGems(rewards) : rewards.SUB_TASK_GEM_BASE;
    const streakR = onQualifyingTaskComplete(now, s.lastQualifyingTaskDate, s.streak);
    const milestoneGemDelta = streakMilestoneGems(rewards, s.streak, streakR.streak);
    const abilities = bumpSixAfterTask(s.abilities, role, rewards);
    const lifetimeTaskCompletes = s.lifetimeTaskCompletes + 1;
    const regionTaskCounts = { ...s.regionTaskCounts };
    if (regionId) {
      regionTaskCounts[regionId] = (regionTaskCounts[regionId] ?? 0) + 1;
    }
    const gains: GrowthLogGain[] = (Object.keys(abilities) as (keyof SixAbilities)[])
      .map((abilityKey) => ({
        abilityKey,
        gain: Math.max(
          0,
          Number((abilities[abilityKey] - s.abilities[abilityKey]).toFixed(2))
        ),
      }))
      .filter((item) => item.gain > 0);
    const nextGrowthLogs = gains.length
      ? [
          {
            id: `log_${Date.now()}`,
            taskTitle: taskTitle?.trim() || (role === 'main' ? '主线任务' : '支线任务'),
            completedAt: now.toISOString(),
            gains,
          },
          ...s.growthLogs,
        ].slice(0, 200)
      : s.growthLogs;
    set({
      gems: s.gems + gemDelta + milestoneGemDelta,
      streak: streakR.streak,
      lastQualifyingTaskDate: streakR.lastQualifyingTaskDate,
      abilities,
      lifetimeTaskCompletes,
      regionTaskCounts,
      growthLogs: nextGrowthLogs,
      dailyBundle: {
        ...b,
        mainDone: role === 'main' ? true : b.mainDone,
        subDone: role === 'sub' ? true : b.subDone,
      },
    });
    return {
      gemDelta,
      streakMilestoneGemDelta: milestoneGemDelta,
      streakAfter: streakR.streak,
      lifetimeTaskCompletes,
    };
  },
  recordStructuredCommissionCompletion: (
    missionType,
    task,
    qualityWeight,
    iterationBonus,
    regionId,
    taskTitle,
    now = new Date()
  ): TaskCompletionResult => {
    const rewards = getRewardsConfig();
    const s = get();
    const role = missionType === 'mainline' ? 'main' : 'sub';
    const gemDelta = role === 'main' ? mainTaskGems(rewards) : rewards.SUB_TASK_GEM_BASE;
    const streakR = onQualifyingTaskComplete(now, s.lastQualifyingTaskDate, s.streak);
    const milestoneGemDelta = streakMilestoneGems(rewards, s.streak, streakR.streak);
    const structuredReward = task
      ? buildStructuredAbilityRewards(
          s.abilities,
          task,
          qualityWeight ?? 1,
          iterationBonus ?? 1
        )
      : null;
    const abilities = structuredReward
      ? structuredReward.nextAbilities
      : bumpSixAfterTask(s.abilities, role, rewards);
    const lifetimeTaskCompletes = s.lifetimeTaskCompletes + 1;
    const regionTaskCounts = { ...s.regionTaskCounts };
    if (regionId) {
      regionTaskCounts[regionId] = (regionTaskCounts[regionId] ?? 0) + 1;
    }
    const gains: GrowthLogGain[] = structuredReward
      ? (Object.keys(structuredReward.distributedGains) as (keyof SixAbilities)[])
          .map((abilityKey) => ({
            abilityKey,
            gain: structuredReward.distributedGains[abilityKey] ?? 0,
          }))
          .filter((item) => item.gain > 0)
      : (Object.keys(abilities) as (keyof SixAbilities)[])
          .map((abilityKey) => ({
            abilityKey,
            gain: Math.max(
              0,
              Number((abilities[abilityKey] - s.abilities[abilityKey]).toFixed(2))
            ),
          }))
          .filter((item) => item.gain > 0);
    const nextGrowthLogs = gains.length
      ? [
          {
            id: `log_${Date.now()}`,
            taskTitle: taskTitle?.trim() || (role === 'main' ? '主线任务' : '日常委托'),
            completedAt: now.toISOString(),
            gains,
          },
          ...s.growthLogs,
        ].slice(0, 200)
      : s.growthLogs;
    set({
      gems: s.gems + gemDelta + milestoneGemDelta,
      streak: streakR.streak,
      lastQualifyingTaskDate: streakR.lastQualifyingTaskDate,
      abilities,
      lifetimeTaskCompletes,
      regionTaskCounts,
      growthLogs: nextGrowthLogs,
    });
    return {
      gemDelta,
      streakMilestoneGemDelta: milestoneGemDelta,
      streakAfter: streakR.streak,
      lifetimeTaskCompletes,
      abilityGainTotal: structuredReward?.totalGain,
      abilityGains: structuredReward?.distributedGains,
      highlightAbilityKeys: structuredReward?.highlightAbilityKeys,
    };
  },
  syncStreakForCalendarDay: (now = new Date()) => {
    const day = toCalendarDay(now);
    const s = get();
    if (s.lastStreakCalendarCheck === day) return;
    const missed = computeMissedDays(now, s.lastQualifyingTaskDate);
    if (missed <= 0) {
      set({ lastStreakCalendarCheck: day });
      return;
    }
    const e = getEconomyConfig();
    const r = applyMissedDaysWithFreezes(
      missed,
      s.streak,
      { ownedCount: s.streakFreezeCount },
      e.STREAK_FREEZE_MAX
    );
    if (r.broke) {
      const lost = s.streak;
      const repairCost = streakRepairPrice(lost, e.STREAK_REPAIR_TIERS);
      set({
        pendingStreakBroken: { lostStreak: lost, repairCost },
        streak: 0,
        streakFreezeCount: r.freezeOwnedAfter,
        lastQualifyingTaskDate: null,
        lastStreakCalendarCheck: day,
      });
    } else {
      set({
        streak: r.streakAfter,
        streakFreezeCount: r.freezeOwnedAfter,
        lastStreakCalendarCheck: day,
      });
    }
  },
  dismissPendingStreakBroken: () => set({ pendingStreakBroken: null }),
  repairStreakWithGems: (now = new Date()) => {
    const p = get().pendingStreakBroken;
    if (!p) return false;
    if (get().gems < p.repairCost) return false;
    const todayStr = toCalendarDay(now);
    set({
      gems: get().gems - p.repairCost,
      streak: p.lostStreak,
      lastQualifyingTaskDate: todayStr,
      pendingStreakBroken: null,
    });
    return true;
  },
  buyStreakFreeze: () => {
    const e = getEconomyConfig();
    const s = get();
    if (s.streakFreezeCount >= e.STREAK_FREEZE_MAX) return false;
    if (s.gems < e.STREAK_FREEZE_COST) return false;
    set({
      gems: s.gems - e.STREAK_FREEZE_COST,
      streakFreezeCount: s.streakFreezeCount + 1,
    });
    return true;
  },
  refreshDailyTasksWithGems: (now = new Date()) => {
    const day = toCalendarDay(now);
    const s = get();
    const b = s.dailyBundle;
    if (!b || b.calendarDay !== day) return 'no_bundle';
    const seq = getEconomyConfig().REFRESH_COST_SEQUENCE;
    const cost = refreshCost(seq, s.dailyRefreshCount);
    if (s.gems < cost) return 'no_gems';
    const nextRefresh = s.dailyRefreshCount + 1;
    const { MAIN_POOL, SUB_POOL } = getDailyTasksConfig();
    const { mainTaskId, subTaskId } = assignTasksForCalendarDayWithVariant(
      day,
      MAIN_POOL,
      SUB_POOL,
      nextRefresh
    );
    set({
      gems: s.gems - cost,
      dailyRefreshCount: nextRefresh,
      dailyBundle: {
        ...b,
        mainTaskId,
        subTaskId,
        mainDone: false,
        subDone: false,
      },
    });
    return 'ok';
  },
  setEvolutionProgress: (snapshot: RankSnapshot) => {
    const rank = getRankConfig();
    const next = normalizeRankSnapshot(snapshot, rank);
    const current = get();
    const currentSnap: RankSnapshot = {
      rankNameKey: current.evolutionRankNameKey,
      starCount: current.evolutionStarCount,
    };
    if (compareRankSnapshot(next, currentSnap, rank) <= 0) return;
    const growthEvents = [
      {
        id: `growth_event_${Date.now()}`,
        kind:
          next.rankNameKey !== currentSnap.rankNameKey
            ? ('rank_up' as const)
            : ('star_up' as const),
        createdAt: new Date().toISOString(),
        rankNameKey: next.rankNameKey,
        starCount: next.starCount,
      },
      ...current.growthEvents,
    ].slice(0, 50);
    set({
      evolutionRankNameKey: next.rankNameKey,
      evolutionStarCount: next.starCount,
      growthEvents,
    });
  },
  recordStructuredTaskCompletion: (taskId) => {
    const state = get();
    if (state.completedStructuredTaskIds.includes(taskId)) return;
    const task = getStructuredTaskById(taskId);
    const completedStructuredTaskIds = [...state.completedStructuredTaskIds, taskId];
    const scheduledStoryQueue = appendFollowupQueue(
      completedStructuredTaskIds,
      state.scheduledStoryQueue
    );
    const newlyUnlockedRegions = listNewlyUnlockedRegions(
      ConfigManager.regions.REGIONS,
      Math.max(0, state.lifetimeTaskCompletes - 1),
      state.lifetimeTaskCompletes
    );
    const recentThemeHistory = task?.is_formal_task && task.theme_cluster
      ? [task.theme_cluster, ...state.recentThemeHistory.filter((item) => item !== task.theme_cluster)].slice(0, 6)
      : state.recentThemeHistory;
    const recentUnlockedRegionIds = newlyUnlockedRegions.length
      ? [
          ...newlyUnlockedRegions.map((item) => item.region_id),
          ...state.recentUnlockedRegionIds.filter(
            (regionId) => !newlyUnlockedRegions.some((item) => item.region_id === regionId)
          ),
        ].slice(0, 3)
      : state.recentUnlockedRegionIds;
    const explorationLicense =
      task?.is_formal_task && task.probe_counts_for_license && task.probe_credit_eligible
        ? advanceExplorationLicenseProgress(state.explorationLicense, 1)
        : state.explorationLicense;
    const pendingLicensePromotionLevel =
      explorationLicense.level !== state.explorationLicense.level
        ? explorationLicense.level
        : state.pendingLicensePromotionLevel;
    const growthEvents =
      explorationLicense.level !== state.explorationLicense.level
        ? [
            {
              id: `growth_event_license_${Date.now()}`,
              kind: 'license_upgrade' as const,
              createdAt: new Date().toISOString(),
              licenseLevel: explorationLicense.level,
            },
            ...state.growthEvents,
          ].slice(0, 50)
        : state.growthEvents;
    const distributionStage = deriveDistributionStage({
      onboardingIntroCompleted: state.onboardingIntroCompleted,
      completedTaskIds: completedStructuredTaskIds,
      scheduledStoryQueue,
      dailyGuidedCompleted: state.dailyGuidedCompleted,
      firstRankAnimationSeen: state.firstRankAnimationSeen,
      ageBand: state.ageBand,
      abilityLayer: state.abilityPlacement.current,
      recentThemeHistory,
      boostedRegionIds: recentUnlockedRegionIds,
      lifetimeCompletedTasks: state.lifetimeTaskCompletes,
    });
    const taskRailSlots = buildTaskRail({
      onboardingIntroCompleted: state.onboardingIntroCompleted,
      completedTaskIds: completedStructuredTaskIds,
      scheduledStoryQueue,
      dailyGuidedCompleted: state.dailyGuidedCompleted,
      firstRankAnimationSeen: state.firstRankAnimationSeen,
      ageBand: state.ageBand,
      abilityLayer: state.abilityPlacement.current,
      recentThemeHistory,
      boostedRegionIds: recentUnlockedRegionIds,
      lifetimeCompletedTasks: state.lifetimeTaskCompletes,
    });
    set({
      completedStructuredTaskIds,
      scheduledStoryQueue,
      recentThemeHistory,
      recentUnlockedRegionIds,
      explorationLicense,
      pendingLicensePromotionLevel,
      growthEvents,
      distributionStage,
      taskRailSlots,
    });
  },
  syncStructuredTaskRail: () => {
    const state = get();
    const scheduledStoryQueue = appendFollowupQueue(
      state.completedStructuredTaskIds,
      state.scheduledStoryQueue
    );
    set({
      scheduledStoryQueue,
      distributionStage: deriveDistributionStage({
        onboardingIntroCompleted: state.onboardingIntroCompleted,
        completedTaskIds: state.completedStructuredTaskIds,
        scheduledStoryQueue,
        dailyGuidedCompleted: state.dailyGuidedCompleted,
        firstRankAnimationSeen: state.firstRankAnimationSeen,
        ageBand: state.ageBand,
        abilityLayer: state.abilityPlacement.current,
        recentThemeHistory: state.recentThemeHistory,
        boostedRegionIds: state.recentUnlockedRegionIds,
        lifetimeCompletedTasks: state.lifetimeTaskCompletes,
      }),
      taskRailSlots: buildTaskRail({
        onboardingIntroCompleted: state.onboardingIntroCompleted,
        completedTaskIds: state.completedStructuredTaskIds,
        scheduledStoryQueue,
        dailyGuidedCompleted: state.dailyGuidedCompleted,
        firstRankAnimationSeen: state.firstRankAnimationSeen,
        ageBand: state.ageBand,
        abilityLayer: state.abilityPlacement.current,
        recentThemeHistory: state.recentThemeHistory,
        boostedRegionIds: state.recentUnlockedRegionIds,
        lifetimeCompletedTasks: state.lifetimeTaskCompletes,
      }),
    });
  },
});
