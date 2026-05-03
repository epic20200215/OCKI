import type { SixAbilities } from '@/lib/domain/rank';
import { DEFAULT_SIX_ABILITIES } from '@/lib/domain/sixAbilitiesProgress';
import type { RankSnapshot } from '@/lib/domain/rankDisplay';
import type { AgeBand, AbilityLayer, TaskDefinition } from '@/lib/course/types';
import type { DistributionStage, RailSlot } from '@/lib/tasks/distribution';

export type DailyTaskBundle = {
  calendarDay: string;
  mainTaskId: string;
  subTaskId: string;
  mainDone: boolean;
  subDone: boolean;
};

export type AgeTier = '6-8' | '9-12' | '13-15';

export type AbilityPlacementState = {
  current: AbilityLayer;
  candidate: AbilityLayer | null;
  confidence: number;
};

export type ExplorationLicenseState = {
  level: 'C' | 'B' | 'A' | 'S' | 'SS' | 'SSS';
  progress: number;
};

export type RegionBoostState = {
  regionId: string;
  remainingCompletions: number;
};

export type PendingStreakBroken = {
  lostStreak: number;
  repairCost: number;
};

export type TaskCompletionResult = {
  gemDelta: number;
  streakMilestoneGemDelta: number;
  streakAfter: number;
  lifetimeTaskCompletes: number;
  rankXpGain: number;
  abilityGainTotal?: number;
  abilityGains?: Partial<Record<keyof SixAbilities, number>>;
  highlightAbilityKeys?: (keyof SixAbilities)[];
};

export type GrowthLogGain = {
  abilityKey: keyof SixAbilities;
  gain: number;
};

export type GrowthLogEntry = {
  id: string;
  taskTitle: string;
  completedAt: string;
  gains: GrowthLogGain[];
};

export type GrowthEventEntry =
  | {
      id: string;
      kind: 'rank_up';
      createdAt: string;
      rankNameKey: string;
      starCount: number;
    }
  | {
      id: string;
      kind: 'star_up';
      createdAt: string;
      rankNameKey: string;
      starCount: number;
    }
  | {
      id: string;
      kind: 'license_upgrade';
      createdAt: string;
      licenseLevel: ExplorationLicenseState['level'];
    };

export type RankXpLogEntry = {
  id: string;
  taskTitle: string;
  completedAt: string;
  xp: number;
  totalAfter: number;
};

export type WeeklyLeaderboardState = {
  weekStart: string | null;
  status: 'active' | 'pending_claim' | 'pending_continue';
  claimedWeekStart: string | null;
};

export type UserProfileState = {
  gems: number;
  rankXpTotal: number;
  weeklyRankXp: number;
  weeklyRankXpWeekStart: string | null;
  weeklyLeaderboard: WeeklyLeaderboardState;
  profileCreatedAt: string;
  streak: number;
  lastQualifyingTaskDate: string | null;
  onboardingCompleted: boolean;
  onboardingStep: number;
  onboardingIntroCompleted: boolean;
  firstTimeBonusClaimed: boolean;
  firstLicenseAwarded: boolean;
  firstMainlineGuided: boolean;
  firstGrowthGuided: boolean;
  dailyGuidedCompleted: boolean;
  firstRankAnimationSeen: boolean;
  localeOverride: string | null;
  dailyBundle: DailyTaskBundle | null;
  abilities: SixAbilities;
  onboardingAgeTier: AgeTier | null;
  onboardingInterests: string[];
  ageBand: AgeBand | null;
  abilityPlacement: AbilityPlacementState;
  explorationLicense: ExplorationLicenseState;
  pendingLicensePromotionLevel: ExplorationLicenseState['level'] | null;
  distributionStage: DistributionStage;
  taskRailSlots: RailSlot[];
  completedStructuredTaskIds: string[];
  scheduledStoryQueue: string[];
  recentThemeHistory: string[];
  recentUnlockedRegionIds: string[];
  regionBoosts: RegionBoostState[];
  streakFreezeCount: number;
  lifetimeTaskCompletes: number;
  dailyRefreshCount: number;
  lastStreakCalendarCheck: string | null;
  pendingStreakBroken: PendingStreakBroken | null;
  evolutionRankNameKey: string;
  evolutionStarCount: number;
  loginDays: number;
  lastLoginCalendarDay: string | null;
  regionTaskCounts: Record<string, number>;
  growthLogs: GrowthLogEntry[];
  rankXpLogs: RankXpLogEntry[];
  growthEvents: GrowthEventEntry[];
  unlockedTaskPackIds: string[];
  followedUserIds: string[];
  reminderEnabled: boolean;
  reminderHourLocal: number;
  setReminderPrefs: (enabled: boolean, hourLocal: number) => void;
  addGems: (n: number) => void;
  addRankXp: (n: number, taskTitle?: string, now?: Date) => number;
  activateCurrentLeaderboardWeek: (now?: Date) => void;
  settleWeeklyLeaderboard: (status: WeeklyLeaderboardState['status']) => void;
  spendGems: (n: number) => boolean;
  unlockTaskPackWithGems: (packId: string, cost: number) => 'ok' | 'already' | 'no_gems';
  toggleFollowedUser: (userId: string) => void;
  resetProfile: () => void;
  setStreakMeta: (streak: number, lastDay: string | null) => void;
  completeOnboarding: () => void;
  setOnboardingStep: (step: number) => void;
  completeOnboardingIntro: () => void;
  claimFirstEnergyBonus: () => void;
  setLocaleOverride: (locale: string | null) => void;
  setOnboardingAgeTier: (tier: AgeTier | null) => void;
  setAgeBand: (tier: AgeBand | null) => void;
  setOnboardingInterests: (ids: string[]) => void;
  setAbilityPlacement: (
    placement: Partial<AbilityPlacementState> & Pick<AbilityPlacementState, 'current'>
  ) => void;
  setExplorationLicense: (license: Partial<ExplorationLicenseState>) => void;
  clearPendingLicensePromotion: () => void;
  markFirstLicenseAwarded: () => void;
  markFirstMainlineGuided: () => void;
  markFirstGrowthGuided: () => void;
  markDailyGuidedCompleted: () => void;
  markFirstRankAnimationSeen: () => void;
  ensureDailyBundle: (now?: Date) => void;
  recordTaskCompletion: (
    role: 'main' | 'sub',
    regionId?: string,
    taskTitle?: string,
    now?: Date
  ) => TaskCompletionResult | null;
  recordStructuredCommissionCompletion: (
    missionType: 'mainline' | 'daily',
    task?: TaskDefinition,
    qualityWeight?: number,
    iterationBonus?: number,
    regionId?: string,
    taskTitle?: string,
    now?: Date
  ) => TaskCompletionResult;
  syncStreakForCalendarDay: (now?: Date) => void;
  dismissPendingStreakBroken: () => void;
  repairStreakWithGems: (now?: Date) => boolean;
  buyStreakFreeze: () => boolean;
  refreshDailyTasksWithGems: (now?: Date) => 'ok' | 'no_gems' | 'no_bundle';
  setEvolutionProgress: (snapshot: RankSnapshot) => void;
  recordStructuredTaskCompletion: (taskId: string) => void;
  syncStructuredTaskRail: () => void;
};

