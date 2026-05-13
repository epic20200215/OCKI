import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { TaskIllustration } from '@/components/art/TaskIllustration';
import { OckiCard } from '@/components/ui/OckiCard';
import { OckiTheme } from '@/constants/OckiTheme';
import { playUiTap } from '@/lib/audio/uiFeedback';
import { OckiFontStyles } from '@/lib/theme/typography';

type Props = {
  cardId: string;
  taskId: string;
  taskTitle: string;
  regionId: string;
  npcId?: string | null;
  variantType?: string;
  createdAt: string;
  gradeLabel: string;
  qualityLabel?: string;
  rewardLabel?: string;
  index: number;
};

export function CompletedTaskCard({
  cardId,
  taskId,
  taskTitle,
  regionId,
  npcId,
  variantType,
  createdAt,
  gradeLabel,
  qualityLabel,
  rewardLabel,
  index,
}: Props) {
  const router = useRouter();
  return (
    <Pressable
      onPressIn={() => void playUiTap()}
      onPress={() =>
        router.push({
          pathname: '/result-detail/[cardId]' as never,
          params: { cardId },
        })
      }>
      <OckiCard
        key={cardId}
        tone="white"
        style={[styles.doneCard, index % 2 ? styles.doneCardTiltB : styles.doneCardTiltA]}>
        <TaskIllustration
          taskId={taskId}
          title={taskTitle}
          regionId={regionId}
          npcId={npcId}
          variantType={variantType}
          compact
          showTitle={false}
        />
        <View style={styles.doneTopRow}>
          <Text style={styles.doneTitle} numberOfLines={1}>
            {taskTitle}
          </Text>
          <Text style={styles.doneTime}>{createdAt}</Text>
        </View>
        <Text style={styles.doneGrade}>{gradeLabel}</Text>
        {qualityLabel || rewardLabel ? (
          <View style={styles.metaRow}>
            {qualityLabel ? <Text style={styles.metaText}>{qualityLabel}</Text> : null}
            {rewardLabel ? <Text style={styles.metaText}>{rewardLabel}</Text> : null}
          </View>
        ) : null}
      </OckiCard>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  doneCard: {
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    shadowColor: '#1A2442',
    shadowOpacity: 0.18,
    shadowRadius: 0,
    shadowOffset: { width: 2, height: 4 },
    elevation: 5,
    gap: 6,
  },
  doneCardTiltA: { transform: [{ rotate: '-0.35deg' }] },
  doneCardTiltB: { transform: [{ rotate: '0.4deg' }] },
  doneTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  doneTitle: {
    ...OckiFontStyles.fontTitle,
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    color: OckiTheme.color.outlineStrong,
  },
  doneTime: {
    fontSize: 12,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
  },
  doneGrade: {
    ...OckiFontStyles.fontCartoon,
    fontSize: 14,
    fontWeight: '800',
    color: OckiTheme.color.textSecondary,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  metaText: {
    fontSize: 12,
    fontWeight: '800',
    color: OckiTheme.color.moodAiAccent,
  },
});
