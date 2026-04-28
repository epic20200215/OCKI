import { Stack, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useTranslation } from 'react-i18next';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { OckiCard } from '@/components/ui/OckiCard';
import { OckiIcon } from '@/components/ui/OckiIcon';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { OckiStateScene } from '@/components/ui/OckiStateScene';
import { OckiTheme } from '@/constants/OckiTheme';
import { ConfigManager } from '@/lib/config/configManager';
import { insertGemTransaction } from '@/lib/db/gemTransactionRepository';
import { playUiTap } from '@/lib/audio/uiFeedback';
import { insertStreakRepair } from '@/lib/db/streakRepairRepository';
import { useUserStore } from '@/lib/stores/userStore';

export default function StreakBrokenScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const db = useSQLiteContext();
  const pending = useUserStore((s) => s.pendingStreakBroken);
  const gems = useUserStore((s) => s.gems);
  const repairStreakWithGems = useUserStore((s) => s.repairStreakWithGems);
  const dismissPendingStreakBroken = useUserStore((s) => s.dismissPendingStreakBroken);
  const buyStreakFreeze = useUserStore((s) => s.buyStreakFreeze);
  const freezeCost = ConfigManager.economy.STREAK_FREEZE_COST;

  if (!pending) {
    return (
      <>
        <Stack.Screen options={{ headerShown: false }} />
        <OckiStateScene badge={t('streakBroken.badge')} title={t('streakBroken.title')} body={t('streakBroken.none')} tone="lavender">
          <PrimaryButton title={t('streakBroken.back')} tone="outline" onPress={() => router.replace('/(db)/(tabs)')} />
        </OckiStateScene>
      </>
    );
  }

  const canRepair = gems >= pending.repairCost;

  const onRepair = async () => {
    const ok = repairStreakWithGems(new Date());
    if (ok) {
      try {
        await insertGemTransaction(db, {
          amount: -pending.repairCost,
          type: 'spend',
          source: 'streak_repair',
        });
      } catch {
        /* noop */
      }
      await insertStreakRepair(db, pending.lostStreak, pending.repairCost, new Date().toISOString());
      router.replace('/(db)/(tabs)');
    }
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <OckiStateScene
        title={t('streakBroken.headline')}
        body={t('streakBroken.lost', { n: pending.lostStreak })}
        tone="warm"
        mascotSize={164}
        titleStyle={styles.headlinePurple}>
        <OckiCard tone="white" style={styles.infoCard}>
          <View style={styles.priceRow}>
            <Text style={styles.pricePrefix}>{t('streakBroken.repair_cost_prefix', { cost: pending.repairCost })}</Text>
            <OckiIcon name="gem" size={16} />
            <Text style={styles.pricePrefix}>{t('streakBroken.repair_cost_suffix', { gems })}</Text>
          </View>
          <Text style={styles.tip}>{t('streakBroken.tip')}</Text>
        </OckiCard>
        <PrimaryButton title={t('streakBroken.repair_cta')} onPress={() => void onRepair()} disabled={!canRepair} />
        <Pressable
          style={styles.freezeButton}
          onPressIn={() => void playUiTap()}
          onPress={() => {
            const ok = buyStreakFreeze();
            if (ok) {
              void insertGemTransaction(db, {
                amount: -freezeCost,
                type: 'spend',
                source: 'streak_freeze_buy',
              });
            }
            Alert.alert(
              ok ? t('streakBroken.freeze_ok_title') : t('streakBroken.freeze_fail_title'),
              ok ? t('streakBroken.freeze_ok_body') : t('streakBroken.freeze_fail_body')
            );
          }}>
          <View style={styles.freezeButtonInner}>
            <Text style={styles.freezeButtonText}>{t('streakBroken.buy_freeze')}</Text>
            <Text style={styles.freezeButtonText}>（{freezeCost}</Text>
            <OckiIcon name="gem" size={16} />
            <Text style={styles.freezeButtonText}>）</Text>
          </View>
        </Pressable>
        <PrimaryButton
          title={t('streakBroken.dismiss')}
          tone="outline"
          onPress={() => {
            dismissPendingStreakBroken();
            router.replace('/(db)/(tabs)');
          }}
        />
      </OckiStateScene>
    </>
  );
}

const styles = StyleSheet.create({
  headlinePurple: {
    color: '#7A57C8',
  },
  infoCard: {
    gap: 6,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  pricePrefix: {
    fontSize: 18,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
    textAlign: 'center',
  },
  tip: {
    fontSize: 13,
    lineHeight: 20,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
    textAlign: 'center',
  },
  freezeButton: {
    minHeight: 56,
    borderRadius: 16,
    borderWidth: 4,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  freezeButtonInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  freezeButtonText: {
    fontSize: 20,
    lineHeight: 24,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
});