export function createInitialUserProfileState() {
  return {
    gems: 0,
    rankXpTotal: 0,
    weeklyRankXp: 0,
    weeklyRankXpWeekStart: null,
    weeklyLeaderboard: {
      weekStart: null,
      status: 'active',
      claimedWeekStart: null,
    },
    profileCreatedAt: new Date().toISOString(),
    streak: 0,
    lastQualifyingTaskDate: null,
    onboardingCompleted: false,
    onboardingStep: 0,
    onboardingIntroCompleted: false,
    firstTimeBonusClaimed: false,
    firstLicenseAwarded: false,
    firstMainlineGuided: false,
    firstGrowthGuided: false,
    dailyGuidedCompleted: false,
    firstRankAnimationSeen: false,
    localeOverride: null,
    dailyBundle: null,
    abilities: { ...DEFAULT_SIX_ABILITIES },
    onboardingAgeTier: null,
    onboardingInterests: [],
    ageBand: null,
    abilityPlacement: {
      current: 'L1',
      candidate: null,
      confidence: 0,
    },
    explorationLicense: {
      level: 'C',
      progress: 0,
    },
    pendingLicensePromotionLevel: null,
    distributionStage: 'onboarding_intro',
    taskRailSlots: [],
    completedStructuredTaskIds: [],
    scheduledStoryQueue: [],
    recentThemeHistory: [],
    recentUnlockedRegionIds: [],
    regionBoosts: [],
    streakFreezeCount: 0,
    lifetimeTaskCompletes: 0,
    dailyRefreshCount: 0,
    lastStreakCalendarCheck: null,
    pendingStreakBroken: null,
    evolutionRankNameKey: 'rank_apprentice',
    evolutionStarCount: 0,
    loginDays: 0,
    lastLoginCalendarDay: null,
    regionTaskCounts: {},
    growthLogs: [],
    rankXpLogs: [],
    growthEvents: [],
    unlockedTaskPackIds: [],
    followedUserIds: [],
    reminderEnabled: false,
    reminderHourLocal: 18,
  } satisfies Pick<
    UserProfileState,
    | 'gems'
    | 'rankXpTotal'
    | 'weeklyRankXp'
    | 'weeklyRankXpWeekStart'
    | 'weeklyLeaderboard'
    | 'profileCreatedAt'
    | 'streak'
    | 'lastQualifyingTaskDate'
    | 'onboardingCompleted'
    | 'onboardingStep'
    | 'onboardingIntroCompleted'
    | 'firstTimeBonusClaimed'
    | 'firstLicenseAwarded'
    | 'firstMainlineGuided'
    | 'firstGrowthGuided'
    | 'dailyGuidedCompleted'
    | 'firstRankAnimationSeen'
    | 'localeOverride'
    | 'dailyBundle'
    | 'abilities'
    | 'onboardingAgeTier'
    | 'onboardingInterests'
    | 'ageBand'
    | 'abilityPlacement'
    | 'explorationLicense'
    | 'pendingLicensePromotionLevel'
    | 'distributionStage'
    | 'taskRailSlots'
    | 'completedStructuredTaskIds'
    | 'scheduledStoryQueue'
    | 'recentThemeHistory'
    | 'recentUnlockedRegionIds'
    | 'regionBoosts'
    | 'streakFreezeCount'
    | 'lifetimeTaskCompletes'
    | 'dailyRefreshCount'
    | 'lastStreakCalendarCheck'
    | 'pendingStreakBroken'
    | 'evolutionRankNameKey'
    | 'evolutionStarCount'
    | 'loginDays'
    | 'lastLoginCalendarDay'
    | 'regionTaskCounts'
    | 'growthLogs'
    | 'rankXpLogs'
    | 'growthEvents'
    | 'unlockedTaskPackIds'
    | 'followedUserIds'
    | 'reminderEnabled'
    | 'reminderHourLocal'
  >;
}
