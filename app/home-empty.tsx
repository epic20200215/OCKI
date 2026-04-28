import { Stack, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { OckiStateScene } from '@/components/ui/OckiStateScene';

export default function HomeEmptyScreen() {
  const { t } = useTranslation();
  const router = useRouter();

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <OckiStateScene badge={t('homeEmpty.badge')} title={t('homeEmpty.title')} body={t('homeEmpty.body')} tone="mint" note={t('homeEmpty.tip')}>
        <PrimaryButton title={t('homeEmpty.cta')} onPress={() => router.replace('/(db)/(tabs)')} />
      </OckiStateScene>
    </>
  );
}
