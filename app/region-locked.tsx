import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { OckiStateScene } from '@/components/ui/OckiStateScene';
import { getRegionLabel } from '@/lib/regions/regionPresentation';
import { useUserStore } from '@/lib/stores/userStore';

export default function RegionLockedScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { regionId, required } = useLocalSearchParams<{ regionId?: string; required?: string }>();
  const rid = Array.isArray(regionId) ? regionId[0] : regionId;
  const req = Array.isArray(required) ? required[0] : required;
  const done = useUserStore((s) => s.lifetimeTaskCompletes);

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <OckiStateScene
        badge={t('regionLocked.badge')}
        title={t('regionLocked.headline')}
        body={t('regionLocked.body', {
          region: getRegionLabel(rid),
          required: req ?? '—',
          done,
        })}
        tone="warm">
        <PrimaryButton title={t('regionLocked.back')} tone="outline" onPress={() => router.back()} />
      </OckiStateScene>
    </>
  );
}
