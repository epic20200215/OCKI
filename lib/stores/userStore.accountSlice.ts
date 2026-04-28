import type { StateCreator } from 'zustand';

import { createInitialUserProfileState, type UserProfileState } from '@/lib/stores/userStore.types';

type AccountSlice = Pick<
  UserProfileState,
  | 'setReminderPrefs'
  | 'addGems'
  | 'spendGems'
  | 'unlockTaskPackWithGems'
  | 'toggleFollowedUser'
  | 'resetProfile'
  | 'setStreakMeta'
  | 'completeOnboarding'
  | 'setOnboardingStep'
  | 'completeOnboardingIntro'
  | 'claimFirstEnergyBonus'
  | 'setLocaleOverride'
  | 'setOnboardingAgeTier'
  | 'setAgeBand'
  | 'setOnboardingInterests'
  | 'setAbilityPlacement'
  | 'setExplorationLicense'
  | 'clearPendingLicensePromotion'
  | 'markFirstLicenseAwarded'
  | 'markFirstMainlineGuided'
  | 'markFirstGrowthGuided'
  | 'markDailyGuidedCompleted'
  | 'markFirstRankAnimationSeen'
>;

export const createAccountSlice: StateCreator<UserProfileState, [], [], AccountSlice> = (
  set,
  get
) => ({
  setReminderPrefs: (enabled, hourLocal) =>
    set({ reminderEnabled: enabled, reminderHourLocal: hourLocal }),
  addGems: (n) => set({ gems: get().gems + n }),
  spendGems: (n) => {
    if (n <= 0) return true;
    const gems = get().gems;
    if (gems < n) return false;
    set({ gems: gems - n });
    return true;
  },
  unlockTaskPackWithGems: (packId, cost) => {
    const s = get();
    if (s.unlockedTaskPackIds.includes(packId)) return 'already';
    if (s.gems < cost) return 'no_gems';
    set({
      gems: s.gems - cost,
      unlockedTaskPackIds: [...s.unlockedTaskPackIds, packId],
    });
    return 'ok';
  },
  toggleFollowedUser: (userId) =>
    set((s) => ({
      followedUserIds: s.followedUserIds.includes(userId)
        ? s.followedUserIds.filter((id) => id !== userId)
        : [...s.followedUserIds, userId],
    })),
  resetProfile: () => set(createInitialUserProfileState()),
  setStreakMeta: (streak, lastDay) =>
    set({ streak, lastQualifyingTaskDate: lastDay }),
  completeOnboarding: () => set({ onboardingCompleted: true }),
  setOnboardingStep: (step) => set({ onboardingStep: step }),
  completeOnboardingIntro: () =>
    set({
      onboardingIntroCompleted: true,
      distributionStage: 'fixed_first_batch',
    }),
  claimFirstEnergyBonus: () => {
    if (get().firstTimeBonusClaimed) return;
    set({ firstTimeBonusClaimed: true });
  },
  setLocaleOverride: (locale) => set({ localeOverride: locale }),
  setOnboardingAgeTier: (tier) => set({ onboardingAgeTier: tier }),
  setAgeBand: (tier) => set({ ageBand: tier }),
  setOnboardingInterests: (ids) => set({ onboardingInterests: ids }),
  setAbilityPlacement: (placement) =>
    set((state) => ({
      abilityPlacement: {
        ...state.abilityPlacement,
        ...placement,
      },
    })),
  setExplorationLicense: (license) =>
    set((state) => ({
      explorationLicense: {
        ...state.explorationLicense,
        ...license,
      },
    })),
  clearPendingLicensePromotion: () => set({ pendingLicensePromotionLevel: null }),
  markFirstLicenseAwarded: () => set({ firstLicenseAwarded: true }),
  markFirstMainlineGuided: () => set({ firstMainlineGuided: true }),
  markFirstGrowthGuided: () => set({ firstGrowthGuided: true }),
  markDailyGuidedCompleted: () => set({ dailyGuidedCompleted: true }),
  markFirstRankAnimationSeen: () => set({ firstRankAnimationSeen: true }),
});
