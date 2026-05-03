import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { getEconomyConfig } from '@/lib/config/appConfig';
import { createAccountSlice } from '@/lib/stores/userStore.accountSlice';
import { createProgressionSlice } from '@/lib/stores/userStore.progressionSlice';
import {
  createInitialUserProfileState,
  type UserProfileState,
} from '@/lib/stores/userStore.types';
import { DEFAULT_SIX_ABILITIES } from '@/lib/domain/sixAbilitiesProgress';

const maxEnergy = () => getEconomyConfig().MAX_ENERGY;
const bonus = () => getEconomyConfig().FIRST_TIME_ENERGY_BONUS;

export type {
  AgeTier,
  DailyTaskBundle,
  GrowthLogEntry,
  GrowthLogGain,
  PendingStreakBroken,
  TaskCompletionResult,
  UserProfileState,
} from '@/lib/stores/userStore.types';

export const useUserStore = create<UserProfileState>()(
  persist(
    (...args) => ({
      ...createInitialUserProfileState(),
      ...createAccountSlice(...args),
      ...createProgressionSlice(...args),
    }),
    {
      name: 'ocki-user-profile',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({
        gems: s.gems,
        rankXpTotal: s.rankXpTotal,
        weeklyRankXp: s.weeklyRankXp,
        weeklyRankXpWeekStart: s.weeklyRankXpWeekStart,
        weeklyLeaderboard: s.weeklyLeaderboard,
        profileCreatedAt: s.profileCreatedAt,
        streak: s.streak,
        lastQualifyingTaskDate: s.lastQualifyingTaskDate,
        onboardingCompleted: s.onboardingCompleted,
        onboardingStep: s.onboardingStep,
        onboardingIntroCompleted: s.onboardingIntroCompleted,
        firstTimeBonusClaimed: s.firstTimeBonusClaimed,
        firstLicenseAwarded: s.firstLicenseAwarded,
        firstMainlineGuided: s.firstMainlineGuided,
        firstGrowthGuided: s.firstGrowthGuided,
        dailyGuidedCompleted: s.dailyGuidedCompleted,
        firstRankAnimationSeen: s.firstRankAnimationSeen,
        localeOverride: s.localeOverride,
        dailyBundle: s.dailyBundle,
        abilities: s.abilities,
        onboardingAgeTier: s.onboardingAgeTier,
        onboardingInterests: s.onboardingInterests,
        ageBand: s.ageBand,
        abilityPlacement: s.abilityPlacement,
        explorationLicense: s.explorationLicense,
        pendingLicensePromotionLevel: s.pendingLicensePromotionLevel,
        distributionStage: s.distributionStage,
        taskRailSlots: s.taskRailSlots,
        completedStructuredTaskIds: s.completedStructuredTaskIds,
        scheduledStoryQueue: s.scheduledStoryQueue,
        recentThemeHistory: s.recentThemeHistory,
        recentUnlockedRegionIds: s.recentUnlockedRegionIds,
        streakFreezeCount: s.streakFreezeCount,
        lifetimeTaskCompletes: s.lifetimeTaskCompletes,
        dailyRefreshCount: s.dailyRefreshCount,
        lastStreakCalendarCheck: s.lastStreakCalendarCheck,
        pendingStreakBroken: s.pendingStreakBroken,
        evolutionRankNameKey: s.evolutionRankNameKey,
        evolutionStarCount: s.evolutionStarCount,
        loginDays: s.loginDays,
        lastLoginCalendarDay: s.lastLoginCalendarDay,
        regionTaskCounts: s.regionTaskCounts,
        growthLogs: s.growthLogs,
        rankXpLogs: s.rankXpLogs,
        growthEvents: s.growthEvents,
        unlockedTaskPackIds: s.unlockedTaskPackIds,
        followedUserIds: s.followedUserIds,
        reminderEnabled: s.reminderEnabled,
        reminderHourLocal: s.reminderHourLocal,
      }),
      merge: (persisted, current) => {
        const p = persisted as Partial<UserProfileState> | undefined;
        return {
          ...current,
          ...p,
          profileCreatedAt: p?.profileCreatedAt ?? current.profileCreatedAt,
          abilities: { ...DEFAULT_SIX_ABILITIES, ...p?.abilities },
          onboardingInterests: Array.isArray(p?.onboardingInterests) ? p!.onboardingInterests! : [],
          onboardingStep: p?.onboardingStep ?? current.onboardingStep,
          onboardingIntroCompleted: p?.onboardingIntroCompleted ?? current.onboardingIntroCompleted,
          firstLicenseAwarded: p?.firstLicenseAwarded ?? current.firstLicenseAwarded,
          firstMainlineGuided: p?.firstMainlineGuided ?? current.firstMainlineGuided,
          firstGrowthGuided: p?.firstGrowthGuided ?? current.firstGrowthGuided,
          dailyGuidedCompleted: p?.dailyGuidedCompleted ?? current.dailyGuidedCompleted,
          firstRankAnimationSeen: p?.firstRankAnimationSeen ?? current.firstRankAnimationSeen,
          ageBand: p?.ageBand ?? current.ageBand,
          abilityPlacement: {
            ...current.abilityPlacement,
            ...p?.abilityPlacement,
          },
          explorationLicense: {
            ...current.explorationLicense,
            ...p?.explorationLicense,
          },
          pendingLicensePromotionLevel:
            p?.pendingLicensePromotionLevel ?? current.pendingLicensePromotionLevel,
          distributionStage: p?.distributionStage ?? current.distributionStage,
          taskRailSlots: Array.isArray(p?.taskRailSlots) ? p.taskRailSlots : current.taskRailSlots,
          completedStructuredTaskIds: Array.isArray(p?.completedStructuredTaskIds)
            ? p.completedStructuredTaskIds
            : current.completedStructuredTaskIds,
          scheduledStoryQueue: Array.isArray(p?.scheduledStoryQueue)
            ? p.scheduledStoryQueue
            : current.scheduledStoryQueue,
          recentThemeHistory: Array.isArray(p?.recentThemeHistory)
            ? p.recentThemeHistory
            : current.recentThemeHistory,
          recentUnlockedRegionIds: Array.isArray(p?.recentUnlockedRegionIds)
            ? p.recentUnlockedRegionIds
            : current.recentUnlockedRegionIds,
          reminderEnabled: p?.reminderEnabled ?? current.reminderEnabled,
          reminderHourLocal: p?.reminderHourLocal ?? current.reminderHourLocal,
          evolutionRankNameKey: p?.evolutionRankNameKey ?? current.evolutionRankNameKey,
          evolutionStarCount: p?.evolutionStarCount ?? current.evolutionStarCount,
          loginDays: p?.loginDays ?? current.loginDays,
          lastLoginCalendarDay: p?.lastLoginCalendarDay ?? current.lastLoginCalendarDay,
          regionTaskCounts: p?.regionTaskCounts ?? current.regionTaskCounts,
          growthLogs: Array.isArray(p?.growthLogs) ? p.growthLogs : current.growthLogs,
          growthEvents: Array.isArray(p?.growthEvents) ? p.growthEvents : current.growthEvents,
          unlockedTaskPackIds: Array.isArray(p?.unlockedTaskPackIds) ? p.unlockedTaskPackIds : current.unlockedTaskPackIds,
          followedUserIds: Array.isArray(p?.followedUserIds) ? p.followedUserIds : current.followedUserIds,
          lifetimeTaskCompletes: p?.lifetimeTaskCompletes ?? current.lifetimeTaskCompletes,
          rankXpTotal: p?.rankXpTotal ?? current.rankXpTotal,
          weeklyRankXp: p?.weeklyRankXp ?? current.weeklyRankXp,
          weeklyRankXpWeekStart: p?.weeklyRankXpWeekStart ?? current.weeklyRankXpWeekStart,
          weeklyLeaderboard: {
            ...current.weeklyLeaderboard,
            ...p?.weeklyLeaderboard,
          },
          rankXpLogs: Array.isArray(p?.rankXpLogs) ? p.rankXpLogs : current.rankXpLogs,
          streakFreezeCount: p?.streakFreezeCount ?? current.streakFreezeCount,
          dailyRefreshCount: p?.dailyRefreshCount ?? current.dailyRefreshCount,
        };
      },
    }
  )
);

/** Initial energy after onboarding step 2: MAX + FIRST_TIME_BONUS */
export function initialTotalEnergy(): number {
  return maxEnergy() + bonus();
}
