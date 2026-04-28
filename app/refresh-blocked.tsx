import { Stack, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { OckiStateScene } from '@/components/ui/OckiStateScene';
import { ConfigManager } from '@/lib/config/configManager';
import { useUserStore } from '@/lib/stores/userStore';
import { refreshCost } from '@/lib/domain/gems';

export default function RefreshBlockedScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const gems = useUserStore((s) => s.gems);
  const dailyRefreshCount = useUserStore((s) => s.dailyRefreshCount);
  const seq = ConfigManager.economy.REFRESH_COST_SEQUENCE;
  const nextCost = refreshCost(seq, dailyRefreshCount);

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <OckiStateScene badge={t('refreshBlocked.badge')} title={t('refreshBlocked.title')} body={t('refreshBlocked.body', { cost: nextCost, gems })} tone="lavender">
        <PrimaryButton title={t('refreshBlocked.back')} tone="outline" onPress={() => router.back()} />
      </OckiStateScene>
    </>
  );
}
