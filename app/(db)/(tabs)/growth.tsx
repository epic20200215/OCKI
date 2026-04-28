import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';

import { useTranslation } from 'react-i18next';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { SixAbilityRadar } from '@/components/growth/SixAbilityRadar';
import { OckiCard } from '@/components/ui/OckiCard';
import { OckiIcon, type OckiIconName } from '@/components/ui/OckiIcon';
import { MotionAttention, MotionPop, MotionPressable } from '@/components/ui/OckiMotion';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { TabScreenScaffold } from '@/components/ui/TabScreenScaffold';

import { OckiTheme } from '@/constants/OckiTheme';
import { ACHIEVEMENT_DEFS, achievementProgress } from '@/lib/achievements/catalog';
import { playUiEvent } from '@/lib/audio/uiEvents';
import { playUiTap } from '@/lib/audio/uiFeedback';
import { getExplorationLicenseConfig, getRankConfig } from '@/lib/config/appConfig';
import { countUnclaimedAchievements } from '@/lib/db/achievementRepository';


import {
  abilityRankSnapshot,
  compareRankSnapshot,
  nextRankSnapshot,
  normalizeRankSnapshot,
  rankStepValue,
  rankThresholdKey,
  type RankSnapshot,
} from '@/lib/domain/rankDisplay';
import { useUserStore } from '@/lib/stores/userStore';



import type { SixAbilities } from '@/lib/domain/rank';

const ORDER: (keyof SixAbilities)[] = ['autonomy', 'questioning', 'judgment', 'creativity', 'perception', 'collaboration'];

function totalNow(abilities: SixAbilities) {
  return abilities.autonomy + abilities.questioning + abilities.judgment + abilities.creativity + abilities.perception + abilities.collaboration;
}

function rankToneByIndex(index: number) {
  const tones = ['#B9B6F4', '#9FC8FF', '#8ED9D2', '#FFD59D', '#E8BEFF', '#BEE38E', '#F7B6D2', '#A9CCFF', '#FFD9A8'];
  return tones[index] ?? '#B9B6F4';
}

function resolveNextTarget(rankNameKey: string, starCount: number) {
  const rank = getRankConfig();
  const names = rank.RANK_NAMES;
  const ri = Math.max(0, names.indexOf(rankNameKey));
  const thisKey = rankThresholdKey(names[ri] ?? 'rank_apprentice');
  const thisEntry = rank.RANK_THRESHOLDS[thisKey as keyof typeof rank.RANK_THRESHOLDS];
  const thisStars = thisEntry?.stars ?? [];
  const maxStars = thisStars.length;
  let target: number[] | undefined = thisStars[starCount];

  if (!target && starCount >= maxStars) {
    const isEndgame = ri === names.length - 1;
    if (isEndgame && thisStars.length) {
      const base = thisStars[thisStars.length - 1];
      const levels = starCount - maxStars + 1;
      const increment = Math.max(1, rank.ENDGAME_INCREMENT || 0);
      return base.map((v) => v + increment * levels);
    }
    const nextKey = rankThresholdKey(names[ri + 1] ?? '');
    const nextEntry = rank.RANK_THRESHOLDS[nextKey as keyof typeof rank.RANK_THRESHOLDS];
    target = nextEntry?.stars?.[0];
  }
  return target;
}



function nextStarProgress(abilities: SixAbilities, target: number[] | undefined) {
  const vals = [abilities.autonomy, abilities.questioning, abilities.judgment, abilities.creativity, abilities.perception, abilities.collaboration];
  if (!target) {
    const now = totalNow(abilities);
    const fallbackTarget = now + getRankConfig().ENDGAME_INCREMENT;
    return { percent: 100, now, target: fallbackTarget };
  }

  const ratio = vals.reduce((sum, v, i) => sum + Math.min(1, v / Math.max(1, target[i] ?? 1)), 0) / vals.length;
  return {
    percent: Math.max(0, Math.min(100, Math.round(ratio * 100))),
    now: vals.reduce((a, b) => a + b, 0),
    target: target.reduce((a, b) => a + b, 0),
  };
}

function nextGapHint(abilities: SixAbilities, target: number[] | undefined) {
  if (!target) return null;
  const vals = [abilities.autonomy, abilities.questioning, abilities.judgment, abilities.creativity, abilities.perception, abilities.collaboration];
  const gaps = target.map((v, i) => Math.max(0, Number((v - (vals[i] ?? 0)).toFixed(1))));
  let maxIdx = -1;
  let maxGap = 0;
  gaps.forEach((g, i) => {
    if (g > maxGap) {
      maxGap = g;
      maxIdx = i;
    }
  });
  if (maxIdx < 0 || maxGap <= 0) return null;
  return { abilityKey: ORDER[maxIdx], value: maxGap };
}

