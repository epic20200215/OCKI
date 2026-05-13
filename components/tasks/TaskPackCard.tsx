import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { OckiCard } from '@/components/ui/OckiCard';
import { OckiIcon } from '@/components/ui/OckiIcon';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { OckiTheme } from '@/constants/OckiTheme';
import { playUiTap } from '@/lib/audio/uiFeedback';
import { OckiFontStyles } from '@/lib/theme/typography';
import type { TaskPack } from '@/lib/tasks/taskPacks';

type Props = {
  pack: TaskPack;
  unlocked: boolean;
  index: number;
  t: (key: string) => string;
  onTryUnlock: (pack: TaskPack) => void;
  onOpen: (pack: TaskPack, unlocked: boolean) => void;
};

export function TaskPackCard({ pack, unlocked, index, t, onTryUnlock, onOpen }: Props) {
  return (
    <OckiCard
      tone={pack.tone}
      style={[styles.packCard, index % 2 ? styles.packCardTiltB : styles.packCardTiltA]}>
      <View style={styles.packTopRow}>
        <View style={styles.packTagPill}>
          <Ionicons
            name={pack.id === 'ocean' ? 'water-outline' : 'navigate-outline'}
            size={14}
            color={OckiTheme.color.outlineStrong}
          />
          <Text style={styles.packTagText}>{t(pack.tagKey)}</Text>
        </View>
        <View style={styles.lockBubble}>
          <Ionicons
            name={unlocked ? 'lock-open-outline' : 'lock-closed-outline'}
            size={22}
            color={OckiTheme.color.outlineStrong}
          />
        </View>
      </View>

      <Text style={styles.packTitle}>{t(pack.titleKey)}</Text>
      <Text style={styles.packBody}>{t(pack.bodyKey)}</Text>
      <View style={styles.dashedLine} />

      <View style={styles.packFooter}>
        {unlocked ? (
          <View style={styles.unlockedPill}>
            <Ionicons
              name="checkmark-circle-outline"
              size={16}
              color={OckiTheme.color.outlineStrong}
            />
            <Text style={styles.unlockedPillText}>{t('tasks.unlocked')}</Text>
          </View>
        ) : (
          <Pressable
            style={styles.costPill}
            onPressIn={() => void playUiTap()}
            onPress={() => onTryUnlock(pack)}>
            <OckiIcon name="gem" size={15} />
            <Text style={styles.costText}>{pack.cost}</Text>
          </Pressable>
        )}

        <PrimaryButton
          title={unlocked ? t('tasks.enter_pack') : t('tasks.preview_outline')}
          tone={unlocked ? 'primary' : 'outline'}
          onPress={() => onOpen(pack, unlocked)}
          style={styles.packActionButton}
        />
      </View>
    </OckiCard>
  );
}

const styles = StyleSheet.create({
  packCard: {
    gap: 12,
    borderWidth: 4,
    borderColor: OckiTheme.color.outlineStrong,
    shadowColor: '#111B37',
    shadowOpacity: 0.35,
    shadowRadius: 0,
    shadowOffset: { width: 4, height: 5 },
    elevation: 8,
  },
  packCardTiltA: { transform: [{ rotate: '-0.4deg' }] },
  packCardTiltB: { transform: [{ rotate: '0.5deg' }] },
  packTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  packTagPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  packTagText: {
    ...OckiFontStyles.fontCartoon,
    fontSize: 14,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  lockBubble: {
    width: 52,
    height: 52,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: '#BCC2D8',
    backgroundColor: '#F8FAFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  packTitle: {
    ...OckiFontStyles.fontTitle,
    fontSize: 26,
    lineHeight: 30,
    fontWeight: '800',
    color: OckiTheme.color.outlineStrong,
  },
  packBody: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '400',
    color: OckiTheme.color.textSecondary,
  },
  dashedLine: {
    borderBottomWidth: 4,
    borderBottomColor: OckiTheme.color.outlineStrong,
    borderStyle: 'dashed',
    marginVertical: 4,
  },
  packFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  unlockedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#EEFFF2',
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  unlockedPillText: {
    ...OckiFontStyles.fontTitle,
    fontSize: 16,
    fontWeight: '700',
    color: OckiTheme.color.outlineStrong,
  },
  costPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFF8E3',
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  costText: {
    ...OckiFontStyles.fontCartoon,
    fontSize: 16,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  packActionButton: {
    marginLeft: 'auto',
    minWidth: 120,
  },
});
