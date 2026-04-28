import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View } from 'react-native';

import { OckiFullMascot } from '@/components/art/OckiMascot';
import { OckiCard } from '@/components/ui/OckiCard';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { OckiTheme } from '@/constants/OckiTheme';
import { getExplorationLicenseConfig } from '@/lib/config/appConfig';
import { useEnergyStore } from '@/lib/stores/energyStore';
import { initialTotalEnergy, useUserStore } from '@/lib/stores/userStore';

export default function OnboardingCompleteScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const claimFirstEnergyBonus = useUserStore((s) => s.claimFirstEnergyBonus);
  const markFirstLicenseAwarded = useUserStore((s) => s.markFirstLicenseAwarded);
  const setExplorationLicense = useUserStore((s) => s.setExplorationLicense);
  const setOnboardingStep = useUserStore((s) => s.setOnboardingStep);
  const setEnergy = useEnergyStore((s) => s.setEnergy);
  const initialLicense = getExplorationLicenseConfig().LICENSE_LEVELS.find((item) => item.is_initial);

  const enterApp = () => {
    claimFirstEnergyBonus();
    markFirstLicenseAwarded();
    setExplorationLicense({ level: (initialLicense?.license_level ?? 'C') as 'C', progress: 0 });
    setOnboardingStep(4);
    setEnergy(initialTotalEnergy(), Date.now());
    router.replace('/onboarding/notifications');
  };

  return (
    <View style={styles.container}>
      <View style={styles.progressHeader}>
        <Text style={styles.progressText}>4 / 5</Text>
        <Text style={styles.progressHint}>{t('onboarding.step_ready')}</Text>
      </View>
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: '80%' }]} />
      </View>

      <OckiCard tone="blue" style={styles.heroCard}>
        <OckiFullMascot size={132} />
        <Text style={styles.title}>{t('onboarding.license_title')}</Text>
        <Text style={styles.sub}>{t('onboarding.license_body')}</Text>
      </OckiCard>

      <OckiCard tone="warm" style={styles.rewardCard}>
        <Text style={styles.rewardTitle}>{t('onboarding.license_reward_title')}</Text>
        <View style={styles.rewardRow}>
          <Text style={styles.rewardLabel}>{t('onboarding.license_level')}</Text>
          <Text style={styles.rewardValue}>
            {initialLicense?.display_name ??
              t('onboarding.license_fallback', { defaultValue: 'C级探索许可证' })}
          </Text>
        </View>
        <View style={styles.rewardRow}>
          <Text style={styles.rewardLabel}>{t('onboarding.complete_reward_energy')}</Text>
          <Text style={styles.rewardValue}>+{initialTotalEnergy()}</Text>
        </View>
      </OckiCard>

      <PrimaryButton title={t('onboarding.license_cta')} onPress={enterApp} style={styles.button} />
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
    alignItems: 'center',
    marginBottom: 18,
  },
  title: {
    marginTop: 12,
    fontSize: 30,
    lineHeight: 36,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
    textAlign: 'center',
  },
  sub: {
    marginTop: 8,
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
    textAlign: 'center',
  },
  rewardCard: {
    marginBottom: 18,
    gap: 12,
  },
  rewardTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  rewardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rewardLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
  },
  rewardValue: {
    fontSize: 15,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  button: {
    marginTop: 'auto',
  },
});