function rankStepIndex(snapshot: RankSnapshot) {
  return snapshot.rankNameKey + '::' + snapshot.starCount;
}

function formatGrowthTime(iso: string, locale: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '--:--';
  return new Intl.DateTimeFormat(locale.startsWith('zh') ? 'zh-CN' : 'en-US', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
}

export default function GrowthTab() {

  const { t, i18n } = useTranslation();
  const router = useRouter();
  const db = useSQLiteContext();

  const abilities = useUserStore((s) => s.abilities);

  const streak = useUserStore((s) => s.streak);
  const lifetimeTaskCompletes = useUserStore((s) => s.lifetimeTaskCompletes);
  const evolutionRankNameKey = useUserStore((s) => s.evolutionRankNameKey);
  const evolutionStarCount = useUserStore((s) => s.evolutionStarCount);
  const explorationLicense = useUserStore((s) => s.explorationLicense);
  const pendingLicensePromotionLevel = useUserStore((s) => s.pendingLicensePromotionLevel);
  const abilityPlacement = useUserStore((s) => s.abilityPlacement);
  const firstMainlineGuided = useUserStore((s) => s.firstMainlineGuided);
  const firstGrowthGuided = useUserStore((s) => s.firstGrowthGuided);
  const dailyGuidedCompleted = useUserStore((s) => s.dailyGuidedCompleted);
  const firstRankAnimationSeen = useUserStore((s) => s.firstRankAnimationSeen);
  const completedStructuredTaskIds = useUserStore((s) => s.completedStructuredTaskIds);
  const markFirstGrowthGuided = useUserStore((s) => s.markFirstGrowthGuided);
  const markDailyGuidedCompleted = useUserStore((s) => s.markDailyGuidedCompleted);
  const markFirstRankAnimationSeen = useUserStore((s) => s.markFirstRankAnimationSeen);
  const clearPendingLicensePromotion = useUserStore((s) => s.clearPendingLicensePromotion);
  const syncStructuredTaskRail = useUserStore((s) => s.syncStructuredTaskRail);
  const loginDays = useUserStore((s) => s.loginDays);
  const regionTaskCounts = useUserStore((s) => s.regionTaskCounts);
  const growthLogs = useUserStore((s) => s.growthLogs);
  const setEvolutionProgress = useUserStore((s) => s.setEvolutionProgress);
  const rankConfig = getRankConfig();
  const licenseConfig = getExplorationLicenseConfig();

  const [feedback, setFeedback] = useState<{ to: RankSnapshot; stepCount: number; rankUp: boolean } | null>(null);
  const [unclaimedAchievementCount, setUnclaimedAchievementCount] = useState(0);

  const achievedRank = useMemo(() => abilityRankSnapshot(abilities, rankConfig), [abilities, rankConfig]);
  const evolvedRank = useMemo(() => {
    const normalized = normalizeRankSnapshot({ rankNameKey: evolutionRankNameKey, starCount: evolutionStarCount }, rankConfig);
    return compareRankSnapshot(normalized, achievedRank, rankConfig) > 0 ? achievedRank : normalized;
  }, [achievedRank, evolutionRankNameKey, evolutionStarCount, rankConfig]);

  const evolvableSteps = useMemo(() => {
    const list: RankSnapshot[] = [];
    const seen = new Set<string>();
    let cursor: RankSnapshot | null = evolvedRank;
    while (cursor) {
      const next = nextRankSnapshot(cursor, rankConfig);
      if (!next) break;
      if (compareRankSnapshot(next, achievedRank, rankConfig) > 0) break;
      const key = rankStepIndex(next);
      if (seen.has(key)) break;
      seen.add(key);
      list.push(next);
      cursor = next;
    }
    return list;
  }, [achievedRank, evolvedRank, rankConfig]);

  const rank = evolvedRank;
  const rankName = t(`rank.${rank.rankNameKey}` as never);
  const rankIndex = Math.max(0, rankConfig.RANK_NAMES.indexOf(rank.rankNameKey));
  const rankTone = rankToneByIndex(rankIndex);
  const isEndgameRank = rankIndex === rankConfig.RANK_NAMES.length - 1;
  const rankThresholdId = rankThresholdKey(rank.rankNameKey);
  const rankMaxStars = Math.max(
    1,
    rankConfig.RANK_THRESHOLDS[rankThresholdId as keyof typeof rankConfig.RANK_THRESHOLDS]?.stars?.length ?? 5
  );
  const starTierLabel = isEndgameRank
    ? t('growth.star_tier_infinite')
    : t(`growth.star_tier_${Math.max(1, Math.min(rankMaxStars, rank.starCount || 1))}` as never);
  const endgameStarsLabel = `⭐x${Math.max(1, rank.starCount)}`;


  const nextTarget = useMemo(() => resolveNextTarget(rank.rankNameKey, rank.starCount), [rank.rankNameKey, rank.starCount]);
  const nextProgress = useMemo(() => nextStarProgress(abilities, nextTarget), [abilities, nextTarget]);
  const nextGap = useMemo(() => nextGapHint(abilities, nextTarget), [abilities, nextTarget]);



  const canEvolve = evolvableSteps.length > 0;

  const onTriggerEvolution = useCallback(() => {
    if (!evolvableSteps.length) return;
    const target = evolvableSteps[evolvableSteps.length - 1];
    setEvolutionProgress(target);
    if (!firstRankAnimationSeen) {
      markFirstRankAnimationSeen();
      syncStructuredTaskRail();
    }
    setFeedback({
      to: target,
      stepCount: evolvableSteps.length,
      rankUp: target.rankNameKey !== rank.rankNameKey,
    });
  }, [
    evolvableSteps,
    firstRankAnimationSeen,
    markFirstRankAnimationSeen,
    rank.rankNameKey,
    setEvolutionProgress,
    syncStructuredTaskRail,
  ]);

  const growthLogRows = useMemo(
    () => growthLogs.filter((item) => item.gains?.length).sort((a, b) => +new Date(b.completedAt) - +new Date(a.completedAt)),
    [growthLogs]
  );

  const achievementMetrics = useMemo(
    () => ({
      totalTasks: lifetimeTaskCompletes,
      regionTaskCounts,
      rankStep: rankStepValue(achievedRank, rankConfig),
      loginDays,
      streakDays: streak,
      sixAbilitiesTotal: totalNow(abilities),
    }),
    [abilities, achievedRank, lifetimeTaskCompletes, loginDays, rankConfig, regionTaskCounts, streak]
  );

  const achievementCards = useMemo(() => {
    return ACHIEVEMENT_DEFS.slice(0, 8).map((def) => ({ def, progress: achievementProgress(def, achievementMetrics) }));
  }, [achievementMetrics]);

  const radarMax = useMemo(() => Math.max(10, ...Object.values(abilities), ...(nextTarget ?? [])), [abilities, nextTarget]);
  const licenseLevels = licenseConfig.LICENSE_LEVELS;
  const currentLicenseIndex = useMemo(
    () =>
      Math.max(
        0,
        licenseLevels.findIndex((item) => item.license_level === explorationLicense.level)
      ),
    [explorationLicense.level, licenseLevels]
  );
  const currentLicense = licenseLevels[currentLicenseIndex] ?? licenseLevels[0];
  const nextLicense = licenseLevels[currentLicenseIndex + 1] ?? null;
  const promotedLicense =
    licenseLevels.find((item) => item.license_level === pendingLicensePromotionLevel) ?? null;
  const currentRequirement =
    currentLicense?.promotion_requires?.eligible_probe_completions ?? 0;
  const nextRequirement =
    nextLicense?.promotion_requires?.eligible_probe_completions ?? currentRequirement;
  const licenseProgressWindow = Math.max(1, nextRequirement - currentRequirement);
  const licenseProgressValue = nextLicense
    ? Math.min(
        licenseProgressWindow,
        Math.max(0, explorationLicense.progress - currentRequirement)
      )
    : licenseProgressWindow;
  const licenseProgressPercent = nextLicense
    ? Math.round((licenseProgressValue / licenseProgressWindow) * 100)
    : 100;
  const showGrowthGuide = firstMainlineGuided && !firstGrowthGuided;
  const showDailyGuide =
    firstGrowthGuided &&
    !dailyGuidedCompleted &&
    completedStructuredTaskIds.includes('task_daily_farm_leaf_signal_sort') &&
    completedStructuredTaskIds.includes('task_daily_forest_water_source_check');
  const growthGuideBody = nextLicense
    ? t('growth.guide_first_body_with_next', {
        level: nextLicense.license_level,
        count: Math.max(0, nextRequirement - explorationLicense.progress),
      })
    : t('growth.guide_first_body_done');
  const licenseBody = nextLicense
    ? t('growth.license_body_with_next', {
        current: currentLicense.display_name,
        count: Math.max(0, nextRequirement - explorationLicense.progress),
        next: nextLicense.display_name,
      })
    : t('growth.license_body_max', { current: currentLicense.display_name });

  useFocusEffect(
    useCallback(() => {
      let active = true;
      void countUnclaimedAchievements(db).then((count) => {
        if (active) setUnclaimedAchievementCount(count);
      });
      return () => {
        active = false;
      };
    }, [db])
  );

  useEffect(() => {
    if (!promotedLicense) return;
    void playUiEvent('license_upgrade');
  }, [promotedLicense]);

  useEffect(() => {
    if (!feedback) return;
    void playUiEvent('rank_upgrade');
  }, [feedback]);

  return (
    <TabScreenScaffold>
      {showGrowthGuide ? (
        <OckiCard tone="yellow" style={styles.guideCard}>
          <View style={styles.guideTopRow}>
            <View style={styles.guideIconWrap}>
              <Ionicons name="sparkles" size={22} color={OckiTheme.color.outlineStrong} />
            </View>
            <View style={styles.guideTextWrap}>
              <Text style={styles.guideTitle}>{t('growth.guide_first_title')}</Text>
              <Text style={styles.guideBody}>{growthGuideBody}</Text>
            </View>
          </View>
          <View style={styles.guideButtonRow}>
            <PrimaryButton title={t('growth.guide_first_cta')} onPress={() => markFirstGrowthGuided()} />
          </View>
        </OckiCard>
      ) : null}

      {showDailyGuide ? (
        <OckiCard tone="mint" style={styles.guideCard}>
          <View style={styles.guideTopRow}>
            <View style={styles.guideIconWrap}>
              <Ionicons name="compass-outline" size={22} color={OckiTheme.color.outlineStrong} />
            </View>
            <View style={styles.guideTextWrap}>
              <Text style={styles.guideTitle}>{t('growth.guide_daily_title')}</Text>
              <Text style={styles.guideBody}>{t('growth.guide_daily_body')}</Text>
            </View>
          </View>
          <View style={styles.guideButtonRow}>
            <PrimaryButton
              title={firstRankAnimationSeen ? t('growth.guide_daily_cta_done') : t('growth.guide_daily_cta_continue')}
              onPress={() => {
                markDailyGuidedCompleted();
                syncStructuredTaskRail();
              }}
            />
          </View>
        </OckiCard>
      ) : null}

      {promotedLicense ? (
        <MotionAttention active>
          <OckiCard tone="yellow" style={styles.licensePromotionCard}>
          <View style={styles.licensePromotionTopRow}>
            <View style={styles.licensePromotionBadge}>
              <Ionicons name="ribbon" size={24} color={OckiTheme.color.outlineStrong} />
            </View>
            <View style={styles.licensePromotionTextWrap}>
              <Text style={styles.licensePromotionTitle}>{t('growth.license_upgrade_title')}</Text>
              <Text style={styles.licensePromotionBody}>
                {t('growth.license_upgrade_body', {
                  license: promotedLicense.display_name,
                })}
              </Text>
            </View>
          </View>
          <View style={styles.licensePromotionMetaRow}>
            <View style={styles.licensePromotionPill}>
              <Text style={styles.licensePromotionPillText}>
                {t('growth.license_upgrade_current_level', {
                  level: promotedLicense.license_level,
                })}
              </Text>
            </View>
            <View style={styles.licensePromotionPill}>
              <Text style={styles.licensePromotionPillText}>
                {nextLicense
                  ? t('growth.license_upgrade_next_level', {
                      level: nextLicense.license_level,
                      count: Math.max(0, nextRequirement - explorationLicense.progress),
                    })
                  : t('growth.license_upgrade_done')}
              </Text>
            </View>
          </View>
          <View style={styles.guideButtonRow}>
            <PrimaryButton title={t('growth.license_upgrade_cta')} onPress={clearPendingLicensePromotion} />
          </View>
          </OckiCard>
        </MotionAttention>
      ) : null}



      <OckiCard tone="white" style={styles.heroCard}>
        <View style={styles.rankTopRow}>
          <View style={[styles.rankIconWrap, { backgroundColor: rankTone }]}>
            <Ionicons name="ribbon" size={34} color={OckiTheme.color.outlineStrong} />
          </View>
          <View style={styles.rankInfoWrap}>
            <View style={styles.rankTitleRow}>
              <Text style={styles.rankTierText}>{starTierLabel}</Text>
              <Text style={styles.rankNameText}>{rankName}</Text>
            </View>
            <View style={styles.rankStarRow}>
              {isEndgameRank ? (
                <Text style={styles.endgameStarsText}>{endgameStarsLabel}</Text>
              ) : (
                Array.from({ length: rankMaxStars }).map((_, i) => (
                  <Ionicons key={i} name={i < Math.min(rankMaxStars, rank.starCount) ? 'star' : 'star-outline'} size={20} color={i < Math.min(rankMaxStars, rank.starCount) ? '#FFC83D' : '#BBB7CD'} />
                ))
              )}
            </View>


          </View>
        </View>

        <View style={styles.rankProgressPanel}>
          <Text style={styles.rankHintText}>{nextGap ? t('growth.rank_gap_hint', { ability: t(`growth.${nextGap.abilityKey}`), value: nextGap.value }) : t('growth.rank_gap_done')}</Text>
          <View style={styles.heroProgressRow}>
            <Text style={styles.heroProgressLabel}>{t('growth.star_progress')}</Text>
            <Text style={styles.heroProgressPct}>{nextProgress.percent}%</Text>
          </View>
          <View style={styles.progressTrack}><View style={[styles.progressFill, { width: `${nextProgress.percent}%` }]} /></View>
        </View>
      </OckiCard>

      <OckiCard tone="mint" style={styles.licenseCard}>
        <View style={styles.licenseTopRow}>
          <View style={styles.licenseBadge}>
            <Text style={styles.licenseBadgeText}>{explorationLicense.level}</Text>
          </View>
          <View style={styles.licenseTextWrap}>
            <Text style={styles.licenseTitle}>{t('growth.license_title')}</Text>
            <Text style={styles.licenseLevelName}>{currentLicense.display_name}</Text>
          </View>
        </View>
        <Text style={styles.licenseBody}>{licenseBody}</Text>
        <View style={styles.licenseMetaRow}>
          <View style={styles.licenseMetaPill}>
            <Text style={styles.licenseMetaText}>
              {t('growth.license_meta_current_layer', { value: abilityPlacement.current })}
            </Text>
          </View>
          {abilityPlacement.candidate ? (
            <View style={styles.licenseMetaPill}>
              <Text style={styles.licenseMetaText}>
                {t('growth.license_meta_candidate_layer', {
                  value: abilityPlacement.candidate,
                  confidence: Math.round(abilityPlacement.confidence * 100),
                })}
              </Text>
            </View>
          ) : null}
        </View>
        <View style={styles.licenseProgressRow}>
          <Text style={styles.licenseProgressLabel}>
            {nextLicense
              ? `${explorationLicense.progress} / ${nextRequirement}`
              : t('growth.license_progress_done')}
          </Text>
          <Text style={styles.licenseProgressPct}>{licenseProgressPercent}%</Text>
        </View>
        <View style={styles.licenseTrack}>
          <View style={[styles.licenseFill, { width: `${licenseProgressPercent}%` }]} />
        </View>
        <View style={styles.licenseFooterRow}>
          <Text style={styles.licenseFooterText}>
            {t('growth.license_footer')}
          </Text>
          <Pressable
            onPressIn={() => void playUiTap()}
            onPress={() => router.push('/achievements')}>
            <Text style={styles.licenseLink}>{t('growth.license_link')}</Text>
          </Pressable>
        </View>
      </OckiCard>

      {feedback ? (
        <MotionPop style={styles.evolutionFeedbackWrap} onExitComplete={() => setFeedback(null)}>
          <OckiCard tone="yellow" style={styles.evolutionFeedbackCard}>
            <Text style={styles.evolutionFeedbackTitle}>
              {feedback.rankUp ? t('growth.evolution_feedback_rank', { rank: t(`rank.${feedback.to.rankNameKey}` as never) }) : t('growth.evolution_feedback_star', { count: feedback.stepCount })}
            </Text>
            <Text style={styles.evolutionFeedbackBody}>{t('growth.evolution_feedback_body')}</Text>
          </OckiCard>
        </MotionPop>
      ) : null}

      <View style={styles.radarShell}>
        <Text style={styles.radarTitle}>{t('growth.radar_title')}</Text>

        <SixAbilityRadar
          abilities={abilities}
          maxValue={radarMax}
          labels={{
            autonomy: t('growth.autonomy'),
            questioning: t('growth.questioning'),
            judgment: t('growth.judgment'),
            creativity: t('growth.creativity'),
            perception: t('growth.perception'),
            collaboration: t('growth.collaboration'),
          }}
        />
        <MotionAttention active={canEvolve} amplitude={4} scaleTo={1.015} delayMs={600}>
          <MotionPressable
            style={[styles.radarEvolveBtn, canEvolve ? styles.radarEvolveBtnOn : styles.radarEvolveBtnOff]}
            onPressIn={() => {
              if (canEvolve) void playUiTap();
            }}
            onPress={onTriggerEvolution}
            disabled={!canEvolve}>

            <Ionicons name="flash" size={24} color={OckiTheme.color.outlineStrong} />
            <Text style={styles.radarEvolveText}>{canEvolve ? t('growth.evolution_ready_cta') : t('growth.evolution_locked_cta')}</Text>
            {canEvolve ? <View style={styles.evolveDot} /> : null}
          </MotionPressable>
        </MotionAttention>


      </View>

      <View style={styles.sectionRow}>
        <View style={styles.achievementsTitleWrap}>
          <Text style={styles.sectionTitle}>{t('growth.achievements_title')}</Text>
          <Text style={styles.achievementsMedal}>🏅</Text>
        </View>
        <Pressable onPressIn={() => void playUiTap()} onPress={() => router.push('/achievements')}>

          <Text style={styles.sectionLink}>
            {unclaimedAchievementCount > 0
              ? t('growth.achievements_claim', { count: unclaimedAchievementCount })
              : t('growth.achievements_link')}
          </Text>
        </Pressable>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.achievementRail}>
        {achievementCards.map(({ def, progress }) => (
          <View key={def.id} style={[styles.achievementMiniCard, !progress.unlocked && styles.achievementMiniCardLocked]}>
            <View style={[styles.achievementMiniIconWrap, progress.unlocked && styles.achievementMiniIconWrapOn]}>
              <Text style={styles.achievementMiniIcon}>{def.icon}</Text>
            </View>
            <Text style={styles.achievementMiniName}>{t(def.titleKey as never)}</Text>
            <Text style={styles.achievementMiniMeta}>{progress.unlocked ? t('achievements.unlocked') : t('achievements.locked')}</Text>
          </View>
        ))}
      </ScrollView>

      <Text style={styles.sectionTitle}>{t('growth.history_title')}</Text>
      {growthLogRows.length === 0 ? (
        <Text style={styles.emptyText}>{t('growth.snapshot_empty')}</Text>
      ) : (
        <ScrollView
          nestedScrollEnabled
          showsVerticalScrollIndicator={false}
          style={styles.historyScroll}
          contentContainerStyle={styles.historyScrollContent}>
          {growthLogRows.map((item, index) => {
            const topGains = [...item.gains].sort((a, b) => b.gain - a.gain).slice(0, 3);
            return (
              <View key={item.id} style={[styles.historyRow, index % 2 ? styles.historyRowTiltB : styles.historyRowTiltA]}>
                <View style={styles.historyIconWrap}>
                  <Ionicons name="arrow-up-outline" size={18} color={OckiTheme.color.outlineStrong} />
                </View>
                <View style={styles.historyTextWrap}>
                  <View style={styles.historyTopRow}>
                    <Text numberOfLines={1} style={styles.historyTitle}>{item.taskTitle}</Text>
                    <Text style={styles.historyDate}>{formatGrowthTime(item.completedAt, i18n.resolvedLanguage || 'zh-CN')}</Text>
                  </View>
                  <View style={styles.historyGainLine}>
                    {topGains.map((gain) => {
                      return (
                        <View key={`${item.id}-${gain.abilityKey}`} style={styles.historyGainPill}>
                          <Text style={styles.historyGainText}>+{gain.gain.toFixed(1)}</Text>
                          <View style={styles.historyGainIcon}>
                            <OckiIcon name={gain.abilityKey as OckiIconName} />
                          </View>


                        </View>
                      );
                    })}
                  </View>
                </View>
              </View>
            );
          })}
        </ScrollView>
      )}

    </TabScreenScaffold>
  );
}

