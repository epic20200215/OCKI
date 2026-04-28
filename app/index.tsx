import { Redirect } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Platform } from 'react-native';

import { StitchSplashScreen } from '@/components/splash/StitchSplashScreen';
import { useUserStore } from '@/lib/stores/userStore';
import { validateClockOnLaunch } from '@/lib/time/clockTrust';

const HYDRATE_FAILSAFE_MS = 2500;
const CLOCK_FAILSAFE_MS = 2000;
/** 避免个别平台导航容器就绪事件异常时卡在启动页。 */
/** Use the tab-group root to land on its index screen without falling into `+not-found`. */
const HOME_TAB_HREF = '/(db)/(tabs)';
const WEB_HOME_HREF = '/preview-home';
const ONBOARDING_HREF = '/onboarding';
const TIME_ANOMALY_HREF = '/time-anomaly';

export default function GateScreen() {
  const onboardingCompleted = useUserStore((s) => s.onboardingCompleted);
  const [hydrated, setHydrated] = useState(useUserStore.persist.hasHydrated());
  const [clockOk, setClockOk] = useState<boolean | null>(null);

  useEffect(() => {
    const fail = setTimeout(() => {
      setHydrated(true);
    }, HYDRATE_FAILSAFE_MS);
    const unsub = useUserStore.persist.onFinishHydration(() => {
      clearTimeout(fail);
      setHydrated(true);
    });
    if (useUserStore.persist.hasHydrated()) {
      clearTimeout(fail);
      setHydrated(true);
    }
    return () => {
      clearTimeout(fail);
      unsub();
    };
  }, []);

  useEffect(() => {
    let alive = true;
    const fail = setTimeout(() => {
      if (alive) {
        setClockOk(true);
      }
    }, CLOCK_FAILSAFE_MS);
    void validateClockOnLaunch()
      .then((r) => {
        clearTimeout(fail);
        if (alive) setClockOk(r.ok);
      })
      .catch(() => {
        clearTimeout(fail);
        if (alive) setClockOk(true);
      });
    return () => {
      alive = false;
      clearTimeout(fail);
    };
  }, []);

  const targetHref = useMemo(() => {
    if (Platform.OS === 'web') return WEB_HOME_HREF;
    if (!hydrated || clockOk === null) return null;
    if (!clockOk) return TIME_ANOMALY_HREF;
    return onboardingCompleted ? HOME_TAB_HREF : ONBOARDING_HREF;
  }, [clockOk, hydrated, onboardingCompleted]);

  if (targetHref) {
    return <Redirect href={targetHref as never} />;
  }

  return <StitchSplashScreen />;
}
