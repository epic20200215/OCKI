import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { ABILITY_VISUAL_META, type AbilityKey } from '@/constants/abilityVisual';
import { OckiTheme } from '@/constants/OckiTheme';

const INK = OckiTheme.color.outlineStrong;

/** viewBox 0 0 44 44 — chunky squircle sticker + bottom-right solid shadow */
function SquircleFrame({ bg }: { bg: string }) {
  return (
    <>
      <Rect x={6} y={7} width={36} height={36} rx={13} ry={13} fill={INK} />
      <Rect x={3} y={3} width={36} height={36} rx={13} ry={13} fill={bg} stroke={INK} strokeWidth={2.75} />
    </>
  );
}

function Glyph({ ability }: { ability: AbilityKey }) {
  const sw = 2.65;
  const cap = 'round' as const;
  const join = 'round' as const;

  switch (ability) {
    case 'autonomy':
      return (
        <>
          <Circle cx={21} cy={20} r={10} stroke={INK} strokeWidth={sw} fill="none" strokeLinecap={cap} />
          <Path d="M21 11.5v3" stroke={INK} strokeWidth={sw} strokeLinecap={cap} />
          <Path d="M21 25.5v3" stroke={INK} strokeWidth={sw} strokeLinecap={cap} />
          <Path d="M11.5 20h3" stroke={INK} strokeWidth={sw} strokeLinecap={cap} />
          <Path d="M27.5 20h3" stroke={INK} strokeWidth={sw} strokeLinecap={cap} />
          <Path d="M21 20L21 13.5" stroke={INK} strokeWidth={sw} strokeLinecap={cap} />
          <Path d="M21 20l6.2 3.6" stroke={INK} strokeWidth={sw} strokeLinecap={cap} />
        </>
      );
    case 'questioning':
      return (
        <>
          <Path
            d="M 17.5 11 C 17.5 8 19.2 6.2 21.5 6.2 C 24.5 6.2 26 8.4 26 11 C 26 13.2 24.5 14.8 22.8 15.5 C 22 15.9 21.5 16.5 21.5 17.8 V 19.5"
            stroke={INK}
            strokeWidth={sw}
            fill="none"
            strokeLinecap={cap}
            strokeLinejoin={join}
          />
          <Circle cx={21.5} cy={26.2} r={2.35} fill={INK} />
        </>
      );
    case 'judgment':
      return (
        <>
          <Path d="M8.5 15.5h25" stroke={INK} strokeWidth={sw} strokeLinecap={cap} />
          <Path d="M14.5 15.5v7" stroke={INK} strokeWidth={sw} strokeLinecap={cap} />
          <Path d="M27.5 15.5v7" stroke={INK} strokeWidth={sw} strokeLinecap={cap} />
          <Path d="M11 23.5q3.5 4.5 7 0" stroke={INK} strokeWidth={sw} fill="none" strokeLinecap={cap} />
          <Path d="M24 23.5q3.5 4.5 7 0" stroke={INK} strokeWidth={sw} fill="none" strokeLinecap={cap} />
        </>
      );
    case 'creativity':
      return (
        <>
          <Path
            d="M21 8.2c-5.6 0-9.6 4.1-9.6 9 0 3.6 2 6.5 4.8 7.7v3.4h9.6v-3.4c2.8-1.2 4.8-4.1 4.8-7.7 0-4.9-4-9-9.6-9z"
            stroke={INK}
            strokeWidth={sw}
            fill="none"
            strokeLinecap={cap}
            strokeLinejoin={join}
          />
          <Path d="M17.5 27.5h7" stroke={INK} strokeWidth={sw} strokeLinecap={cap} />
          <Path d="M18.8 30.2h6.4" stroke={INK} strokeWidth={sw} strokeLinecap={cap} />
          <Path d="M28.5 9.5l2-2M30.8 12.8l2.6-.6M29.5 7.2l1.8 1.4" stroke={INK} strokeWidth={2.2} strokeLinecap={cap} />
        </>
      );
    case 'perception':
      return (
        <>
          <Path
            d="M10.5 20Q21 11.5 31.5 20Q21 28.5 10.5 20z"
            stroke={INK}
            strokeWidth={sw}
            fill="none"
            strokeLinecap={cap}
            strokeLinejoin={join}
          />
          <Circle cx={21} cy={20} r={3.6} stroke={INK} strokeWidth={sw} fill="none" />
          <Circle cx={22.3} cy={18.7} r={1.15} fill={INK} />
          <Path d="M12 11.5q9-4.2 18 0" stroke={INK} strokeWidth={2.15} fill="none" strokeLinecap={cap} />
          <Path d="M14 9.2q7-3 14 0" stroke={INK} strokeWidth={1.85} fill="none" strokeLinecap={cap} />
        </>
      );
    case 'collaboration':
      return (
        <>
          <Circle cx={14.8} cy={18.5} r={4.6} stroke={INK} strokeWidth={sw} fill="none" />
          <Circle cx={27.2} cy={18.5} r={4.6} stroke={INK} strokeWidth={sw} fill="none" />
          <Path
            d="M10.5 24.2c2.2 2.6 5.5 3.8 8.8 2.6M24.7 26.8c3.3 1.2 6.6 0 8.8-2.6"
            stroke={INK}
            strokeWidth={sw}
            fill="none"
            strokeLinecap={cap}
            strokeLinejoin={join}
          />
          <Path d="M18.5 22.5q2.5 2.8 5 0" stroke={INK} strokeWidth={2.2} fill="none" strokeLinecap={cap} />
        </>
      );
  }
}

type Props = { ability: AbilityKey; size?: number };

export function OckiSuperpowerSquircle({ ability, size = 44 }: Props) {
  const bg = ABILITY_VISUAL_META[ability].bg;
  return (
    <Svg width={size} height={size} viewBox="0 0 44 44" accessibilityLabel={ability}>
      <SquircleFrame bg={bg} />
      <Glyph ability={ability} />
    </Svg>
  );
}
