import type { ImageSourcePropType } from 'react-native';

export const UI_EDITOR_BUNDLED_ASSETS: Record<string, ImageSourcePropType> = {
  'ocki-small': require('../../assets/images/ocki-small.png'),
  'ocki-start': require('../../assets/images/ocki-start.png'),
  'ocki-male': require('../../assets/images/ocki-male.png'),
  'ocki-female': require('../../assets/images/ocki-female.png'),
};

export const UI_EDITOR_ASSET_KEYS = Object.keys(UI_EDITOR_BUNDLED_ASSETS);
