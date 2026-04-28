import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { OckiFullMascot } from '@/components/art/OckiMascot';
import { OckiCard } from '@/components/ui/OckiCard';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { OckiTheme } from '@/constants/OckiTheme';
import { playUiTap } from '@/lib/audio/uiFeedback';
import { ONBOARDING_INTEREST_IDS } from '@/lib/onboarding/interestIds';

import { useUserStore } from '@/lib/stores/userStore';

const INTEREST_META: Record<string, string> = {
  nature: '🌿',
  science: '🧪',
  art: '🎨',
  sports: '⚽',
  reading: '📚',
  games: '🎮',
};

export default function OnboardingInterestsScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const interests = useUserStore((s) => s.onboardingInterests);
  const setOnboardingInterests = useUserStore((s) => s.setOnboardingInterests);

  const toggle = (id: string) => {
    const set = new Set(interests);
    if (set.has(id)) set.delete(id);
    else set.add(id);
    setOnboardingInterests([...set]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.progressHeader}>
        <Text style={styles.progressText}>2 / 4</Text>
        <Text style={styles.progressHint}>{t('onboarding.step_interests')}</Text>
      </View>
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: '50%' }]} />
      </View>

      <OckiCard tone="lavender" style={styles.heroCard}>
        <View style={styles.heroRow}>
          <View style={styles.heroTextWrap}>
            <Text style={styles.heroBadge}>{t('onboarding.interests_count', { count: interests.length })}</Text>
            <Text style={styles.title}>{t('onboarding.interests_title')}</Text>
            <Text style={styles.sub}>{t('onboarding.interests_sub')}</Text>
          </View>
          <OckiFullMascot size={96} />
        </View>
      </OckiCard>

      <View style={styles.grid}>
        {ONBOARDING_INTEREST_IDS.map((id) => {
          const selected = interests.includes(id);
          return (
            <Pressable key={id} style={[styles.tile, selected && styles.tileOn]} onPressIn={() => void playUiTap()} onPress={() => toggle(id)}>

              <Text style={styles.tileEmoji}>{INTEREST_META[id] ?? '✨'}</Text>
              <Text style={styles.tileTitle}>{t(`onboarding.interest_${id}` as const)}</Text>
              <Text style={styles.tileDesc}>{t(`onboarding.interest_hint_${id}` as const)}</Text>
              {selected ? (
                <View style={styles.tileCheck}>
                  <Text style={styles.tileCheckText}>✓</Text>
                </View>
              ) : null}
            </Pressable>
          );
        })}
      </View>

      <PrimaryButton title={t('onboarding.continue')} onPress={() => router.push('/onboarding/notifications')} style={styles.button} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: OckiTheme.spacing.screenHorizontal,
    paddingTop: 54,
    paddingBottom: 28,
    backgroundColor: OckiTheme.color.surfaceBackground,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressText: {
    fontSize: 13,
    fontWeight: '900',
    color: OckiTheme.color.moodAiAccent,
  },
  progressHint: {
    fontSize: 13,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
  },
  progressTrack: {
    height: 10,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: OckiTheme.color.surfaceCard,
    overflow: 'hidden',
    marginTop: 10,
    marginBottom: 18,
  },
  progressFill: {
    height: '100%',
    backgroundColor: OckiTheme.color.surfaceYellow,
  },
  heroCard: {
    marginBottom: 18,
  },
  heroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  heroTextWrap: {
    flex: 1,
  },
  heroBadge: {
    fontSize: 12,
    fontWeight: '900',
    color: OckiTheme.color.moodAiAccent,
  },
  title: {
    marginTop: 6,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  sub: {
    marginTop: 8,
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  tile: {
    width: '48%',
    minHeight: 150,
    borderRadius: 24,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: OckiTheme.color.surfaceCard,
    paddingHorizontal: 14,
    paddingVertical: 16,
  },
  tileOn: {
    backgroundColor: OckiTheme.color.surfaceMint,
  },
  tileEmoji: {
    fontSize: 28,
  },
  tileTitle: {
    marginTop: 12,
    fontSize: 18,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  tileDesc: {
    marginTop: 6,
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
  },
  tileCheck: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: OckiTheme.color.surfaceYellow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileCheckText: {
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  button: {
    marginTop: 'auto',
  },
});
