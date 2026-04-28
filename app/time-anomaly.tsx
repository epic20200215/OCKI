import { Stack, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { OckiStateScene } from '@/components/ui/OckiStateScene';
import { logEvent } from '@/lib/analytics/telemetry';
import { trustClockAfterUserAck } from '@/lib/time/clockTrust';

export default function TimeAnomalyScreen() {
  const { t } = useTranslation();
  const router = useRouter();

  const acknowledge = async () => {
    logEvent('time_anomaly_ack', {});
    await trustClockAfterUserAck();
    router.replace('/(db)/(tabs)');
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <OckiStateScene badge={t('timeAnomaly.badge')} title={t('timeAnomaly.title')} body={t('timeAnomaly.body')} tone="lavender" note={t('timeAnomaly.warn')}>
        <PrimaryButton title={t('timeAnomaly.continue')} onPress={() => void acknowledge()} />
      </OckiStateScene>
    </>
  );
}
