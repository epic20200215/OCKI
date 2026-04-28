export type AbilityKey = 'autonomy' | 'questioning' | 'judgment' | 'creativity' | 'perception' | 'collaboration';

/** 能力色与 `OckiSuperpowerSquircle` 内建底色一致 */
export const ABILITY_VISUAL_META: Record<AbilityKey, { bg: string }> = {
  autonomy: { bg: '#97E7B3' },
  questioning: { bg: '#FFC8E4' },
  judgment: { bg: '#B7ADFF' },
  creativity: { bg: '#FFD86A' },
  perception: { bg: '#FFA1A1' },
  collaboration: { bg: '#99CCFF' },
};
