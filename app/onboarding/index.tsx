import { useRouter } from 'expo-router';
import { useEffect } from 'react';

import { StitchSplashScreen } from '@/components/splash/StitchSplashScreen';

const AUTO_ADVANCE_MS = 2000;

export default function OnboardingSplashScreen() {
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => {
      router.replace('/onboarding/age');
    }, AUTO_ADVANCE_MS);
    return () => clearTimeout(timer);
  }, [router]);

  return <StitchSplashScreen />;
}
