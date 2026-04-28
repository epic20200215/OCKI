import Ionicons from '@expo/vector-icons/Ionicons';
import { Stack, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, View } from 'react-native';

import { OckiCard } from '@/components/ui/OckiCard';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { ScreenScaffold } from '@/components/ui/ScreenScaffold';
import { SubPageHeader } from '@/components/ui/SubPageHeader';
import { OckiTheme } from '@/constants/OckiTheme';
import { useParentSessionStore } from '@/lib/stores/parentSessionStore';

export default function ParentGateScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const grant = useParentSessionStore((s) => s.grantParentAccess);
  const [answer, setAnswer] = useState('');
  const { expected, prompt } = useMemo(() => {
    const a = 4 + Math.floor(Math.random() * 12);
    const b = 4 + Math.floor(Math.random() * 12);
    return { expected: String(a + b), prompt: `${a} + ${b}` };
  }, []);

  const submit = () => {
    if (answer.trim() === expected) {
      grant();
      router.replace('/parent-panel');
    } else {
      Alert.alert(t('parentGate.wrong_title'), t('parentGate.wrong_body'));
    }
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScreenScaffold scroll={false}>
          <SubPageHeader />

          <View style={styles.wrap}>
            <OckiCard tone="white" style={styles.card}>
              <View style={styles.iconWrap}>
                <Ionicons name="shield-checkmark-outline" size={28} color={OckiTheme.color.outlineStrong} />
              </View>
              <Text style={styles.badge}>{t('parentGate.badge')}</Text>
              <Text style={styles.title}>{t('parentGate.title')}</Text>
              <Text style={styles.body}>{t('parentGate.body')}</Text>
              <View style={styles.mathCard}>
                <Text style={styles.mathLabel}>{t('parentGate.math_label')}</Text>
                <Text style={styles.math}>{prompt} = ?</Text>
              </View>
              <TextInput
                style={styles.input}
                keyboardType="number-pad"
                value={answer}
                onChangeText={setAnswer}
                placeholder={t('parentGate.placeholder')}
                placeholderTextColor={OckiTheme.color.textSecondary}
              />
              <PrimaryButton title={t('parentGate.confirm')} onPress={submit} style={styles.button} />
            </OckiCard>
          </View>
        </ScreenScaffold>
      </KeyboardAvoidingView>
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  wrap: {
    flex: 1,
    justifyContent: 'center',
  },
  card: {
    alignItems: 'center',
  },
  iconWrap: {
    width: 72,
    height: 72,
    borderRadius: 26,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: OckiTheme.color.surfaceMint,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  badge: {
    fontSize: 12,
    fontWeight: '900',
    color: OckiTheme.color.moodAiAccent,
  },
  title: {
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
  mathCard: {
    width: '100%',
    borderRadius: 22,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: OckiTheme.color.surfaceWarm,
    paddingVertical: 16,
    paddingHorizontal: 14,
    alignItems: 'center',
    marginTop: 18,
    marginBottom: 12,
  },
  mathLabel: {
    fontSize: 12,
    fontWeight: '900',
    color: OckiTheme.color.textSecondary,
  },
  math: {
    marginTop: 6,
    fontSize: 30,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  input: {
    width: '100%',
    borderRadius: 18,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: OckiTheme.color.surfaceCard,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 22,
    fontWeight: '800',
    color: OckiTheme.color.outlineStrong,
    textAlign: 'center',
    marginBottom: 12,
  },
  button: {
    alignSelf: 'stretch',
  },
});
