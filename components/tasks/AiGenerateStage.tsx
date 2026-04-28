import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { SceneAttention, ScenePanelEntrance, SceneStackItemEntrance } from '@/components/tasks/TaskSceneMotion';
import { OckiTheme, sketchCardShadow } from '@/constants/OckiTheme';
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
    ? resultBody.trim().slice(0, 84)
    : t('taskWidgets.ai_output_fallback');

  return (
    <ScenePanelEntrance triggerKey={triggerKey}>
      <View style={styles.wrap}>
      <SceneStackItemEntrance triggerKey={triggerKey}>
        <View style={styles.header}>
        <View style={styles.headerBadge}>
          <Ionicons name="sparkles-outline" size={16} color={OckiTheme.color.outlineStrong} />
          <Text style={styles.headerBadgeText}>{t('taskWidgets.ai_workbench_badge')}</Text>
        </View>
        <Text style={styles.title}>{presentation?.tool_name ?? t('taskWidgets.ai_workbench_title')}</Text>
        <Text style={styles.body}>
          {presentation?.tool_summary ?? t('taskWidgets.ai_workbench_body')}
        </Text>
        </View>
      </SceneStackItemEntrance>

      <View style={styles.workbench}>
        <SceneStackItemEntrance delayMs={70} triggerKey={triggerKey}>
          <View style={styles.flowColumn}>
          <Text style={styles.columnLabel}>{t('taskWidgets.ai_input_title')}</Text>
          <View style={styles.inputTray}>
            {sourceChips.length ? (
              sourceChips.map((chip) => (
                <View key={chip.id} style={styles.inputChip}>
                  <Ionicons name="albums-outline" size={14} color={OckiTheme.color.outlineStrong} />
                  <Text style={styles.inputChipText}>{chip.label}</Text>
                </View>
              ))
            ) : (
              <Text style={styles.emptyHint}>{t('taskWidgets.ai_input_empty')}</Text>
            )}
          </View>
          </View>
        </SceneStackItemEntrance>

        <SceneStackItemEntrance delayMs={130} triggerKey={triggerKey}>
          <View style={styles.coreColumn}>
          <Text style={styles.columnLabel}>{t('taskWidgets.ai_core_title')}</Text>
          <SceneAttention active={pending}>
            <View style={styles.coreOrb}>
              <View style={[styles.corePulse, pending ? styles.corePulseActive : null]} />
              <Ionicons
                name={pending ? 'git-network-outline' : resultBody ? 'checkmark-done-outline' : 'build-outline'}
                size={28}
                color={OckiTheme.color.outlineStrong}
              />
            </View>
          </SceneAttention>
          <View style={styles.stageRail}>
            {stages.map((stage, index) => {
              const state = resultBody
                ? index < stages.length
                : pending
                  ? index < activeStageIndex
                    ? 'done'
                    : index === activeStageIndex
                      ? 'active'
                      : 'idle'
                  : 'idle';
              return (
                <SceneStackItemEntrance
                  key={stage.id}
                  delayMs={170 + Math.min(index * 55, 160)}
                  triggerKey={triggerKey}>
                  <View style={styles.stageRow}>
                  <View
                    style={[
                      styles.stageDot,
                      state === 'done' ? styles.stageDotDone : null,
                      state === 'active' ? styles.stageDotActive : null,
                    ]}
                  />
                  <View style={styles.stageTextWrap}>
                    <Text style={styles.stageLabel}>{stage.label}</Text>
                    {stage.description ? <Text style={styles.stageDetail}>{stage.description}</Text> : null}
                  </View>
                </View>
                </SceneStackItemEntrance>
              );
            })}
          </View>
          </View>
        </SceneStackItemEntrance>

        <SceneStackItemEntrance delayMs={220} triggerKey={resultBody ? triggerKey + 999 : triggerKey}>
          <View style={styles.flowColumn}>
          <Text style={styles.columnLabel}>{t('taskWidgets.ai_output_title')}</Text>
          <View style={styles.outputCard}>
            <Text style={styles.outputLabel}>
              {presentation?.output_label ?? t('taskWidgets.ai_output_label')}
            </Text>
            <Text style={styles.outputBody}>{previewText}</Text>
          </View>
          </View>
        </SceneStackItemEntrance>
      </View>

      <SceneStackItemEntrance delayMs={260} triggerKey={triggerKey}>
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
    gap: 14,
  },
  header: {
    gap: 8,
  },
  headerBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#F8F1FF',
  },
  headerBadgeText: {
    fontSize: 12,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  title: {
    fontSize: 20,
    lineHeight: 26,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  body: {
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
  },
  workbench: {
    borderRadius: 28,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#EEF3FF',
    padding: 14,
    gap: 14,
    ...sketchCardShadow,
  },
  flowColumn: {
    gap: 8,
  },
  columnLabel: {
    fontSize: 12,
    fontWeight: '900',
    color: OckiTheme.color.moodAiAccent,
  },
  inputTray: {
    minHeight: 86,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFFFFF',
    padding: 10,
    gap: 8,
  },
  inputChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFF7D6',
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  inputChipText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '800',
    color: OckiTheme.color.outlineStrong,
  },
  emptyHint: {
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
  },
  coreColumn: {
    gap: 10,
  },
  coreOrb: {
    alignSelf: 'center',
    width: 92,
    height: 92,
    borderRadius: 46,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#D9E8FF',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  corePulse: {
    position: 'absolute',
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#FFFFFF',
    opacity: 0.3,
  },
  corePulseActive: {
    width: 76,
    height: 76,
    borderRadius: 38,
    opacity: 0.7,
  },
  stageRail: {
    gap: 8,
  },
  stageRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
  },
  stageDot: {
    marginTop: 4,
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFFFFF',
  },
  stageDotDone: {
    backgroundColor: OckiTheme.color.positive,
  },
  stageDotActive: {
    backgroundColor: OckiTheme.color.surfaceYellow,
  },
  stageTextWrap: {
    flex: 1,
    gap: 2,
  },
  stageLabel: {
    fontSize: 13,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  stageDetail: {
    fontSize: 11,
    lineHeight: 16,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
  },
  outputCard: {
    minHeight: 96,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFFDF8',
    padding: 12,
    gap: 6,
  },
  outputLabel: {
    fontSize: 12,
    fontWeight: '900',
    color: OckiTheme.color.moodAiAccent,
  },
  outputBody: {
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '800',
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
