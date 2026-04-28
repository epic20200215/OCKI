import { Stack, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { OckiStateScene } from '@/components/ui/OckiStateScene';

export default function OfflineErrorScreen() {
  const { t } = useTranslation();
  const router = useRouter();

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <OckiStateScene badge={t('offline.badge')} title={t('offline.title')} body={t('offline.body')} tone="warm" note={t('offline.tip')}>
        <PrimaryButton title={t('offline.retry')} tone="outline" onPress={() => router.back()} />
      </OckiStateScene>
    </>
  );
}
