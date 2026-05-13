import Ionicons from '@expo/vector-icons/Ionicons';
import { Stack, useFocusEffect, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { OckiCard } from '@/components/ui/OckiCard';
import { ScreenScaffold } from '@/components/ui/ScreenScaffold';
import { SecondBatchIcon } from '@/components/ui/SecondBatchIcon';
import { SubPageHeader } from '@/components/ui/SubPageHeader';
import { OckiTheme } from '@/constants/OckiTheme';
import { playUiTap } from '@/lib/audio/uiFeedback';
import { ACHIEVEMENT_DEFS } from '@/lib/achievements/catalog';
import { listAchievements, type AchievementRow } from '@/lib/db/achievementRepository';
import { OckiFontStyles } from '@/lib/theme/typography';

const RARITY_TONE = {
  common: 'warm',
  uncommon: 'lavender',
  rare: 'mint',
  epic: 'blue',
  legendary: 'yellow',
} as const;

export default function AchievementsScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const db = useSQLiteContext();
  const [achievementMap, setAchievementMap] = useState<Record<string, AchievementRow>>({});
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const rows = await listAchievements(db);
    setAchievementMap(
      Object.fromEntries(rows.map((row) => [row.achievement_id, row] as const))
    );
    setLoading(false);
  }, [db]);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      void load();
    }, [load])
  );

  const unlockedCount = useMemo(
    () => ACHIEVEMENT_DEFS.filter((item) => !!achievementMap[item.id]).length,
    [achievementMap]
  );
  const unclaimedCount = useMemo(
    () =>
      Object.values(achievementMap).filter(
        (achievement) => achievement.claim_state === 'unlocked_unclaimed'
      ).length,
    [achievementMap]
  );

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <ScreenScaffold scroll>
        <SubPageHeader title={t('achievements.title')} />
        <OckiCard tone="warm" style={styles.heroCard}>
          <View style={styles.heroIconWrap}>
            <Ionicons name="ribbon-outline" size={24} color={OckiTheme.color.outlineStrong} />
          </View>
          <Text style={styles.heroTitle}>{t('achievements.title')}</Text>
          <Text style={styles.heroBody}>{t('achievements.subtitle')}</Text>
          <View style={styles.progressPill}>
            <Text style={styles.progressPillText}>{t('achievements.progress', { unlocked: unlockedCount, total: ACHIEVEMENT_DEFS.length })}</Text>
          </View>
          {unclaimedCount > 0 ? (
            <View style={styles.pendingPill}>
              <Text style={styles.pendingPillText}>
                {t('achievements.pending_count', { count: unclaimedCount })}
              </Text>
            </View>
          ) : null}
        </OckiCard>

        {loading ? (
          <View style={styles.loadingWrap}>
            <ActivityIndicator />
          </View>
        ) : (
          <View style={styles.grid}>
            {ACHIEVEMENT_DEFS.map((achievement) => {
              const row = achievementMap[achievement.id];
              const isUnlocked = !!row;
              const isPending = row?.claim_state === 'unlocked_unclaimed';
              const tone = RARITY_TONE[achievement.rarity];
              const rarityLabel = t(`achievements.rarity_${achievement.rarity}` as never);
              const content = (
                <>
                  <View style={styles.cardTopRow}>
                    <View style={styles.cardIconWrap}>
                      <SecondBatchIcon id={achievement.iconId} size={28} />
                    </View>
                    <View style={styles.cardMeta}>
                      <Text style={styles.cardTitle}>{t(achievement.titleKey as never)}</Text>
                      <Text style={styles.cardSub}>{t(achievement.descKey as never)}</Text>
                    </View>
                  </View>
                  <View style={styles.cardFooter}>
                    <View
                      style={[
                        styles.statePill,
                        isUnlocked && styles.statePillOn,
                        isPending && styles.statePillPending,
                      ]}>
                      <Text style={styles.statePillText}>
                        {isPending
                          ? t('achievements.pending')
                          : isUnlocked
                            ? t('achievements.unlocked')
                            : t('achievements.locked')}
                      </Text>
                    </View>
                    <Text style={styles.rarityText}>{rarityLabel}</Text>
                  </View>
                </>
              );

              return isUnlocked ? (
                <Pressable
                  key={achievement.id}
                  onPressIn={() => void playUiTap()}
                  onPress={() =>
                    router.push({
                      pathname: '/achievement-unlock/[achievementId]',
                      params: { achievementId: achievement.id },
                    })
                  }>
                  <OckiCard tone={tone} style={styles.card}>
                    {content}
                  </OckiCard>
                </Pressable>
              ) : (
                <OckiCard key={achievement.id} tone="white" style={[styles.card, styles.cardLocked]}>
                  {content}
                </OckiCard>
              );
            })}
          </View>
        )}
      </ScreenScaffold>
    </>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    marginBottom: 16,
    alignItems: 'center',
    gap: 8,
  },
  heroIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 20,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: OckiTheme.color.surfaceCard,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroTitle: {
    ...OckiFontStyles.fontTitle,
    fontSize: 28,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  heroBody: {
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
    textAlign: 'center',
  },
  progressPill: {
    marginTop: 4,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: OckiTheme.color.surfaceCard,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  progressPillText: {
    ...OckiFontStyles.fontCartoon,
    fontSize: 12,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  pendingPill: {
    borderRadius: 999,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFE58F',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  pendingPillText: {
    ...OckiFontStyles.fontCartoon,
    fontSize: 12,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  loadingWrap: {
    minHeight: 280,
    justifyContent: 'center',
    alignItems: 'center',
  },
  grid: {
    gap: 12,
    paddingBottom: 12,
  },
  card: {
    gap: 12,
  },
  cardLocked: {
    opacity: 0.55,
  },
  cardTopRow: {
    flexDirection: 'row',
    gap: 12,
  },
  cardIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: OckiTheme.color.surfaceCard,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardMeta: {
    flex: 1,
  },
  cardTitle: {
    ...OckiFontStyles.fontTitle,
    fontSize: 20,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  cardSub: {
    marginTop: 6,
    fontSize: 13,
    lineHeight: 20,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  statePill: {
    borderRadius: 999,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: OckiTheme.color.surfaceCard,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  statePillOn: {
    backgroundColor: OckiTheme.color.surfaceYellow,
  },
  statePillPending: {
    backgroundColor: '#FFCF85',
  },
  statePillText: {
    ...OckiFontStyles.fontTitle,
    fontSize: 11,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  rarityText: {
    fontSize: 12,
    fontWeight: '800',
    color: OckiTheme.color.textSecondary,
  },
});
