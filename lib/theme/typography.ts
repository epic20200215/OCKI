import { Platform, type TextStyle } from 'react-native';

const NATIVE_DISPLAY_FALLBACK = 'OckiNotoSansSC-Bold';
const NATIVE_CARTOON_FONT = 'ZCOOLKuaiLe-Regular';
const NATIVE_TITLE_FONT = 'ZCOOLQingKeHuangYou-Regular';
const NATIVE_STORY_FONT = 'MaShanZheng-Regular';

function resolveFontFamily(_webFamily: string, nativeFamily = NATIVE_DISPLAY_FALLBACK) {
  return Platform.select({
    web: nativeFamily,
    default: nativeFamily,
  });
}

function withFontFamily(fontFamily: string | undefined): TextStyle {
  return fontFamily ? { fontFamily } : {};
}

export const OckiFontFamily = {
  body: undefined,
  uiBold: NATIVE_DISPLAY_FALLBACK,
  cartoon: resolveFontFamily('ZCOOL KuaiLe', NATIVE_CARTOON_FONT),
  title: resolveFontFamily('ZCOOL QingKe HuangYou', NATIVE_TITLE_FONT),
  story: resolveFontFamily('Ma Shan Zheng', NATIVE_STORY_FONT),
} as const;

export const OckiFontStyles = {
  fontBody: withFontFamily(OckiFontFamily.body),
  fontCartoon: withFontFamily(OckiFontFamily.cartoon),
  fontTitle: withFontFamily(OckiFontFamily.title),
  fontStory: withFontFamily(OckiFontFamily.story),
  fontUiBold: withFontFamily(OckiFontFamily.uiBold),
} as const;
