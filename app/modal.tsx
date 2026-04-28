import { Stack, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View } from 'react-native';

import { OckiCard } from '@/components/ui/OckiCard';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { ScreenScaffold } from '@/components/ui/ScreenScaffold';
import { OckiTheme } from '@/constants/OckiTheme';

export default function ModalScreen() {
  const { t } = useTranslation();
  const router = useRouter();

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <ScreenScaffold scroll={false}>
        <View style={styles.wrap}>
          <OckiCard tone="white" style={styles.card}>
            <Text style={styles.title}>{t('about.title', { defaultValue: '说明' })}</Text>
            <Text style={styles.body}>
              {t('modal.body', {
                defaultValue: '这是一个临时说明页，后续会替换成正式弹层内容。',
              })}
            </Text>
            <PrimaryButton
              title={t('modal.close', { defaultValue: '关闭' })}
              onPress={() => router.back()}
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
    gap: 14,
  },
  title: {
    fontSize: 24,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  body: {
    fontSize: 14,
    lineHeight: 22,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
  },
});
