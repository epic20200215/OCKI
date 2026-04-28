import { Image } from 'react-native';


export type OckiIconName =
  | 'streak'
  | 'gem'
  | 'energy'
  | 'autonomy'
  | 'questioning'
  | 'judgment'
  | 'creativity'
  | 'perception'
  | 'collaboration';

const ABILITY_ICON_NAMES: OckiIconName[] = [
  'autonomy',
  'questioning',
  'judgment',
  'creativity',
  'perception',
  'collaboration',
];

const ABILITY_ICON_SIZE = 25;
const DEFAULT_ICON_SIZE = 16;

const ICON_SOURCE: Record<OckiIconName, number> = {
  streak: require('../../assets/images/ocki-icon-streak.png'),
  gem: require('../../assets/images/ocki-icon-gem.png'),
  energy: require('../../assets/images/ocki-icon-energy.png'),
  autonomy: require('../../assets/images/ocki-icon-autonomy.png'),
  questioning: require('../../assets/images/ocki-icon-questioning.png'),
  judgment: require('../../assets/images/ocki-icon-judgment.png'),
  creativity: require('../../assets/images/ocki-icon-creativity.png'),
  perception: require('../../assets/images/ocki-icon-perception.png'),
  collaboration: require('../../assets/images/ocki-icon-collaboration.png'),
};

const ICON_DIMENSIONS: Record<OckiIconName, { width: number; height: number }> = {
  streak: { width: 30, height: 30 },
  gem: { width: 30, height: 30 },
  energy: { width: 30, height: 30 },
  autonomy: { width: 64, height: 64 },
  questioning: { width: 64, height: 64 },
  judgment: { width: 64, height: 64 },
  creativity: { width: 64, height: 64 },
  perception: { width: 64, height: 64 },
  collaboration: { width: 64, height: 64 },
};

export function getOckiIconDimensions(name: OckiIconName) {
  const dim = ICON_DIMENSIONS[name];
  const target = ABILITY_ICON_NAMES.includes(name) ? ABILITY_ICON_SIZE : DEFAULT_ICON_SIZE;
  const scale = target / Math.max(dim.width, dim.height);
  return {
    width: Math.round(dim.width * scale),
    height: Math.round(dim.height * scale),
  };
}

export function OckiIcon({
  name,
  size,
  originalSize = false,
}: {
  name: OckiIconName;
  size?: number;
  withWrap?: boolean;
  originalSize?: boolean;
}) {
  const source = ICON_SOURCE[name];
  const dim = ICON_DIMENSIONS[name];
  const fallbackSize = ABILITY_ICON_NAMES.includes(name) ? ABILITY_ICON_SIZE : DEFAULT_ICON_SIZE;
  const target = Math.max(12, size ?? fallbackSize);
  const scale = target / Math.max(dim.width, dim.height);
  const renderWidth = Math.round(dim.width * scale);
  const renderHeight = Math.round(dim.height * scale);

  if (originalSize) {
    return <Image source={source} style={{ width: renderWidth, height: renderHeight }} resizeMode="contain" />;
  }
  return <Image source={source} style={{ width: renderWidth, height: renderHeight }} resizeMode="contain" />;
}

