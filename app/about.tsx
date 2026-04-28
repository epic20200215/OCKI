import Constants from 'expo-constants';
import { Stack } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text } from 'react-native';

import { OckiCard } from '@/components/ui/OckiCard';
import { ScreenScaffold } from '@/components/ui/ScreenScaffold';
import { SubPageHeader } from '@/components/ui/SubPageHeader';
import { OckiTheme } from '@/constants/OckiTheme';

export default function AboutScreen() {
  const { t } = useTranslation();
  const version = Constants.expoConfig?.version ?? '1.0.0';

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <ScreenScaffold scroll>
        <SubPageHeader />

        <OckiCard tone="blue" style={styles.heroCard}>
          <Text style={styles.name}>OCKI</Text>
          <Text style={styles.version}>{t('about.version', { v: version })}</Text>
          <Text style={styles.body}>{t('about.body')}</Text>
        </OckiCard>
      </ScreenScaffold>
    </>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    gap: 8,
  },
  name: {
    fontSize: 34,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  version: {
    fontSize: 14,
    fontWeight: '800',
    color: OckiTheme.color.outlineStrong,
  },
  body: {
    fontSize: 14,
    lineHeight: 22,
    fontWeight: '700',
    color: OckiTheme.color.outlineStrong,
  },
});
