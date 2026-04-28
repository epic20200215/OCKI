/** Deterministic index for daily rotation (stable per calendar day + slot). */
export function pickIndex(seed: string, modulo: number): number {
  if (modulo <= 0) return 0;
  let h = 5381;
  for (let i = 0; i < seed.length; i++) {
    h = (h * 33) ^ seed.charCodeAt(i);
  }
  return Math.abs(h) % modulo;
}

/** Same as daily rotation but with a refresh variant so paid rerolls change the pair. */
export function assignTasksForCalendarDayWithVariant(
  calendarDay: string,
  mainPool: readonly string[],
  subPool: readonly string[],
  variant: number
): { mainTaskId: string; subTaskId: string } {
  const v = variant > 0 ? `|rv${variant}` : '';
  const mainIdx = pickIndex(`${calendarDay}|main${v}`, mainPool.length);
  const subIdx = pickIndex(`${calendarDay}|sub${v}`, subPool.length);
  let mainTaskId = mainPool[mainIdx]!;
  let subTaskId = subPool[subIdx]!;

  if (mainTaskId === subTaskId && subPool.length > 1) {
    const alt = (subIdx + 1) % subPool.length;
    subTaskId = subPool[alt]!;
  }
  if (mainTaskId === subTaskId && mainPool.length > 1) {
    const alt = (mainIdx + 1) % mainPool.length;
    mainTaskId = mainPool[alt]!;
  }

  return { mainTaskId, subTaskId };
}

export function assignTasksForCalendarDay(
  calendarDay: string,
  mainPool: readonly string[],
  subPool: readonly string[]
): { mainTaskId: string; subTaskId: string } {
  return assignTasksForCalendarDayWithVariant(calendarDay, mainPool, subPool, 0);
}
