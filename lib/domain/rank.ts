/** Six abilities order: autonomy, questioning, judgment, creativity, perception, collaboration */
export type SixAbilities = {
  autonomy: number;
  questioning: number;
  judgment: number;
  creativity: number;
  perception: number;
  collaboration: number;
};

export type RankThresholds = Record<
  string,
  { stars: number[][] }
>;

/** True if every ability meets thresholds for target star index (0-based within rank). */
export function canEvolveStar(
  abilities: SixAbilities,
  rankKey: string,
  starIndex: number,
  thresholds: RankThresholds
): boolean {
  const rank = thresholds[rankKey];
  if (!rank || !rank.stars[starIndex]) return false;
  const t = rank.stars[starIndex];
  const vals = [
    abilities.autonomy,
    abilities.questioning,
    abilities.judgment,
    abilities.creativity,
    abilities.perception,
    abilities.collaboration,
  ];
  return vals.every((v, i) => v >= (t[i] ?? 0));
}

export function abilityGain(
  baseScore: number,
  qualityWeight: number,
  iterationBonus: number
): number {
  return baseScore * qualityWeight * iterationBonus;
}