const styles = StyleSheet.create({
  guideCard: {
    marginBottom: 14,
    borderWidth: 4,
    borderColor: OckiTheme.color.outlineStrong,
    borderRadius: 24,
    shadowColor: '#0E1530',
    shadowOpacity: 0.28,
    shadowRadius: 0,
    shadowOffset: { width: 3, height: 5 },
    elevation: 7,
  },
  guideTopRow: {
    flexDirection: 'row',
    gap: 12,
  },
  guideIconWrap: {
    width: 46,
    height: 46,
    borderRadius: 16,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  guideTextWrap: {
    flex: 1,
    gap: 4,
  },
  guideTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  guideBody: {
    fontSize: 13,
    lineHeight: 20,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
  },
  guideButtonRow: {
    marginTop: 12,
  },
  heroCard: {
    marginBottom: 16,
    marginLeft: 4,
    borderWidth: 4,
    borderColor: OckiTheme.color.outlineStrong,
    borderRadius: 24,
    backgroundColor: '#FFE27A',
    shadowColor: '#0E1530',
    shadowOpacity: 0.45,
    shadowRadius: 0,
    shadowOffset: { width: 4, height: 6 },
    elevation: 8,
    transform: [{ rotate: '-0.6deg' }],
  },


  rankTopRow: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  rankIconWrap: {
    width: 68,
    height: 68,
    borderRadius: 18,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '-4deg' }],
  },
  rankInfoWrap: { flex: 1 },
  rankTitleRow: { flexDirection: 'row', alignItems: 'baseline', gap: 6, flexWrap: 'wrap' },
  rankTierText: { fontSize: 24, lineHeight: 26, fontWeight: '900', color: OckiTheme.color.outlineStrong },
  rankNameText: { fontSize: 28, lineHeight: 30, fontWeight: '900', color: OckiTheme.color.outlineStrong },
  rankStarRow: { marginTop: 6, flexDirection: 'row', gap: 4 },
  endgameStarsText: { fontSize: 22, lineHeight: 24, fontWeight: '900', color: '#6A46FF' },

  rankProgressPanel: {
    marginTop: 14,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    borderRadius: 16,
    backgroundColor: '#F3EAFF',
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  rankHintText: { marginBottom: 8, fontSize: 13, fontWeight: '500', color: OckiTheme.color.textSecondary },

  heroProgressRow: { width: '100%', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  heroProgressLabel: { fontSize: 14, fontWeight: '900', color: OckiTheme.color.outlineStrong },
  heroProgressPct: {
    fontSize: 13,
    fontWeight: '900',
    color: '#4E3BB9',
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    borderRadius: 10,
    backgroundColor: '#E2D5FF',
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  progressTrack: {
    width: '100%',
    height: 16,
    marginTop: 8,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    overflow: 'hidden',
    backgroundColor: '#DDD0FF',
  },
  progressFill: { height: '100%', backgroundColor: '#7858FF' },
  licenseCard: {
    marginBottom: 16,
    borderWidth: 4,
    borderColor: OckiTheme.color.outlineStrong,
    borderRadius: 24,
    backgroundColor: '#D8FFF0',
    shadowColor: '#16203A',
    shadowOpacity: 0.28,
    shadowRadius: 0,
    shadowOffset: { width: 4, height: 6 },
    elevation: 7,
    transform: [{ rotate: '-0.5deg' }],
  },
  licensePromotionCard: {
    marginBottom: 14,
    borderWidth: 4,
    borderColor: OckiTheme.color.outlineStrong,
    borderRadius: 24,
    shadowColor: '#0E1530',
    shadowOpacity: 0.3,
    shadowRadius: 0,
    shadowOffset: { width: 3, height: 5 },
    elevation: 8,
  },
  licensePromotionTopRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
  },
  licensePromotionBadge: {
    width: 52,
    height: 52,
    borderRadius: 18,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFF6B0',
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '-6deg' }],
  },
  licensePromotionTextWrap: {
    flex: 1,
    gap: 4,
  },
  licensePromotionTitle: {
    fontSize: 22,
    lineHeight: 24,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  licensePromotionBody: {
    fontSize: 13,
    lineHeight: 20,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
  },
  licensePromotionMetaRow: {
    marginTop: 12,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  licensePromotionPill: {
    borderRadius: 999,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  licensePromotionPillText: {
    fontSize: 12,
    fontWeight: '800',
    color: OckiTheme.color.outlineStrong,
  },
  licenseTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  licenseBadge: {
    width: 62,
    height: 62,
    borderRadius: 20,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFF6B0',
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '-5deg' }],
  },
  licenseBadgeText: {
    fontSize: 26,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  licenseTextWrap: {
    flex: 1,
    gap: 2,
  },
  licenseTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: OckiTheme.color.moodAiAccent,
  },
  licenseLevelName: {
    fontSize: 26,
    lineHeight: 30,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  licenseBody: {
    marginTop: 12,
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
  },
  licenseMetaRow: {
    marginTop: 12,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  licenseMetaPill: {
    borderRadius: 999,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  licenseMetaText: {
    fontSize: 12,
    fontWeight: '800',
    color: OckiTheme.color.outlineStrong,
  },
  licenseProgressRow: {
    marginTop: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  licenseProgressLabel: {
    fontSize: 13,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  licenseProgressPct: {
    fontSize: 12,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  licenseTrack: {
    marginTop: 8,
    width: '100%',
    height: 16,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
  },
  licenseFill: {
    height: '100%',
    backgroundColor: '#4EC985',
  },
  licenseFooterRow: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  licenseFooterText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
  },
  licenseLink: {
    fontSize: 13,
    fontWeight: '900',
    color: OckiTheme.color.brandDeep,
  },
  evolutionFeedbackWrap: { marginBottom: 12 },
  evolutionFeedbackCard: {
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    borderRadius: 18,
    shadowColor: '#FFD061',
    shadowOpacity: 0.7,
    shadowRadius: 0,
    shadowOffset: { width: 2, height: 4 },
    elevation: 7,
  },
  evolutionFeedbackTitle: { fontSize: 18, fontWeight: '900', color: OckiTheme.color.outlineStrong },
  evolutionFeedbackBody: { marginTop: 4, fontSize: 12, fontWeight: '700', color: OckiTheme.color.textSecondary },

  radarShell: {
    marginBottom: 16,
    marginRight: 5,
    backgroundColor: '#A6DFFF',
    borderWidth: 4,
    borderColor: OckiTheme.color.outlineStrong,
    borderRadius: 26,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 14,
    shadowColor: '#18213E',
    shadowOpacity: 0.42,
    shadowRadius: 0,
    shadowOffset: { width: 5, height: 7 },
    elevation: 9,
    transform: [{ rotate: '0.8deg' }],
  },
  radarTitle: { fontSize: 28, lineHeight: 32, fontWeight: '800', color: OckiTheme.color.outlineStrong },

  radarSub: { marginTop: 4, fontSize: 22, lineHeight: 24, fontWeight: '900', color: OckiTheme.color.outlineStrong },
  radarDash: { marginTop: 8, width: 170, height: 1, borderTopWidth: 2, borderTopColor: '#FF9C43', borderStyle: 'dashed' },
  radarEvolveBtn: {
    marginTop: 10,
    minHeight: 68,
    borderRadius: 18,
    borderWidth: 4,
    borderColor: OckiTheme.color.outlineStrong,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    position: 'relative',
    shadowColor: '#151A30',
    shadowOpacity: 0.28,
    shadowRadius: 0,
    shadowOffset: { width: 3, height: 5 },
    elevation: 7,
  },
  radarEvolveBtnOn: { backgroundColor: '#FFD400' },
  radarEvolveBtnOff: { backgroundColor: '#D3D7E4', opacity: 1 },

  radarEvolveText: { fontSize: 30, lineHeight: 34, fontWeight: '800', color: OckiTheme.color.outlineStrong },

  evolveDot: {
    position: 'absolute',
    right: -7,
    top: -7,
    width: 20,
    height: 20,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FF4D4D',
  },

  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, transform: [{ rotate: '-0.5deg' }] },

  achievementsTitleWrap: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  achievementsMedal: { fontSize: 20 },
  sectionTitle: { fontSize: 28, lineHeight: 32, fontWeight: '800', color: OckiTheme.color.outlineStrong },

  sectionSub: { marginTop: 4, fontSize: 13, lineHeight: 19, color: OckiTheme.color.textSecondary, fontWeight: '700' },
  sectionLink: { fontSize: 18, fontWeight: '700', color: OckiTheme.color.brandDeep },

  achievementRail: { gap: 12, paddingBottom: 6, marginBottom: 16 },
  achievementMiniCard: {
    width: 116,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    borderRadius: 18,
    backgroundColor: '#FFFCF3',
    paddingHorizontal: 8,
    paddingVertical: 10,
    alignItems: 'center',
    shadowColor: '#17213D',
    shadowOpacity: 0.34,
    shadowRadius: 0,
    shadowOffset: { width: 2, height: 4 },
    elevation: 5,
    transform: [{ rotate: '-1deg' }],
  },
  achievementMiniCardLocked: { opacity: 0.45 },
  achievementMiniIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  achievementMiniIconWrapOn: { backgroundColor: '#FFD84D' },
  achievementMiniIcon: { fontSize: 22 },
  achievementMiniName: { marginTop: 8, textAlign: 'center', fontSize: 14, lineHeight: 16, fontWeight: '700', color: OckiTheme.color.outlineStrong },

  achievementMiniMeta: { marginTop: 4, fontSize: 12, fontWeight: '400', color: OckiTheme.color.textSecondary },


  historyCardShell: {
    marginBottom: 12,
    borderWidth: 4,
    borderColor: OckiTheme.color.outlineStrong,
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    padding: 10,
    shadowColor: '#16203A',
    shadowOpacity: 0.35,
    shadowRadius: 0,
    shadowOffset: { width: 4, height: 6 },
    elevation: 7,
    transform: [{ rotate: '-0.4deg' }],
  },
  historyScroll: {
    maxHeight: 392,
  },
  historyScrollContent: {
    gap: 10,
    paddingVertical: 2,
  },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    borderRadius: 16,
    backgroundColor: '#FEFCF5',
    paddingHorizontal: 10,
    paddingVertical: 10,
    shadowColor: '#1A2442',
    shadowOpacity: 0.22,
    shadowRadius: 0,
    shadowOffset: { width: 2, height: 3 },
    elevation: 4,
  },
  historyRowTiltA: { transform: [{ rotate: '-0.6deg' }] },
  historyRowTiltB: { transform: [{ rotate: '0.5deg' }] },
  historyIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 13,
    backgroundColor: '#ECE9FF',
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  historyTextWrap: { flex: 1, gap: 6 },
  historyTopRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  historyTitle: { flex: 1, fontSize: 15, fontWeight: '900', color: OckiTheme.color.outlineStrong },
  historyDate: { fontSize: 12, fontWeight: '700', color: OckiTheme.color.textSecondary },
  historyGainLine: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  historyGainPill: {
    flex: 1,
    minHeight: 34,
    borderRadius: 999,
    paddingHorizontal: 10,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFF4BA',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  historyGainText: { fontSize: 13, fontWeight: '900', color: OckiTheme.color.outlineStrong },
  historyGainIcon: {
    alignItems: 'center',
    justifyContent: 'center',
  },


  emptyText: { fontSize: 14, color: OckiTheme.color.textSecondary, padding: 10 },

});
