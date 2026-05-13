import { ThemeProvider } from '@react-navigation/native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import { I18nextProvider, useTranslation } from 'react-i18next';
import { Platform, useColorScheme as useNativeColorScheme } from 'react-native';
import 'react-native-reanimated';

import { UiEditorShell } from '@/components/ui/editor/UiEditorShell';
import { StitchSplashScreen } from '@/components/splash/StitchSplashScreen';
import { WebPreviewShell } from '@/components/web/WebPreviewShell';
import {
  flushAnalyticsQueue,
  hydrateRemoteConfig,
  logEvent,
  subscribeAnalyticsFlushOnBackground,
} from '@/lib/analytics/telemetry';
import { preloadUiSounds } from '@/lib/audio/sfx';
import { i18n, initI18n } from '@/lib/i18n';
import { useUserStore } from '@/lib/stores/userStore';
import { getNavigationTheme } from '@/lib/theme/navigationTheme';
import '@/lib/theme/loadCartoonFonts';

export { ErrorBoundary } from 'expo-router';

export const unstable_settings = {
  initialRouteName: 'index',
};

void SplashScreen.preventAutoHideAsync().catch(() => {});

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      gcTime: 10 * 60_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

const I18N_FAILSAFE_MS = 2500;
const MIN_BOOT_SPLASH_MS = 1100;

function I18nBootFallback() {
  return <StitchSplashScreen />;
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    'OckiNotoSansSC-Bold': require('../assets/fonts/NotoSansSC-Bold.otf'),
    'ZCOOLKuaiLe-Regular': require('../assets/fonts/ZCOOLKuaiLe-Regular.ttf'),
    'ZCOOLQingKeHuangYou-Regular': require('../assets/fonts/ZCOOLQingKeHuangYou-Regular.ttf'),
    'MaShanZheng-Regular': require('../assets/fonts/MaShanZheng-Regular.ttf'),
  });
  const [i18nReady, setI18nReady] = useState(false);
  const [bootSplashDone, setBootSplashDone] = useState(false);
  const localeOverride = useUserStore((s) => s.localeOverride);

  useEffect(() => {
    const t = setTimeout(() => setBootSplashDone(true), MIN_BOOT_SPLASH_MS);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const fail = setTimeout(() => {
      if (!cancelled) {
        setI18nReady(true);
      }
    }, I18N_FAILSAFE_MS);
    void initI18n(localeOverride)
      .then(() => {
        if (!cancelled) setI18nReady(true);
      })
      .catch(() => {
        if (!cancelled) setI18nReady(true);
      })
      .finally(() => {
        clearTimeout(fail);
      });
    return () => {
      cancelled = true;
      clearTimeout(fail);
    };
  }, [localeOverride]);

  /** 在 i18n 完成前也收起原生闪屏，避免系统启动图下盖住空白 */
  useEffect(() => {
    if (i18nReady) return;
    const id = requestAnimationFrame(() => {
      void SplashScreen.hideAsync().catch(() => {});
    });
    return () => cancelAnimationFrame(id);
  }, [i18nReady]);

  useEffect(() => {
    if (!i18nReady || !bootSplashDone) return;
    void SplashScreen.hideAsync().catch(() => {});
    void preloadUiSounds();
  }, [bootSplashDone, i18nReady]);

  /** 仅收起原生闪屏，避免个别 ROM 上 hide 未触发时长时间白屏 */
  useEffect(() => {
    const t = setTimeout(() => {
      void SplashScreen.hideAsync().catch(() => {});
    }, 14_000);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    void hydrateRemoteConfig();
    logEvent('app_launch', {});
    const unsub = subscribeAnalyticsFlushOnBackground();
    return () => {
      unsub();
      void flushAnalyticsQueue();
    };
  }, []);

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;

    const elements = [
      document.documentElement,
      document.body,
      document.getElementById('root'),
      document.getElementById('expo-root'),
    ].filter(Boolean) as HTMLElement[];
    const previous = elements.map((element) => ({
      element,
      height: element.style.height,
      minHeight: element.style.minHeight,
      margin: element.style.margin,
      overflow: element.style.overflow,
      width: element.style.width,
    }));

    elements.forEach((element) => {
      element.style.width = '100%';
      element.style.height = '100%';
      element.style.minHeight = '100%';
      element.style.margin = '0';
      element.style.overflow = 'hidden';
    });

    return () => {
      previous.forEach(({ element, height, minHeight, margin, overflow, width }) => {
        element.style.width = width;
        element.style.height = height;
        element.style.minHeight = minHeight;
        element.style.margin = margin;
        element.style.overflow = overflow;
      });
    };
  }, []);

  if (!fontsLoaded || !i18nReady || !bootSplashDone) {
    return <I18nBootFallback />;
  }

  return (
    <I18nextProvider i18n={i18n}>
      <QueryClientProvider client={queryClient}>
        <RootLayoutNav />
      </QueryClientProvider>
    </I18nextProvider>
  );
}

function RootLayoutNav() {
  const { t } = useTranslation();
  const colorScheme = useNativeColorScheme() ?? 'light';
  const uiEditorEnabled = Platform.OS === 'web' || __DEV__ || process.env.EXPO_PUBLIC_UI_EDITOR === '1';
  const webDeviceFrameEnabled = Platform.OS === 'web' && process.env.EXPO_PUBLIC_WEB_DEVICE_FRAME === '1';

  const stack = uiEditorEnabled ? (
    <UiEditorShell>
        <Stack>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="preview-home" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding" options={{ headerShown: false }} />
        <Stack.Screen name="(db)" options={{ headerShown: false }} />
        <Stack.Screen name="settings" options={{ headerShown: false }} />
        <Stack.Screen
          name="modal"
          options={{ presentation: 'modal', title: t('about.title', { defaultValue: '说明' }) }}
        />
        <Stack.Screen
          name="privacy"
          options={{ title: t('privacy.title', { defaultValue: '隐私' }) }}
        />
      </Stack>
    </UiEditorShell>
  ) : (
    <Stack>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="preview-home" options={{ headerShown: false }} />
      <Stack.Screen name="onboarding" options={{ headerShown: false }} />
      <Stack.Screen name="(db)" options={{ headerShown: false }} />
      <Stack.Screen name="settings" options={{ headerShown: false }} />
      <Stack.Screen
        name="modal"
        options={{ presentation: 'modal', title: t('about.title', { defaultValue: '说明' }) }}
      />
      <Stack.Screen
        name="privacy"
        options={{ title: t('privacy.title', { defaultValue: '隐私' }) }}
      />
    </Stack>
  );

  return (
    <ThemeProvider value={getNavigationTheme(colorScheme === 'dark' ? 'dark' : 'light')}>
      {webDeviceFrameEnabled ? <WebPreviewShell>{stack}</WebPreviewShell> : stack}
    </ThemeProvider>
  );
}
