import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View } from 'react-native';

import { OckiCard } from '@/components/ui/OckiCard';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { ScreenScaffold } from '@/components/ui/ScreenScaffold';
import { SecondBatchIcon } from '@/components/ui/SecondBatchIcon';
import { SubPageHeader } from '@/components/ui/SubPageHeader';

import { OckiTheme } from '@/constants/OckiTheme';
import { ACHIEVEMENT_DEFS, achievementRewardGems } from '@/lib/achievements/catalog';
import { playUiEvent } from '@/lib/audio/uiEvents';
import { getRewardsConfig } from '@/lib/config/appConfig';
import {
  claimAchievement,
  getAchievement,
  type AchievementRow,
} from '@/lib/db/achievementRepository';
import { insertGemTransaction } from '@/lib/db/gemTransactionRepository';
import { useUserStore } from '@/lib/stores/userStore';
import { OckiFontStyles } from '@/lib/theme/typography';

export default function AchievementUnlockScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const db = useSQLiteContext();
  const addGems = useUserStore((s) => s.addGems);
  const { achievementId } = useLocalSearchParams<{ achievementId: string }>();
  const [row, setRow] = useState<AchievementRow | null>(null);
  const [claiming, setClaiming] = useState(false);
  const id = Array.isArray(achievementId) ? achievementId[0] : achievementId;
  const def = id ? ACHIEVEMENT_DEFS.find((item) => item.id === id) : undefined;
  const reward = useMemo(() => (def ? achievementRewardGems(def, getRewardsConfig()) : 0), [def]);
  const isPending = row?.claim_state === 'unlocked_unclaimed';

  useEffect(() => {
    if (id) void playUiEvent('achievement_unlock');
  }, [id]);

  useEffect(() => {
    let active = true;
    if (!id) {
      setRow(null);
      return;
    }
    void getAchievement(db, id).then((next) => {
      if (active) setRow(next);
    });
    return () => {
      active = false;
    };
  }, [db, id]);

  const handleClaim = async () => {
    if (!id || !def || !isPending || claiming) {
      router.back();
      return;
    }
    setClaiming(true);
    const claimedAt = new Date().toISOString();
    try {
      await claimAchievement(db, id, claimedAt);
      if (reward > 0) {
        addGems(reward);
        await insertGemTransaction(db, {
          amount: reward,
          type: 'earn',
          source: `achievement_${id}`,
          created_at: claimedAt,
        });
      }
      setRow((current) =>
        current
          ? {
              ...current,
              claim_state: 'claimed',
              claimed_at: claimedAt,
              gems_applied_at: claimedAt,
            }
          : current
      );
    } finally {
      setClaiming(false);
    }
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <ScreenScaffold scroll={false}>
        <SubPageHeader title={t('achievementUnlock.title')} />
        <View style={styles.wrap}>
          <OckiCard tone="yellow" style={styles.card}>
            <View style={styles.iconWrap}>
              {def ? <SecondBatchIcon id={def.iconId} size={48} /> : null}
            </View>

            <Text style={styles.badge}>{t('achievementUnlock.title')}</Text>
            <Text style={styles.headline}>
              {def ? t(def.titleKey as never) : t('achievementUnlock.generic')}
            </Text>
            <Text style={styles.body}>{def ? t(def.descKey as never) : t('achievementUnlock.body')}</Text>
            {def ? (
              <Text style={styles.rewardText}>
                {t('achievementUnlock.reward', {
                  reward,
                  defaultValue: '领取后可获得 {{reward}} 晶币',
                })}
              </Text>
            ) : null}
            {row ? (
              <View style={[styles.statePill, isPending && styles.statePillPending]}>
                <Text style={styles.statePillText}>
                  {isPending
                    ? t('achievementUnlock.pending', { defaultValue: '待领取' })
                    : t('achievementUnlock.claimed', { defaultValue: '已领取' })}
                </Text>
              </View>
            ) : null}
            <PrimaryButton
              title={
                isPending
                  ? claiming
                    ? t('achievementUnlock.claiming', { defaultValue: '领取中...' })
                    : t('achievementUnlock.claim_now', { defaultValue: '立即领取' })
                  : t('achievementUnlock.cta')
              }
              onPress={isPending ? () => void handleClaim() : () => router.back()}
              style={styles.button}
            />
          </OckiCard>
        </View>
      </ScreenScaffold>
    </>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    justifyContent: 'center',
  },
  card: {
    alignItems: 'center',
  },
  iconWrap: {
    width: 74,
    height: 74,
    borderRadius: 26,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: OckiTheme.color.surfaceCard,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  badge: {
    ...OckiFontStyles.fontCartoon,
    fontSize: 12,
    fontWeight: '900',
    color: OckiTheme.color.moodAiAccent,
  },
  headline: {
    ...OckiFontStyles.fontStory,
    marginTop: 8,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
    textAlign: 'center',
  },
  body: {
    marginTop: 10,
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
    textAlign: 'center',
  },
  rewardText: {
    ...OckiFontStyles.fontCartoon,
    marginTop: 10,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '800',
    color: OckiTheme.color.outlineStrong,
  },
  statePill: {
    marginTop: 10,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: OckiTheme.color.surfaceCard,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  statePillPending: {
    backgroundColor: '#FFCF85',
  },
  statePillText: {
    ...OckiFontStyles.fontTitle,
    fontSize: 12,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  button: {
    marginTop: 14,
    alignSelf: 'stretch',
  },
});
