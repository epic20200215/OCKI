import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { SceneAttention, ScenePanelEntrance, SceneStackItemEntrance } from '@/components/tasks/TaskSceneMotion';
import { OckiTheme } from '@/constants/OckiTheme';
import { playUiEvent } from '@/lib/audio/uiEvents';
import type { AiGeneratePresentation } from '@/lib/course/types';

type SourceChip = {
  id: string;
  label: string;
};

type Props = {
  presentation: AiGeneratePresentation | undefined;
  sourceChips: SourceChip[];
  pending: boolean;
  resultBody?: string | null;
  triggerKey?: number;
  onGenerate: () => void;
  onContinue: () => void;
};

const FALLBACK_STAGE_IDS = ['ingest', 'align', 'forge'] as const;

export function AiGenerateStage({
  presentation,
  sourceChips,
  pending,
  resultBody,
  triggerKey = 0,
  onGenerate,
  onContinue,
}: Props) {
  const { t } = useTranslation();
  const stages = useMemo(
    () =>
      presentation?.stages?.length
        ? presentation.stages
        : FALLBACK_STAGE_IDS.map((id) => ({
            id,
            label: t(`taskWidgets.ai_stage_${id}`),
            description: undefined,
          })),
    [presentation?.stages, t]
  );
  const [activeStageIndex, setActiveStageIndex] = useState(0);
  const previousPendingRef = useRef(false);
  const previousResultRef = useRef<string | null>(null);

  useEffect(() => {
    if (!pending) {
      setActiveStageIndex(0);
      return;
    }
    const timeout = setTimeout(() => {
      setActiveStageIndex((current) => (current + 1) % stages.length);
    }, 680);
    return () => clearTimeout(timeout);
  }, [pending, stages.length, activeStageIndex]);

  useEffect(() => {
    if (pending && !previousPendingRef.current) {
      void playUiEvent('ai_generate_start');
    }
    previousPendingRef.current = pending;
  }, [pending]);

  useEffect(() => {
    if (!pending) return;
    void playUiEvent('ai_generate_tick');
  }, [activeStageIndex, pending]);

  useEffect(() => {
    const trimmed = resultBody?.trim() ?? null;
    if (trimmed && previousResultRef.current !== trimmed) {
      void playUiEvent('ai_generate_done');
    }
    previousResultRef.current = trimmed;
  }, [resultBody]);

  const previewText = resultBody?.trim()
    ? resultBody.trim().slice(0, 72)
    : t('taskWidgets.ai_output_fallback');
  const visibleSourceChips = sourceChips.slice(0, 2);
  const activeStage = stages[activeStageIndex] ?? stages[0];

  return (
    <ScenePanelEntrance triggerKey={triggerKey}>
      <View style={styles.wrap}>
        <SceneStackItemEntrance triggerKey={triggerKey}>
          <View style={styles.sourceTray}>
            <Ionicons name="albums-outline" size={17} color={OckiTheme.color.outlineStrong} />
            <Text style={styles.sourceTitle}>已放入</Text>
            {visibleSourceChips.length ? (
              visibleSourceChips.map((chip) => (
                <View key={chip.id} style={styles.inputChip}>
                  <Text style={styles.inputChipText} numberOfLines={1}>
                    {chip.label}
                  </Text>
                </View>
              ))
            ) : (
              <Text style={styles.emptyHint}>{t('taskWidgets.ai_input_empty')}</Text>
            )}
            {sourceChips.length > visibleSourceChips.length ? (
              <Text style={styles.moreInputText}>+{sourceChips.length - visibleSourceChips.length}</Text>
            ) : null}
          </View>
        </SceneStackItemEntrance>

        <SceneStackItemEntrance delayMs={80} triggerKey={triggerKey}>
          <View style={styles.corePanel}>
            <SceneAttention active={pending}>
              <View style={[styles.coreIcon, resultBody && styles.coreIconDone]}>
                <Ionicons
                  name={pending ? 'git-network-outline' : resultBody ? 'checkmark-done-outline' : 'build-outline'}
                  size={24}
                  color={OckiTheme.color.outlineStrong}
                />
              </View>
            </SceneAttention>
            <View style={styles.coreTextWrap}>
              <Text style={styles.coreTitle} numberOfLines={1}>
                {presentation?.tool_name ?? t('taskWidgets.ai_workbench_title')}
              </Text>
              <Text style={styles.coreBody} numberOfLines={1}>
                {resultBody ? t('taskWidgets.ai_output_label') : pending ? activeStage?.label : presentation?.tool_summary ?? t('taskWidgets.ai_workbench_body')}
              </Text>
              <View style={styles.stageDots}>
                {stages.map((stage, index) => (
                  <View
                    key={stage.id}
                    style={[
                      styles.stageDot,
                      (resultBody || (pending && index <= activeStageIndex)) && styles.stageDotOn,
                    ]}
                  />
                ))}
              </View>
            </View>
          </View>
        </SceneStackItemEntrance>

        {resultBody ? (
          <SceneStackItemEntrance delayMs={120} triggerKey={triggerKey + 999}>
            <View style={styles.outputCard}>
              <Text style={styles.outputBody} numberOfLines={2}>
                {previewText}
              </Text>
            </View>
          </SceneStackItemEntrance>
        ) : null}

        <SceneStackItemEntrance delayMs={160} triggerKey={triggerKey}>
          <Pressable
            style={[styles.cta, pending ? styles.ctaMuted : resultBody ? styles.ctaReady : null]}
            disabled={pending}
            onPress={resultBody ? onContinue : onGenerate}>
            <Text style={styles.ctaText}>
              {resultBody ? t('taskWidgets.ai_continue_to_quality') : t('taskWidgets.ai_start_generation')}
            </Text>
          </Pressable>
        </SceneStackItemEntrance>
      </View>
    </ScenePanelEntrance>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 8,
  },
  sourceTray: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFF1A7',
    paddingHorizontal: 9,
    paddingVertical: 7,
    overflow: 'hidden',
  },
  sourceTitle: {
    fontSize: 12,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  inputChip: {
    maxWidth: 84,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  inputChipText: {
    fontSize: 10,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  emptyHint: {
    flex: 1,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '800',
    color: OckiTheme.color.textSecondary,
  },
  moreInputText: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '900',
    color: OckiTheme.color.textSecondary,
  },
  corePanel: {
    minHeight: 72,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 20,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#EEF3FF',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  coreIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#D9E8FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  coreIconDone: {
    backgroundColor: '#8EDFA8',
  },
  coreTextWrap: {
    flex: 1,
    gap: 4,
  },
  coreTitle: {
    fontSize: 15,
    lineHeight: 18,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  coreBody: {
    fontSize: 12,
    lineHeight: 15,
    fontWeight: '800',
    color: OckiTheme.color.textSecondary,
  },
  stageDots: {
    flexDirection: 'row',
    gap: 5,
  },
  stageDot: {
    width: 18,
    height: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFFFFF',
  },
  stageDotOn: {
    backgroundColor: '#FFC222',
  },
  outputCard: {
    minHeight: 50,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFFDF8',
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  outputBody: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  cta: {
    minHeight: OckiTheme.touchTarget.minHeight,
    borderRadius: OckiTheme.radius.button,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: OckiTheme.color.brandPrimary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  ctaMuted: {
    opacity: 0.7,
  },
  ctaReady: {
    backgroundColor: '#88D8A7',
  },
  ctaText: {
    fontSize: 15,
    fontWeight: '900',
    color: '#FFFFFF',
  },
});
