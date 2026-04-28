import { DarkTheme, DefaultTheme, type Theme } from '@react-navigation/native';

import { OckiTheme } from '@/constants/OckiTheme';

/** Stack / header colors aligned with product tokens (light + dark). */
export function getNavigationTheme(scheme: 'light' | 'dark'): Theme {
  if (scheme === 'dark') {
    return {
      ...DarkTheme,
      colors: {
        ...DarkTheme.colors,
        primary: '#6EB5F9',
        background: '#151718',
        card: '#1E2022',
        text: '#ECEDEE',
        border: '#2C2C2E',
        notification: OckiTheme.color.negative,
      },
    };
  }

  return {
    ...DefaultTheme,
    colors: {
      ...DefaultTheme.colors,
      primary: OckiTheme.color.moodAiAccent,
      background: OckiTheme.color.surfacePlayful,
      card: OckiTheme.color.surfaceCard,
      text: OckiTheme.color.textOnPlayful,
      border: OckiTheme.color.outlineVariant,
      notification: OckiTheme.color.negative,
    },
  };
}
