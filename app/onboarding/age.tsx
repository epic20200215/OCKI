import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { OckiFullMascot } from '@/components/art/OckiMascot';
import { OckiCard } from '@/components/ui/OckiCard';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { OckiTheme } from '@/constants/OckiTheme';
import { playUiTap } from '@/lib/audio/uiFeedback';
import type { AgeTier } from '@/lib/stores/userStore';

import { useUserStore } from '@/lib/stores/userStore';

const TIERS: AgeTier[] = ['6-8', '9-12', '13-15'];
const TONES = ['warm', 'lavender', 'mint'] as const;

export default function OnboardingAgeScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const tier = useUserStore((s) => s.onboardingAgeTier);
  const setOnboardingAgeTier = useUserStore((s) => s.setOnboardingAgeTier);

  return (
    <View style={styles.container}>
      <View style={styles.progressHeader}>
        <Text style={styles.progressText}>1 / 4</Text>
        <Text style={styles.progressHint}>{t('onboarding.step_about')}</Text>
      </View>
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: '25%' }]} />
      </View>

      <OckiCard tone="warm" style={styles.heroCard}>
        <View style={styles.heroTopRow}>
          <View style={styles.heroTextWrap}>
            <Text style={styles.heroBadge}>{t('onboarding.age_badge')}</Text>
            <Text style={styles.title}>{t('onboarding.age_title')}</Text>
            <Text style={styles.sub}>{t('onboarding.age_prompt')}</Text>
          </View>
          <OckiFullMascot size={104} />
        </View>
      </OckiCard>

      <View style={styles.optionList}>
        {TIERS.map((id, index) => {
          const selected = tier === id;
          return (
            <Pressable
              key={id}
              style={[styles.optionCard, selected && styles.optionCardOn, { backgroundColor: selected ? undefined : OckiTheme.color.surfaceCard }]}
              onPressIn={() => void playUiTap()}
              onPress={() => setOnboardingAgeTier(id)}>

              <OckiCard tone={TONES[index]} style={styles.optionTone}>
                <Text style={styles.optionEmoji}>{index === 0 ? '🌱' : index === 1 ? '🚀' : '🏆'}</Text>
              </OckiCard>
              <View style={styles.optionTextWrap}>
                <Text style={styles.optionTitle}>{t(`onboarding.age_${id.replace('-', '_')}` as const)}</Text>
                <Text style={styles.optionSub}>{t(`onboarding.age_hint_${id.replace('-', '_')}` as const)}</Text>
              </View>
              <View style={[styles.checkWrap, selected && styles.checkWrapOn]}>
                <Text style={styles.checkText}>{selected ? '✓' : ''}</Text>
              </View>
            </Pressable>
          );
        })}
      </View>

      <PrimaryButton
        title={t('onboarding.continue')}
        disabled={!tier}
        onPress={() =>
          router.push({
            pathname: '/(db)/demo-task',
            params: {
              taskId: 'onboarding_intro_new_investigator',
              role: 'sub',
            },
          })
        }
        style={styles.button}
      />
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
  heroTopRow: {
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
    fontSize: 30,
    lineHeight: 36,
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
  optionList: {
    gap: 12,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 24,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    padding: 12,
  },
  optionCardOn: {
    backgroundColor: OckiTheme.color.surfaceBlue,
  },
  optionTone: {
    padding: 0,
    width: 58,
    height: 58,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionEmoji: {
    fontSize: 28,
  },
  optionTextWrap: {
    flex: 1,
  },
  optionTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  optionSub: {
    marginTop: 4,
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
  },
  checkWrap: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: OckiTheme.color.surfaceCard,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkWrapOn: {
    backgroundColor: OckiTheme.color.surfaceYellow,
  },
  checkText: {
    fontSize: 14,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  button: {
    marginTop: 'auto',
  },
});
