import { Stack, useRouter } from 'expo-router';
import { openDatabaseAsync } from 'expo-sqlite';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { OckiCard } from '@/components/ui/OckiCard';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { OckiStateScene } from '@/components/ui/OckiStateScene';
import { OckiTheme } from '@/constants/OckiTheme';
import { ConfigManager } from '@/lib/config/configManager';
import { getOckiDatabaseName } from '@/lib/db/databaseName';
import { insertGemTransaction } from '@/lib/db/gemTransactionRepository';
import { useEnergyStore } from '@/lib/stores/energyStore';
import { useUserStore } from '@/lib/stores/userStore';

export default function EnergyLowScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const tickRecovery = useEnergyStore((s) => s.tickRecovery);
  const addEnergy = useEnergyStore((s) => s.addEnergy);
  const energy = useEnergyStore((s) => s.current);
  const gems = useUserStore((s) => s.gems);
  const spendGems = useUserStore((s) => s.spendGems);
  const [buying, setBuying] = useState(false);
  const maxE = ConfigManager.economy.MAX_ENERGY;
  const purchaseCost = ConfigManager.economy.ENERGY_PURCHASE_COST;

  const purchaseEnergy = ConfigManager.economy.ENERGY_PER_PURCHASE;
  const canBuy = gems >= purchaseCost;

  const onBuyEnergy = async () => {
    if (buying || !spendGems(purchaseCost)) return;
    setBuying(true);
    addEnergy(purchaseEnergy);
    try {
      const db = await openDatabaseAsync(getOckiDatabaseName());
      await insertGemTransaction(db, {
        amount: -purchaseCost,
        type: 'spend',
        source: 'energy_purchase',
      });
    } catch {
      useUserStore.getState().addGems(purchaseCost);
      useEnergyStore.getState().addEnergy(-purchaseEnergy);
    } finally {
      setBuying(false);
    }
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <OckiStateScene title={t('energyLow.title')} tone="warm" mascotSize={160}>


        <View style={styles.stack}>
          <OckiCard tone="white" style={styles.innerCard}>
            <Text style={styles.stat}>{t('energyLow.current', { current: energy, max: maxE })}</Text>

          </OckiCard>
          <OckiCard tone="white" style={styles.innerCard}>
            <Text style={styles.cardTitle}>{t('energyLow.buy_title')}</Text>
            <Text style={styles.cardBody}>{t('energyLow.buy_body', { energy: purchaseEnergy, cost: purchaseCost, gems })}</Text>
            <PrimaryButton title={buying ? t('energyLow.buying') : t('energyLow.buy_cta')} onPress={() => void onBuyEnergy()} disabled={!canBuy || buying} />
            {buying ? <ActivityIndicator style={styles.loader} /> : null}
          </OckiCard>
          <PrimaryButton title={t('energyLow.refresh_state')} tone="outline" onPress={() => { tickRecovery(); router.back(); }} />

        </View>
      </OckiStateScene>
    </>
  );
}

const styles = StyleSheet.create({
  stack: {
    gap: 12,
  },
  innerCard: {
    gap: 8,
  },
  stat: {
    fontSize: 22,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
    textAlign: 'center',
  },

  cardTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  cardBody: {
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
  },
  loader: {
    marginTop: 6,
  },
});
