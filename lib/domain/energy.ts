import type { EconomyConfig } from '@/lib/config/configManager';

export function maxRecoverableEnergy(current: number, maxEnergy: number): number {
  return current > maxEnergy ? maxEnergy : current;
}

/** Minutes until next +1 from last recover timestamp. */
export function minutesUntilNextEnergyTick(
  current: number,
  maxEnergy: number,
  lastRecoverAt: number,
  now: number,
  intervalMin: number
): number | null {
  if (current >= maxEnergy) return null;
  const elapsedMin = Math.floor((now - lastRecoverAt) / 60000);
  const ticks = Math.floor(elapsedMin / intervalMin);
  if (ticks >= maxEnergy - current) return null;
  const nextAt = lastRecoverAt + (ticks + 1) * intervalMin * 60000;
  return Math.max(0, Math.ceil((nextAt - now) / 60000));
}

export function applyPassiveRecovery(
  current: number,
  maxEnergy: number,
  lastRecoverAt: number,
  now: number,
  intervalMin: number
): { energy: number; lastRecoverAt: number } {
  if (current >= maxEnergy) {
    return { energy: current, lastRecoverAt: now };
  }
  const elapsedMin = Math.floor((now - lastRecoverAt) / 60000);
  const ticks = Math.floor(elapsedMin / intervalMin);
  const gained = Math.min(ticks, maxEnergy - current);
  const energy = current + gained;
  const last =
    gained > 0
      ? lastRecoverAt + gained * intervalMin * 60000
      : lastRecoverAt;
  return { energy, lastRecoverAt: last };
}

export function canStartTask(currentEnergy: number, cost: number): boolean {
  return currentEnergy >= cost;
}
