import type { EconomyConfig } from '@/lib/config/configManager';
import { calendarDaysBetween, toCalendarDay } from '@/lib/domain/calendar';

export type StreakFreezeState = { ownedCount: number };

/**
 * missed_days = max(0, calendar_gap - 1) per product spec (§11.1 + state machine).
 * calendar_gap = days between today and last_qualifying_task_date (0 if same day).
 */
export function computeMissedDays(
  today: Date,
  lastQualifyingTaskDate: string | null
): number {
  if (!lastQualifyingTaskDate) return 0;
  const todayStr = toCalendarDay(today);
  const gap = calendarDaysBetween(todayStr, lastQualifyingTaskDate);
  return Math.max(0, gap - 1);
}

export type ApplyMissedResult = {
  streakAfter: number;
  freezeOwnedAfter: number;
  broke: boolean;
  freezeUsed: number;
};

/** Apply protection cards to missed days; remainder breaks streak to 0. */
export function applyMissedDaysWithFreezes(
  missedDays: number,
  currentStreak: number,
  freeze: StreakFreezeState,
  maxFreeze: number
): ApplyMissedResult {
  if (missedDays <= 0) {
    return {
      streakAfter: currentStreak,
      freezeOwnedAfter: freeze.ownedCount,
      broke: false,
      freezeUsed: 0,
    };
  }
  const cap = Math.min(freeze.ownedCount, maxFreeze);
  const used = Math.min(missedDays, cap);
  const remaining = missedDays - used;
  const freezeOwnedAfter = freeze.ownedCount - used;
  if (remaining > 0) {
    return {
      streakAfter: 0,
      freezeOwnedAfter,
      broke: true,
      freezeUsed: used,
    };
  }
  return {
    streakAfter: currentStreak,
    freezeOwnedAfter,
    broke: false,
    freezeUsed: used,
  };
}

export type TaskCompleteStreakResult = {
  streak: number;
  lastQualifyingTaskDate: string;
};

/** First qualifying task completion of the day updates streak / date. */
export function onQualifyingTaskComplete(
  today: Date,
  lastQualifyingTaskDate: string | null,
  currentStreak: number
): TaskCompleteStreakResult {
  const todayStr = toCalendarDay(today);
  if (lastQualifyingTaskDate === todayStr) {
    return { streak: currentStreak, lastQualifyingTaskDate: todayStr };
  }
  if (lastQualifyingTaskDate === null) {
    return { streak: 1, lastQualifyingTaskDate: todayStr };
  }
  const gap = calendarDaysBetween(todayStr, lastQualifyingTaskDate);
  if (gap === 1) {
    return { streak: currentStreak + 1, lastQualifyingTaskDate: todayStr };
  }
  return { streak: 1, lastQualifyingTaskDate: todayStr };
}

export function streakRepairPrice(
  streakDaysBeforeBreak: number,
  tiers: EconomyConfig['STREAK_REPAIR_TIERS']
): number {
  let price = tiers[0]?.[1] ?? 30;
  for (const [fromDay, p] of tiers) {
    if (streakDaysBeforeBreak >= fromDay) price = p;
  }
  return price;
}
