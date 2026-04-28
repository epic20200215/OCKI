import Ionicons from '@expo/vector-icons/Ionicons';
import { Stack, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, StyleSheet, Text, View } from 'react-native';

import { OckiCard } from '@/components/ui/OckiCard';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { ScreenScaffold } from '@/components/ui/ScreenScaffold';
import { SubPageHeader } from '@/components/ui/SubPageHeader';
import { OckiTheme } from '@/constants/OckiTheme';
import { resetLocalAppData } from '@/lib/db/resetLocalData';
import { useEnergyStore } from '@/lib/stores/energyStore';
import { useParentSessionStore } from '@/lib/stores/parentSessionStore';
import { useUserStore } from '@/lib/stores/userStore';

function InfoRow({ icon, text }: { icon: keyof typeof Ionicons.glyphMap; text: string }) {
  return (
    <View style={styles.infoRow}>
      <View style={styles.infoIconWrap}>
        <Ionicons name={icon} size={16} color={OckiTheme.color.outlineStrong} />
      </View>
      <Text style={styles.infoText}>{text}</Text>
    </View>
  );
}

export default function ParentPanelScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const clear = useParentSessionStore((s) => s.clearParentAccess);
  const resetProfile = useUserStore((s) => s.resetProfile);
  const resetEnergy = useEnergyStore((s) => s.resetEnergy);
  const [resetting, setResetting] = useState(false);

  useEffect(() => {
    if (!useParentSessionStore.getState().isParentVerified()) {
      router.replace('/parent-gate');
    }
  }, [router]);

  const confirmReset = () => {
    if (resetting) return;
    Alert.alert(t('parentPanel.reset_title'), t('parentPanel.reset_body'), [
      { text: t('parentPanel.reset_cancel'), style: 'cancel' },
      {
        text: t('parentPanel.reset_confirm'),
        style: 'destructive',
        onPress: () => {
          setResetting(true);
          void resetLocalAppData()
            .then(() => {
              resetProfile();
              resetEnergy();
              clear();
              router.replace('/onboarding');
            })
            .finally(() => setResetting(false));
        },
      },
    ]);
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <ScreenScaffold scroll>
        <SubPageHeader />

        <OckiCard tone="warm" style={styles.heroCard}>
          <Text style={styles.heroBadge}>{t('parentPanel.badge')}</Text>
          <Text style={styles.heroTitle}>{t('parentPanel.title')}</Text>
          <Text style={styles.heroBody}>{t('parentPanel.headline')}</Text>
        </OckiCard>

        <OckiCard tone="white" style={styles.groupCard}>
          <InfoRow icon="phone-portrait-outline" text={t('parentPanel.safe_local')} />
          <InfoRow icon="shield-checkmark-outline" text={t('parentPanel.safe_privacy')} />
          <InfoRow icon="time-outline" text={t('parentPanel.safe_screen')} />
        </OckiCard>

        <View style={styles.actions}>
          <PrimaryButton title={t('parentPanel.gem_ledger')} tone="outline" onPress={() => router.push('/gem-ledger')} />
          <PrimaryButton title={t('parentPanel.reset_data')} onPress={confirmReset} disabled={resetting} style={styles.resetButton} />
          <PrimaryButton
            title={t('parentPanel.lock')}
            tone="outline"
            onPress={() => {
              clear();
              router.replace('/profile');
            }}
          />
        </View>
      </ScreenScaffold>
    </>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    marginBottom: 16,
    gap: 8,
  },
  heroBadge: {
    fontSize: 12,
    fontWeight: '900',
    color: OckiTheme.color.moodAiAccent,
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  heroBody: {
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
  },
  groupCard: {
    gap: 12,
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: OckiTheme.color.surfaceCard,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  infoIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: OckiTheme.color.surfaceMint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '700',
    color: OckiTheme.color.outlineStrong,
  },
  actions: {
    gap: 12,
    paddingBottom: 12,
  },
  resetButton: {
    backgroundColor: OckiTheme.color.negative,
  },
});
