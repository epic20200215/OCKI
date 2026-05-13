import { useSQLiteContext } from 'expo-sqlite';
import { useTranslation } from 'react-i18next';
import { useEffect } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { OckiTheme } from '@/constants/OckiTheme';
import { SecondBatchIcon } from '@/components/ui/SecondBatchIcon';
import { playUiEvent } from '@/lib/audio/uiEvents';
import { playUiTap } from '@/lib/audio/uiFeedback';
import { ACHIEVEMENT_DEFS } from '@/lib/achievements/catalog';
import { markAchievementModalSeen } from '@/lib/db/achievementRepository';
import { OckiFontStyles } from '@/lib/theme/typography';


type Props = {
  visible: boolean;
  achievementId: string | null;
  onClose: () => void;
};

export function AchievementUnlockModal({ visible, achievementId, onClose }: Props) {
  const { t } = useTranslation();
  const db = useSQLiteContext();
  const def = achievementId ? ACHIEVEMENT_DEFS.find((a) => a.id === achievementId) : undefined;

  useEffect(() => {
    if (!visible || !achievementId) return;
    void playUiEvent('achievement_unlock');
    void markAchievementModalSeen(db, achievementId).catch(() => {
      /* noop */
    });
  }, [achievementId, db, visible]);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          {def ? <SecondBatchIcon id={def.iconId} size={52} style={styles.sparkIcon} /> : null}
          <Text style={styles.title}>{t('achievementUnlock.title')}</Text>
          {def ? (
            <>
              <Text style={styles.name}>{t(def.titleKey as never)}</Text>
              <Text style={styles.desc}>{t(def.descKey as never)}</Text>
            </>
          ) : (
            <Text style={styles.desc}>{t('achievementUnlock.generic')}</Text>
          )}
          <Pressable style={styles.btn} onPressIn={() => void playUiTap()} onPress={onClose}>

            <Text style={styles.btnText}>{t('achievementUnlock.cta')}</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    backgroundColor: OckiTheme.color.surfaceCard,
    borderRadius: OckiTheme.radius.modal,
    padding: 24,
    alignItems: 'center',
  },
  sparkIcon: { marginBottom: 8 },
  title: {
    ...OckiFontStyles.fontStory,
    fontSize: OckiTheme.fontSize.h2,
    fontWeight: '800',
    color: OckiTheme.color.textOnPlayful,
  },
  name: {
    ...OckiFontStyles.fontTitle,
    marginTop: 12,
    fontSize: OckiTheme.fontSize.h3,
    fontWeight: '700',
    color: OckiTheme.color.moodAiAccent,
  },
  desc: { marginTop: 8, fontSize: OckiTheme.fontSize.body, color: OckiTheme.color.textSecondary, textAlign: 'center' },
  btn: {
    marginTop: 20,
    alignSelf: 'stretch',
    backgroundColor: OckiTheme.color.brandPrimary,
    paddingVertical: 14,
    borderRadius: OckiTheme.radius.button,
    alignItems: 'center',
    minHeight: OckiTheme.touchTarget.minHeight,
    justifyContent: 'center',
  },
  btnText: {
    ...OckiFontStyles.fontCartoon,
    color: '#fff',
    fontWeight: '700',
    fontSize: OckiTheme.fontSize.body,
  },
});
