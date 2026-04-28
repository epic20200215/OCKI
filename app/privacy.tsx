import { Stack } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text } from 'react-native';

import { OckiCard } from '@/components/ui/OckiCard';
import { ScreenScaffold } from '@/components/ui/ScreenScaffold';
import { SubPageHeader } from '@/components/ui/SubPageHeader';
import { OckiTheme } from '@/constants/OckiTheme';

export default function PrivacyScreen() {
  const { t } = useTranslation();
  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <ScreenScaffold scroll>
        <SubPageHeader title={t('privacy.title')} />
        <OckiCard tone="white" style={styles.card}>
          <Text style={styles.title}>{t('privacy.title')}</Text>
          <Text style={styles.body}>{t('privacy.intro')}</Text>
        </OckiCard>
        <OckiCard tone="lavender" style={styles.card}>
          <Text style={styles.section}>{t('privacy.data_local')}</Text>
          <Text style={styles.section}>{t('privacy.analytics')}</Text>
          <Text style={styles.section}>{t('privacy.remote_config')}</Text>
          <Text style={styles.section}>{t('privacy.notifications')}</Text>
          <Text style={styles.section}>{t('privacy.children')}</Text>
          <Text style={styles.note}>{t('privacy.legal_note')}</Text>
        </OckiCard>
      </ScreenScaffold>
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 10,
    marginBottom: 14,
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  body: {
    fontSize: 14,
    lineHeight: 22,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
  },
  section: {
    fontSize: 14,
    lineHeight: 22,
    fontWeight: '700',
    color: OckiTheme.color.outlineStrong,
  },
  note: {
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
  },
});
