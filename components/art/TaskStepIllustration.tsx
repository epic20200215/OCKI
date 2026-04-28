import Ionicons from '@expo/vector-icons/Ionicons';
import {
  Image,
  StyleSheet,
  Text,
  View,
  type ImageStyle,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useTranslation } from 'react-i18next';

import { NpcPortrait } from '@/components/art/NpcPortrait';
import { OckiTheme } from '@/constants/OckiTheme';
import { getGeneratedArtSource } from '@/lib/assets/generatedArtRegistry';
import {
  hasGeneratedArtSource,
  resolveGeneratedTaskStepIllustrationId,
} from '@/lib/assets/generatedArtSelectors';
import type { TaskStep } from '@/lib/course/types';
import { getRegionLabel } from '@/lib/regions/regionPresentation';

type Props = {
  taskId: string;
  step: TaskStep;
  regionId: string;
  npcId?: string | null;
  style?: StyleProp<ViewStyle>;
};

const STEP_META = {
  narrative: {
    labelKey: 'art.step_narrative',
    icon: 'sparkles-outline',
    accent: '#FFE7A8',
    tint: '#FFF7DB',
  },
  multi_choice: {
    labelKey: 'art.step_multi_choice',
    icon: 'albums-outline',
    accent: '#CFE8FF',
    tint: '#EEF7FF',
  },
  single_choice: {
    labelKey: 'art.step_single_choice',
    icon: 'checkmark-circle-outline',
    accent: '#D9F2C9',
    tint: '#F4FFE9',
  },
  text_input: {
    labelKey: 'art.step_text_input',
    icon: 'create-outline',
    accent: '#FFE0C7',
    tint: '#FFF4EA',
  },
  ai_generate: {
    labelKey: 'art.step_ai_generate',
    icon: 'color-wand-outline',
    accent: '#E1D6FF',
    tint: '#F4F0FF',
  },
  quality_check: {
    labelKey: 'art.step_quality_check',
    icon: 'shield-checkmark-outline',
    accent: '#FFD8B5',
    tint: '#FFF2E3',
  },
  review: {
    labelKey: 'art.step_review',
    icon: 'reader-outline',
    accent: '#FFE7A8',
    tint: '#FFF8DF',
  },
  iteration_choice: {
    labelKey: 'art.step_iteration_choice',
    icon: 'refresh-outline',
    accent: '#D8E6FF',
    tint: '#F2F7FF',
  },
} as const;

function getStepMeta(stepType: TaskStep['step_type']) {
  return STEP_META[stepType] ?? STEP_META.narrative;
}

export function TaskStepIllustration({ taskId, step, regionId, npcId, style }: Props) {
  const { t } = useTranslation();
  const artId = step.step_id
    ? resolveGeneratedTaskStepIllustrationId(taskId, step.step_id)
    : undefined;
  if (artId && hasGeneratedArtSource(artId)) {
    return (
      <Image
        source={getGeneratedArtSource(artId)}
        resizeMode="cover"
        style={[styles.generatedArt, style as StyleProp<ImageStyle>]}
      />
    );
  }

  const meta = getStepMeta(step.step_type);

  return (
    <View style={[styles.frame, { backgroundColor: meta.tint }, style]}>
      <View style={[styles.blob, styles.blobOne, { backgroundColor: meta.accent }]} />
      <View style={[styles.blob, styles.blobTwo]} />
      <View style={styles.topRow}>
        <View style={[styles.stepPill, { backgroundColor: meta.accent }]}>
          <Ionicons
            name={meta.icon as keyof typeof Ionicons.glyphMap}
            size={13}
            color={OckiTheme.color.outlineStrong}
          />
          <Text style={styles.stepPillText}>{t(meta.labelKey as never)}</Text>
        </View>
      </View>
      <Text style={styles.stepTitle} numberOfLines={2}>
        {step.title}
      </Text>
      <Text style={styles.stepInstruction} numberOfLines={3}>
        {step.instruction}
      </Text>
      <View style={styles.bottomRow}>
        <View style={styles.regionChip}>
          <Ionicons name="location-outline" size={12} color={OckiTheme.color.outlineStrong} />
          <Text style={styles.regionChipText}>{getRegionLabel(regionId)}</Text>
        </View>
        <NpcPortrait npcId={npcId ?? 'npc_octi'} size={44} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  generatedArt: {
    width: '100%',
    minHeight: 176,
    borderRadius: 24,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFFFFF',
  },
  frame: {
    width: '100%',
    minHeight: 176,
    overflow: 'hidden',
    borderRadius: 24,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    paddingHorizontal: 14,
    paddingVertical: 14,
    gap: 10,
  },
  blob: {
    position: 'absolute',
    borderRadius: 999,
    opacity: 0.9,
  },
  blobOne: {
    top: -20,
    right: -12,
    width: 92,
    height: 92,
  },
  blobTwo: {
    left: -16,
    bottom: -28,
    width: 120,
    height: 120,
    backgroundColor: '#FFFFFFAA',
  },
  topRow: {
    flexDirection: 'row',
  },
  stepPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  stepPillText: {
    fontSize: 12,
    fontWeight: '800',
    color: OckiTheme.color.outlineStrong,
  },
  stepTitle: {
    maxWidth: '78%',
    fontSize: 20,
    lineHeight: 26,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  stepInstruction: {
    maxWidth: '86%',
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
  },
  bottomRow: {
    marginTop: 'auto',
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 10,
  },
  regionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  regionChipText: {
    fontSize: 12,
    fontWeight: '800',
    color: OckiTheme.color.outlineStrong,
  },
});
