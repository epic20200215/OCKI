/** Stable ids persisted with user profile — labels from i18n `onboarding.interest_*`. */
export const ONBOARDING_INTEREST_IDS = [
  'nature',
  'science',
  'art',
  'sports',
  'reading',
  'games',
] as const;

export type OnboardingInterestId = (typeof ONBOARDING_INTEREST_IDS)[number];
