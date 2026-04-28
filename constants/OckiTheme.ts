import { Platform, type ViewStyle } from 'react-native';

const INK = '#212446';
const SKY = '#68A7E8';
const LILAC = '#D9D3E5';
const CREAM = '#FFF8EF';
const PEACH = '#F8E3CB';
const MINT = '#DDF0E2';
const LEMON = '#F8D44E';
const LAVENDER = '#E5DCF8';
const MUTED = '#EEEAF4';
const SUBTEXT = '#746E84';

export const OckiTheme = {
  color: {
    brandPrimary: SKY,
    brandDeep: '#4C8FD9',
    brandInk: INK,
    positive: '#46C86A',
    negative: '#FF6D70',
    warning: LEMON,
    surfaceBackground: LILAC,
    surfacePlayful: LILAC,
    surfaceCard: CREAM,
    textPrimary: INK,
    textSecondary: SUBTEXT,
    textOnPlayful: INK,
    moodAiSoft: '#E9E0FA',
    moodAiAccent: '#7B72E6',
    moodLearnAccent: '#E7A244',
    moodSurfaceContainer: '#EDE6F8',
    energyOverflow: LEMON,
    taskMainStroke: LEMON,
    tabInactive: '#8A839A',
    outlineVariant: '#C8C1D8',
    outlineStrong: INK,
    surfaceWarm: PEACH,
    surfaceMint: MINT,
    surfaceBlue: '#78AAE9',
    surfaceYellow: LEMON,
    surfaceLavender: LAVENDER,
    surfaceMuted: MUTED,
    paperDot: '#C7C1D3',
    cloud: '#F7F3FB',
    blush: '#E6A341',
    shadow: '#2A2944',
  },
  fontSize: {
    display: 40,
    h1: 32,
    h2: 26,
    h3: 20,
    body: 15,
    caption: 13,
    mini: 11,
  },
  radius: {
    card: 28,
    button: 18,
    modal: 26,
    pill: 18,
    bubble: 22,
  },
  spacing: {
    module: 16,
    cardPadding: 16,
    screenHorizontal: 18,
    screenTop: 18,
  },
  touchTarget: {
    minHeight: 52,
    secondaryHeight: 40,
  },
} as const;

export const sketchCardShadow: ViewStyle = Platform.select({
  ios: {
    shadowColor: OckiTheme.color.shadow,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.18,
    shadowRadius: 0,
  },
  android: {
    elevation: 5,
  },
  default: {},
});

export const thickBorder = {
  borderWidth: 3,
  borderColor: OckiTheme.color.outlineStrong,
} as const;

export type OckiThemeType = typeof OckiTheme;
