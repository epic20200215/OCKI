import Ionicons from '@expo/vector-icons/Ionicons';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useTranslation } from 'react-i18next';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, TextInput, View } from 'react-native';

import { AchievementUnlockModal } from '@/components/achievements/AchievementUnlockModal';
import { AiGenerateStage } from '@/components/tasks/AiGenerateStage';
import { AiQualityProgressBar } from '@/components/tasks/AiQualityProgressBar';
import { ImmersiveTaskStage } from '@/components/tasks/ImmersiveTaskStage';
import { SampleCardGrid } from '@/components/tasks/SampleCardGrid';
import { StrategyChoiceCards } from '@/components/tasks/StrategyChoiceCards';
import { TagDropBoard } from '@/components/tasks/TagDropBoard';
import { TaskCompletionPager } from '@/components/tasks/TaskCompletionPager';
import { TaskHotspotCollection } from '@/components/tasks/TaskHotspotCollection';
import { TaskLaunchTransition, TaskRouteFadeIn } from '@/components/tasks/TaskLaunchTransition';
import { TaskStoryIntro } from '@/components/tasks/TaskStoryIntro';
import { ValidationBench } from '@/components/tasks/ValidationBench';
import { OckiCard } from '@/components/ui/OckiCard';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { ScreenScaffold } from '@/components/ui/ScreenScaffold';
import { evaluateStep, AI_FALLBACK_QUALITY } from '@/lib/api/aiClient';
import { logEvent } from '@/lib/analytics/telemetry';
import { eventFromInteractionMode, playUiEvent, type UiAudioEvent } from '@/lib/audio/uiEvents';

import { OckiTheme } from '@/constants/OckiTheme';
import { finalizeDemoTaskAttempt } from '@/lib/course/finalizeDemoTaskAttempt';
import { bumpIteration, getCurrentStep } from '@/lib/course/engine';
import { localizedText } from '@/lib/course/taskInfoSheet';
import {
  buildReworkHint,
  countSelectionErrors,
  resolveQualityCheck,
  resolveSelectedOptionIds,
} from '@/lib/course/quality';
import type { AgeBand, AttemptState, TaskStep, TaskVariantType } from '@/lib/course/types';
import { getTaskByIdOrFallback } from '@/lib/data/tasks/registry';
import { getTaskInfoSheet } from '@/lib/data/tasks/taskInfoRegistry';
import {
  completeTaskProgressSnapshot,
  getLatestInProgressTaskProgressSnapshot,
  snapshotRowToAttempt,
  upsertTaskProgressSnapshot,
} from '@/lib/db/taskProgressSnapshotRepository';
import {
  completeAttempt,
  getLatestInProgressAttempt as getLatestInProgressTaskAttempt,
  insertInProgressAttempt as insertTaskAttempt,
  rowToAttempt as taskAttemptRowToAttempt,
  updateAttemptProgress as updateTaskAttemptProgress,
} from '@/lib/db/taskAttemptRepository';

import { buildNpcDialogueScene } from '@/lib/npc/dialogueScene';
import { useUserStore } from '@/lib/stores/userStore';
import { useTaskTransitionCoverStore } from '@/lib/ui/taskTransitionCoverStore';
import { buildUserNickname } from '@/lib/user/profileDisplay';

const MAX_AI_ROUNDS = 6;

type TaskRole = 'main' | 'sub';

type ResultSummary = {
  grade: string;
  gems: number;
  bonusGems: number;
  quality: number;
  taskTitle: string;
  rankXpGain: number;
  abilityGainTotal: number;
  abilityHighlights: { abilityKey: string; gain: number }[];
  worldFeedbackAction:
    | {
        kind: 'thread';
        label: string;
        threadId: string;
      }
    | {
        kind: 'world_map';
        label: string;
      }
    | null;
};

type AiFailureState = {
  code: 'network' | 'timeout' | 'http';
  message: string;
};

function parseRole(v: string | string[] | undefined): TaskRole {
  const raw = Array.isArray(v) ? v[0] : v;
  return raw === 'sub' ? 'sub' : 'main';
}

function freshAttempt(taskId: string): AttemptState {
  return {
    attemptId: `att_${Date.now()}`,
    taskId,
    currentStepIndex: 0,
    inputs: {},
    iterationCount: 0,
    ethicsPhaseDone: false,
  };
}

function stepStorageKey(step: TaskStep | undefined) {
  if (!step) return null;
  return step.step_id ?? `step_${step.step_index}`;
}

function readStoredSelection(
  inputs: Record<string, unknown>,
  step: TaskStep | undefined
): string[] {
  const key = stepStorageKey(step);
  if (!key) return [];
  const record = inputs[key];
  if (!record || typeof record !== 'object') return [];
  const data = record as { choiceId?: unknown; choiceIds?: unknown };
  if (typeof data.choiceId === 'string') return [data.choiceId];
  if (Array.isArray(data.choiceIds)) {
    return data.choiceIds.filter((item): item is string => typeof item === 'string');
  }
  return [];
}

function readStoredTextDraft(
  inputs: Record<string, unknown>,
  step: TaskStep | undefined
): string {
  const key = stepStorageKey(step);
  if (key) {
    const record = inputs[key];
    if (record && typeof record === 'object' && typeof (record as { text?: unknown }).text === 'string') {
      return (record as { text: string }).text;
    }
  }
  return typeof inputs.textAnswer === 'string' ? inputs.textAnswer : '';
}

function buildDraftInputs(
  baseInputs: Record<string, unknown>,
  step: TaskStep | undefined,
  selectedIds: string[],
  textDraft: string
): Record<string, unknown> | null {
  const key = stepStorageKey(step);
  if (!key || !step) return null;

  if (step.step_type === 'text_input') {
    return {
      ...baseInputs,
      [key]: { text: textDraft },
      textAnswer: textDraft,
    };
  }

  if (step.step_type === 'multi_choice') {
    return {
      ...baseInputs,
      [key]: { choiceIds: selectedIds },
    };
  }

  if (step.step_type === 'single_choice' && selectedIds.length > 0) {
    return {
      ...baseInputs,
      [key]: { choiceId: selectedIds[0] },
    };
  }

  return null;
}

function stripAiInputs(inputs: Record<string, unknown>): Record<string, unknown> {
  const next = { ...inputs };
  delete next.ai;
  delete next.aiQuality;
  delete next.aiFallback;
  delete next.quality;
  delete next.qualityCheck;
  return next;
}

function taskVariantLabel(variant: TaskVariantType | undefined) {
  if (variant === 'mainline') return '主线任务';
  if (variant === 'daily') return '日常任务';
  if (variant === 'probe') return '能力探测';
  if (variant === 'onboarding') return '引导任务';
  return '任务';
}

function readStoredOptionLabels(
  inputs: Record<string, unknown>,
  step: TaskStep | undefined
): { id: string; label: string }[] {
  const ids = readStoredSelection(inputs, step);
  if (!ids.length) return [];
  return ids.map((id) => ({
    id,
    label: step?.options?.find((option) => option.id === id)?.label ?? id,
  }));
}

export default function DemoTaskScreen() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const db = useSQLiteContext();
  const { taskId, role: roleParam, launch } = useLocalSearchParams<{
    taskId?: string;
    role?: string;
    launch?: string;
  }>();
  const task = useMemo(() => getTaskByIdOrFallback(taskId), [taskId]);
  const taskInfoSheet = useMemo(() => getTaskInfoSheet(task.task_id), [task.task_id]);
  const locale = i18n.resolvedLanguage ?? i18n.language ?? 'zh-Hans';
  const taskDisplayTitle = useMemo(
    () => localizedText(taskInfoSheet?.task.title, locale, taskInfoSheet?.default_locale) || task.title,
    [locale, task.title, taskInfoSheet]
  );
  const taskDisplayTypeLabel = useMemo(
    () =>
      localizedText(taskInfoSheet?.task.type_label, locale, taskInfoSheet?.default_locale) ||
      taskVariantLabel(task.task_variant_type),
    [locale, task.task_variant_type, taskInfoSheet]
  );
  const taskChapters = useMemo(
    () => [...(taskInfoSheet?.chapters ?? [])].sort((a, b) => a.chapter_index - b.chapter_index),
    [taskInfoSheet?.chapters]
  );
  const role = parseRole(roleParam);
  const gems = useUserStore((s) => s.gems);
  const profileStreak = useUserStore((s) => s.streak);
  const lifetimeTaskCompletes = useUserStore((s) => s.lifetimeTaskCompletes);
  const recordTaskCompletion = useUserStore((s) => s.recordTaskCompletion);
  const recordStructuredCommissionCompletion = useUserStore((s) => s.recordStructuredCommissionCompletion);
  const recordStructuredTaskCompletion = useUserStore((s) => s.recordStructuredTaskCompletion);
  const setTaskTransitionCoverActive = useTaskTransitionCoverStore((state) => state.setTaskTransitionCoverActive);
  const prepareMainReturnAnimation = useTaskTransitionCoverStore((state) => state.prepareMainReturnAnimation);
  const completeOnboardingIntro = useUserStore((s) => s.completeOnboardingIntro);
  const setOnboardingStep = useUserStore((s) => s.setOnboardingStep);
  const setAgeBand = useUserStore((s) => s.setAgeBand);
  const setAbilityPlacement = useUserStore((s) => s.setAbilityPlacement);
  const markFirstMainlineGuided = useUserStore((s) => s.markFirstMainlineGuided);
  const onboardingAgeTier = useUserStore((s) => s.onboardingAgeTier);
  const syncStructuredTaskRail = useUserStore((s) => s.syncStructuredTaskRail);
  const orderedSteps = useMemo(() => [...task.steps].sort((a, b) => a.step_index - b.step_index), [task.steps]);
  const userNickname = useMemo(
    () => buildUserNickname({ gems, lifetimeTaskCompletes, streak: profileStreak }),
    [gems, lifetimeTaskCompletes, profileStreak]
  );
  const primaryNpcId = useMemo(
    () => task.npc_ids?.find((npcId) => npcId !== 'npc_ocki') ?? task.npc_ids?.[0] ?? 'npc_ocki',
    [task.npc_ids]
  );
  const stepById = useMemo(
    () =>
      Object.fromEntries(
        orderedSteps
          .filter((item) => item.step_id)
          .map((item) => [item.step_id as string, item])
      ) as Record<string, TaskStep>,
    [orderedSteps]
  );

  const aiStepIndex = useMemo(() => {
    const gen = [...orderedSteps].reverse().find((s) => s.step_type === 'ai_generate');
    return gen?.step_index ?? 0;
  }, [orderedSteps]);

  const [hydrated, setHydrated] = useState(false);
  const [attempt, setAttempt] = useState<AttemptState>(() => freshAttempt(task.task_id));
  const [summary, setSummary] = useState<ResultSummary | null>(null);
  const [exitToHome, setExitToHome] = useState(false);
  const [aiPending, setAiPending] = useState(false);
  const [aiFailure, setAiFailure] = useState<AiFailureState | null>(null);
  const [textDraft, setTextDraft] = useState('');
  const [unlockModalId, setUnlockModalId] = useState<string | null>(null);
  const [selectedOptionIds, setSelectedOptionIds] = useState<string[]>([]);
  const [answeredCallStepIds, setAnsweredCallStepIds] = useState<string[]>([]);
  const [dismissedChapterStepIds, setDismissedChapterStepIds] = useState<string[]>([]);
  const [completedDialogueStepIds, setCompletedDialogueStepIds] = useState<string[]>([]);
  const playedInteractionStepIdsRef = useRef<Set<string>>(new Set());
  const playedQualityStepIdsRef = useRef<Set<string>>(new Set());
  const playedPresentationStepIdsRef = useRef<Set<string>>(new Set());
  const showAiDevMode = false;

  const resolveAgeBand = useCallback((tier: string | null): AgeBand => {
    if (tier === '13-15') return '13-15';
    if (tier === '9-12') return '9-12';
    return '6-8';
  }, []);

  useEffect(() => {
    let alive = true;
    const firstStep = task.steps[0]?.step_index ?? 0;
    void (async () => {
      const [attemptRow, snapshotRow] = await Promise.all([
        getLatestInProgressTaskAttempt(db, task.task_id),
        getLatestInProgressTaskProgressSnapshot(db, task.task_id),
      ]);
      if (!alive) return;
      if (snapshotRow) {
        const restored = snapshotRowToAttempt(snapshotRow);
        setAttempt(restored);
        if (!attemptRow) {
          await insertTaskAttempt(db, restored, snapshotRow.updated_at);
        }
      } else if (attemptRow) {
        const restored = taskAttemptRowToAttempt(attemptRow);
        setAttempt(restored);
        await upsertTaskProgressSnapshot(
          db,
          restored,
          stepStorageKey(getCurrentStep(task, restored)),
          attemptRow.created_at
        );
      } else {
        const next = freshAttempt(task.task_id);
        next.currentStepIndex = firstStep;
        setAttempt(next);
        const createdAtIso = new Date().toISOString();
        await insertTaskAttempt(db, next, createdAtIso);
        await upsertTaskProgressSnapshot(
          db,
          next,
          stepStorageKey(getCurrentStep(task, next)),
          createdAtIso
        );
      }
      setHydrated(true);
    })().catch(() => {
      if (alive) setHydrated(true);
    });
    return () => {
      alive = false;
    };
  }, [db, task]);

  const persist = useCallback(
    async (next: AttemptState) => {
      setAttempt(next);
      try {
        const updatedAtIso = new Date().toISOString();
        await Promise.all([
          updateTaskAttemptProgress(db, next),
          upsertTaskProgressSnapshot(
            db,
            next,
            stepStorageKey(getCurrentStep(task, next)),
            updatedAtIso
          ),
        ]);
      } catch {
        /* offline */
      }
    },
    [db, task]
  );

  const finishTaskAndShowResult = useCallback(
    async (finalAttempt: AttemptState) => {
      if (task.is_formal_task === false) {
        const completedAtIso = new Date().toISOString();
        try {
          await completeAttempt(db, finalAttempt.attemptId);
          await completeTaskProgressSnapshot(db, finalAttempt, completedAtIso);
        } catch {
          /* noop */
        }
        recordStructuredTaskCompletion(task.task_id);
        completeOnboardingIntro();
        setOnboardingStep(4);
        setAgeBand(resolveAgeBand(onboardingAgeTier));
        setAbilityPlacement({ current: 'L1', candidate: 'L2', confidence: 0.64 });
        syncStructuredTaskRail();
        router.replace('/onboarding/complete');
        return;
      }

      const summaryResult = await finalizeDemoTaskAttempt({
        attempt: finalAttempt,
        db,
        role,
        task,
        recordTaskCompletion,
        recordStructuredCommissionCompletion,
        getUserState: useUserStore.getState,
      });
      if (!summaryResult) return;
      try {
        await completeTaskProgressSnapshot(db, finalAttempt, new Date().toISOString());
      } catch {
        /* noop */
      }
      recordStructuredTaskCompletion(task.task_id);
      syncStructuredTaskRail();
      if (
        task.task_variant_type === 'mainline' &&
        !useUserStore.getState().firstMainlineGuided
      ) {
        markFirstMainlineGuided();
      }
      setSummary({
        grade: summaryResult.grade,
        gems: summaryResult.gems,
        bonusGems: summaryResult.bonusGems,
        quality: summaryResult.quality,
        taskTitle: summaryResult.taskTitle,
        rankXpGain: summaryResult.rankXpGain,
        abilityGainTotal: summaryResult.abilityGainTotal,
        abilityHighlights: summaryResult.abilityHighlights,
        worldFeedbackAction: summaryResult.worldFeedbackAction,
      });
      if (summaryResult.firstAchievementId) {
        setUnlockModalId(summaryResult.firstAchievementId);
      } else {
        void playUiEvent('task_complete');
      }
    },
    [
      completeOnboardingIntro,
      db,
      onboardingAgeTier,
      recordStructuredTaskCompletion,
      recordTaskCompletion,
      recordStructuredCommissionCompletion,
      resolveAgeBand,
      role,
      router,
      setAbilityPlacement,
      setAgeBand,
      setOnboardingStep,
      syncStructuredTaskRail,
      task,
      markFirstMainlineGuided,
    ]

  );

  const goNext = useCallback(
    async (from: AttemptState, targetStepId?: string) => {
      const currentIndex = orderedSteps.findIndex((item) => item.step_index === from.currentStepIndex);
      const current = orderedSteps[currentIndex];
      let nextBase = { ...from };
      if (current?.phase === 'ethics') {
        nextBase = { ...nextBase, ethicsPhaseDone: true };
      }
      const explicitTarget = targetStepId ?? current?.next_step_id;
      if (explicitTarget) {
        const targetStep = stepById[explicitTarget];
        if (targetStep) {
          await persist({
            ...nextBase,
            currentStepIndex: targetStep.step_index,
            inputs:
              targetStep.step_type === 'ai_generate'
                ? stripAiInputs(nextBase.inputs)
                : nextBase.inputs,
          });
          return;
        }
      }
      const next = orderedSteps[currentIndex + 1];
      if (next) {
        await persist({
          ...nextBase,
          currentStepIndex: next.step_index,
          inputs: next.step_type === 'ai_generate' ? stripAiInputs(nextBase.inputs) : nextBase.inputs,
        });
      } else {
        await finishTaskAndShowResult(nextBase);
      }
    },
    [finishTaskAndShowResult, orderedSteps, persist, stepById]
  );

  const step = useMemo(() => getCurrentStep(task, attempt), [attempt, task]);
  const qualityCheck = useMemo(() => {
    if (!step || step.step_type !== 'quality_check') return null;
    const reworkStep = orderedSteps.find(
      (candidate) =>
        candidate.phase.startsWith('rework') &&
        candidate.step_id &&
        attempt.inputs[candidate.step_id]
    );
    const sourceStepIds =
      reworkStep?.step_id
        ? [reworkStep.step_id]
        : step.quality_source_step_ids ?? (step.quality_source_step_id ? [step.quality_source_step_id] : []);
    if (!sourceStepIds.length) return null;
    let errorCount = 0;
    let reworkHint: string | null = null;
    for (const sourceStepId of sourceStepIds) {
      const sourceStep = stepById[sourceStepId];
      if (!sourceStep?.options) continue;
      const selectedIds = resolveSelectedOptionIds(attempt.inputs[sourceStepId]);
      errorCount += countSelectionErrors(sourceStep.options, selectedIds);
      reworkHint ??= buildReworkHint(sourceStep.options, selectedIds);
    }
    const result = resolveQualityCheck(errorCount);
    return {
      ...result,
      reworkHint,
    };
  }, [attempt.inputs, orderedSteps, step, stepById]);
  const stepPosition = step
    ? orderedSteps.findIndex((item) => item.step_index === step.step_index) + 1
    : 0;
  const stepId = stepStorageKey(step);
  const currentChapter = useMemo(() => {
    if (!step) return null;
    const direct = taskChapters.find((chapter) => chapter.step_id === step.step_id || chapter.step_ids?.includes(step.step_id ?? ''));
    if (direct) return direct;
    return {
      chapter_id: `chapter_${String(stepPosition).padStart(2, '0')}`,
      chapter_index: stepPosition,
      step_id: step.step_id ?? `step_${step.step_index}`,
      chapter_label: { 'zh-Hans': `第 ${stepPosition} 章节`, en: `Chapter ${stepPosition}` },
      title: { 'zh-Hans': step.title, en: step.title },
      description: { 'zh-Hans': step.instruction, en: step.instruction },
      step_ids: [step.step_id ?? `step_${step.step_index}`],
    };
  }, [step, stepPosition, taskChapters]);
  const chapterPosition = currentChapter?.chapter_index ?? stepPosition;
  const chapterStorageKey = currentChapter?.chapter_id;
  const totalChapters = Math.max(taskChapters.length > 0 ? taskChapters.length : orderedSteps.length, 1);
  const showChapterIntro =
    !!chapterStorageKey && !!currentChapter && !dismissedChapterStepIds.includes(chapterStorageKey);
  const isPendingIncomingCall =
    step?.presentation?.shell === 'incoming_call' &&
    !!stepId &&
    !answeredCallStepIds.includes(stepId);
  const phaseLabel = useMemo(() => {
    const key = step?.phase ? (`taskResult.phase_${step.phase}` as const) : 'taskResult.phase_task';
    return t(key as never);
  }, [step?.phase, t]);
  const primaryCtaLabel = step?.presentation?.cta_label ?? t('taskResult.next');
  const npcDialogueScene = useMemo(() => {
    const lines = [
      ...(step?.npc_guidance ?? []),
      ...(step?.phase === 'rework_clean' && typeof attempt.inputs.reworkHint === 'string'
        ? [attempt.inputs.reworkHint]
        : []),
    ];
    return buildNpcDialogueScene({
      attemptId: attempt.attemptId,
      taskId: task.task_id,
      npcId: primaryNpcId,
      step,
      lines,
    });
  }, [attempt.attemptId, attempt.inputs.reworkHint, primaryNpcId, step, task.task_id]);
  const hasStepDialogue = (npcDialogueScene?.turns.length ?? 0) > 0;
  const isDialogueComplete = !!stepId && completedDialogueStepIds.includes(stepId);
  const showStepDialogue = !isPendingIncomingCall && hasStepDialogue && !isDialogueComplete;
  const showStepAction = isPendingIncomingCall || !hasStepDialogue || isDialogueComplete;
  const aiGeneratedResult = useMemo(() => {
    if (step?.step_type !== 'ai_generate') return null;
    const body = typeof attempt.inputs.ai === 'string' ? attempt.inputs.ai : null;
    if (!body) return null;
    return {
      body,
      quality: typeof attempt.inputs.aiQuality === 'number' ? attempt.inputs.aiQuality : null,
    };
  }, [attempt.inputs.ai, attempt.inputs.aiQuality, step?.step_type]);
  const aiSourceChips = useMemo(() => {
    if (step?.step_type !== 'ai_generate') return [];
    const sourceStepIds = step.ai_generate_presentation?.source_step_ids ?? [];
    return sourceStepIds.flatMap((sourceStepId) => {
      const sourceStep = stepById[sourceStepId];
      if (!sourceStep) return [];
      if (sourceStep.step_type === 'text_input') {
        const text = readStoredTextDraft(attempt.inputs, sourceStep).trim();
        return text ? [{ id: `${sourceStepId}:text`, label: text }] : [];
      }
      return readStoredOptionLabels(attempt.inputs, sourceStep).map((item) => ({
        id: `${sourceStepId}:${item.id}`,
        label: item.label,
      }));
    });
  }, [attempt.inputs, step, stepById]);

  useEffect(() => {
    if (!step?.interaction_payload) return;
    if (showChapterIntro) return;
    if (step.interaction_payload.mode === 'incoming_call') return;
    const stepKey = step.step_id ?? `step_${step.step_index}`;
    if (playedInteractionStepIdsRef.current.has(stepKey)) return;
    playedInteractionStepIdsRef.current.add(stepKey);
    void playUiEvent(eventFromInteractionMode(step.interaction_payload.mode));
  }, [showChapterIntro, step]);

  useEffect(() => {
    if (!step?.presentation?.sfx_cue) return;
    if (showChapterIntro) return;
    if (step.interaction_payload || step.step_type === 'ai_generate' || step.step_type === 'quality_check') return;
    const stepKey = step.step_id ?? `step_${step.step_index}`;
    if (playedPresentationStepIdsRef.current.has(stepKey)) return;
    playedPresentationStepIdsRef.current.add(stepKey);
    void playUiEvent(step.presentation.sfx_cue as UiAudioEvent);
  }, [showChapterIntro, step]);

  useEffect(() => {
    if (step?.step_type !== 'quality_check' || !qualityCheck) return;
    const stepKey = step.step_id ?? `step_${step.step_index}`;
    if (playedQualityStepIdsRef.current.has(stepKey)) return;
    playedQualityStepIdsRef.current.add(stepKey);
    void playUiEvent(qualityCheck.tier === 'excellent' ? 'quality_pass' : 'quality_retry');
  }, [qualityCheck, step]);

  useEffect(() => {
    setSelectedOptionIds(readStoredSelection(attempt.inputs, step));
    setTextDraft(readStoredTextDraft(attempt.inputs, step));
  }, [attempt.inputs, step]);

  useEffect(() => {
    if (!hydrated || !step) return;
    if (
      step.step_type !== 'text_input' &&
      step.step_type !== 'single_choice' &&
      step.step_type !== 'multi_choice'
    ) {
      return;
    }

    const nextInputs = buildDraftInputs(
      attempt.inputs,
      step,
      selectedOptionIds,
      textDraft
    );
    if (!nextInputs) return;

    const currentKey = stepStorageKey(step);
    const currentStepValue = currentKey ? attempt.inputs[currentKey] : undefined;
    const nextStepValue = currentKey ? nextInputs[currentKey] : undefined;
    const currentTextAnswer =
      typeof attempt.inputs.textAnswer === 'string' ? attempt.inputs.textAnswer : '';
    const nextTextAnswer =
      typeof nextInputs.textAnswer === 'string' ? nextInputs.textAnswer : '';

    if (
      JSON.stringify(currentStepValue) === JSON.stringify(nextStepValue) &&
      currentTextAnswer === nextTextAnswer
    ) {
      return;
    }

    const delayMs = step.step_type === 'text_input' ? 240 : 0;
    const timeout = setTimeout(() => {
      const draftAttempt = {
        ...attempt,
        inputs: nextInputs,
      };
      setAttempt(draftAttempt);
      const updatedAtIso = new Date().toISOString();
      void Promise.all([
        updateTaskAttemptProgress(db, draftAttempt),
        upsertTaskProgressSnapshot(
          db,
          draftAttempt,
          stepStorageKey(step),
          updatedAtIso
        ),
      ]).catch(() => {
        /* offline */
      });
    }, delayMs);

    return () => clearTimeout(timeout);
  }, [attempt, db, hydrated, selectedOptionIds, step, textDraft]);

  const canProceedForStep = useCallback(
    (currentStep: TaskStep | undefined) => {
      if (!currentStep) return false;
      if (currentStep.step_type === 'single_choice') return selectedOptionIds.length === 1;
      if (currentStep.step_type === 'multi_choice') {
        const min = currentStep.completion_rule?.min ?? 1;
        return selectedOptionIds.length >= min;
      }
      if (currentStep.step_type === 'text_input') return textDraft.trim().length > 0;
      return true;
    },
    [selectedOptionIds, textDraft]
  );

  const commitStepSelection = useCallback(async () => {
    if (!step) return;
    const payload =
      step.step_type === 'multi_choice'
        ? { choiceIds: selectedOptionIds }
        : { choiceId: selectedOptionIds[0] };
    await goNext({
      ...attempt,
      inputs: {
        ...attempt.inputs,
        [step.step_id ?? `step_${step.step_index}`]: payload,
      },
    }, step.next_step_id);
  }, [attempt, goNext, selectedOptionIds, step]);

  const commitSingleSelection = useCallback(
    async (id: string) => {
      if (!step) return;
      await goNext({
        ...attempt,
        inputs: {
          ...attempt.inputs,
          [step.step_id ?? `step_${step.step_index}`]: { choiceId: id },
        },
      }, step.next_step_id);
    },
    [attempt, goNext, step]
  );

  const toggleOption = useCallback(
    (id: string) => {
      if (!step) return;
      if (step.step_type === 'single_choice') {
        setSelectedOptionIds([id]);
        return;
      }
      setSelectedOptionIds((current) =>
        current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
      );
    },
    [step]
  );

  const continueWithOfflineAi = useCallback(async () => {
    setAiFailure(null);
    await persist({
      ...attempt,
      inputs: {
        ...attempt.inputs,
        aiFallback: true,
        quality: AI_FALLBACK_QUALITY,
        ai: t('taskWidgets.ai_offline_output'),
      },
    });
  }, [attempt, persist, t]);

  const continueAfterAi = useCallback(async () => {
    await goNext(attempt);
  }, [attempt, goNext]);

  const runAi = async () => {
    setAiPending(true);
    setAiFailure(null);
    try {
      const response = await evaluateStep({
        stepId: 'demo_generate',
        userInput: 'child friendly summary',
        language: i18n.resolvedLanguage?.startsWith('zh') ? 'zh-Hans' : 'en',
      });
      if (!response.ok) {
        setAiFailure({
          code: response.code,
          message: response.message,
        });
        return;
      }
      const nextInputs: Record<string, unknown> = {
        ...attempt.inputs,
        ai: response.body,
        aiQuality: typeof response.qualityHint === 'number' ? response.qualityHint : 1,
      };
      logEvent('ai_step_ok', { task_id: task.task_id });
      await persist({ ...attempt, inputs: nextInputs });
      void playUiEvent('news_reveal');
    } finally {
      setAiPending(false);
    }
  };

  const runQualityGate = useCallback(async () => {
    if (!step || step.step_type !== 'quality_check' || !qualityCheck) return;
    await goNext(
      {
        ...attempt,
        inputs: {
          ...attempt.inputs,
          quality: qualityCheck.qualityWeight,
          qualityCheck: {
            tier: qualityCheck.tier,
            label: qualityCheck.label,
            errorCount: qualityCheck.errorCount,
            sourceStepId: step.quality_source_step_id ?? step.quality_source_step_ids?.join(',') ?? '',
          },
          reworkHint: qualityCheck.reworkHint,
        },
      },
      qualityCheck.tier === 'excellent' ? step.on_pass_step_id : step.on_fail_step_id
    );
  }, [attempt, goNext, qualityCheck, step]);

  const onIterationChoice = async (optId: string) => {
    if (optId === 'finish') {
      await finishTaskAndShowResult(attempt);
      return;
    }
    if (optId === 'again') {
      if (attempt.iterationCount >= MAX_AI_ROUNDS - 1) {
        Alert.alert(t('taskResult.iter_cap_title'), t('taskResult.iter_cap_body'));
        return;
      }
      const bumped = bumpIteration(attempt);
      await persist({
        ...bumped,
        currentStepIndex: aiStepIndex,
        inputs: stripAiInputs(bumped.inputs),
      });
    }
  };

  const collectAndLeave = useCallback(() => {
    const state = useUserStore.getState();
    const completedFixedDailies =
      state.completedStructuredTaskIds.includes('task_daily_farm_leaf_signal_sort') &&
      state.completedStructuredTaskIds.includes('task_daily_forest_water_source_check');
    if (
      task.task_variant_type === 'mainline' &&
      state.firstMainlineGuided &&
      !state.firstGrowthGuided
    ) {
      router.replace('/(db)/(tabs)/growth');
      return;
    }
    if (
      task.task_variant_type === 'daily' &&
      completedFixedDailies &&
      !state.dailyGuidedCompleted
    ) {
      router.replace('/(db)/(tabs)/growth');
      return;
    }
    router.replace('/(db)/(tabs)');
  }, [router, task.task_variant_type]);

  if (!hydrated) {
    return (
      <>
        <Stack.Screen options={{ title: taskDisplayTitle }} />
        <ScreenScaffold scroll={false}>
          <View style={styles.loadingWrap}>
            <ActivityIndicator />
          </View>
        </ScreenScaffold>
      </>
    );
  }

  return (
    <>
      <Stack.Screen options={{ title: summary ? t('taskResult.title') : taskDisplayTitle }} />
      <ScreenScaffold scroll={!!summary}>
        {summary ? (
          <>
            <TaskCompletionPager
              taskId={task.task_id}
              summary={{
                title: summary.taskTitle,
                grade: summary.grade,
                quality: summary.quality,
                gems: summary.gems,
                bonusGems: summary.bonusGems,
                rankXpGain: summary.rankXpGain,
                abilityGainTotal: summary.abilityGainTotal,
                abilityHighlights: summary.abilityHighlights,
              }}
              onFinish={collectAndLeave}
            />
          </>
        ) : step ? (
          <ImmersiveTaskStage
            taskId={task.task_id}
            taskTitle={taskDisplayTitle}
            taskTypeLabel={taskDisplayTypeLabel}
            step={step}
            primaryNpcId={primaryNpcId}
            currentStep={chapterPosition}
            totalSteps={totalChapters}
            userNickname={userNickname}
            progressText={step?.step_id === 'B01' ? '接受委托任务' : step?.title ?? t('taskResult.step_progress', { current: stepPosition, total: orderedSteps.length })}
            progressFraction={chapterPosition / Math.max(1, totalChapters)}
            phaseText={phaseLabel}
            chapterIntro={
              showChapterIntro && currentChapter
                ? {
                    chapterLabel:
                      localizedText(currentChapter.chapter_label, locale, taskInfoSheet?.default_locale) ||
                      `第 ${chapterPosition} 章节`,
                    title: localizedText(currentChapter.title, locale, taskInfoSheet?.default_locale) || step.title,
                    description:
                      localizedText(currentChapter.description, locale, taskInfoSheet?.default_locale) ||
                      step.instruction,
                    onContinue: () => {
                      if (!chapterStorageKey) return;
                      setDismissedChapterStepIds((current) =>
                        current.includes(chapterStorageKey) ? current : [...current, chapterStorageKey]
                      );
                    },
                  }
                : null
            }
            dialogueScene={npcDialogueScene}
            onDialogueComplete={() => {
              const currentStepId = stepStorageKey(step);
              if (!currentStepId) return;
              setCompletedDialogueStepIds((current) =>
                current.includes(currentStepId) ? current : [...current, currentStepId]
              );
              if (step.presentation?.shell === 'incoming_call') {
                void goNext(attempt);
              }
            }}
            showAction={showStepAction}
            showDialogue={showStepDialogue}
            onExit={() => {
              setTaskTransitionCoverActive(true);
              setExitToHome(true);
            }}
            devBanner={
              showAiDevMode ? (
                <View style={styles.devBanner}>
                  <Ionicons name="cloud-offline-outline" size={16} color={OckiTheme.color.outlineStrong} />
                  <Text style={styles.devBannerText}>{t('taskResult.ai_dev_banner')}</Text>
                </View>
              ) : null
            }>
                  {(step.step_type === 'narrative' || step.step_type === 'review') && isPendingIncomingCall ? (
                    <TaskStoryIntro
                      step={step}
                      dialogueScene={npcDialogueScene}
                      onAcceptCall={() => {
                        const currentStepId = stepStorageKey(step);
                        if (!currentStepId) return;
                        setAnsweredCallStepIds((current) =>
                          current.includes(currentStepId) ? current : [...current, currentStepId]
                        );
                      }}
                      triggerKey={stepPosition}
                    />
                  ) : null}

                  {(step.step_type === 'narrative' || step.step_type === 'review') &&
                  !isPendingIncomingCall &&
                  step.presentation?.shell !== 'incoming_call' ? (
                    <PrimaryButton
                      title={primaryCtaLabel}
                      onPress={() => void goNext(attempt)}
                    />
                  ) : null}

                  {step.step_type === 'text_input' ? (
                    <>
                      <TextInput
                        style={styles.input}
                        value={textDraft}
                        onChangeText={setTextDraft}
                        placeholder={t('taskResult.text_placeholder')}
                        placeholderTextColor={OckiTheme.color.textSecondary}
                        multiline
                      />
                      <PrimaryButton
                        title={primaryCtaLabel}
                        onPress={() =>
                          void goNext(
                            {
                              ...attempt,
                              inputs: {
                                ...attempt.inputs,
                                [stepStorageKey(step) ?? 'text_input']: { text: textDraft.trim() },
                                textAnswer: textDraft.trim(),
                              },
                            },
                            step.next_step_id
                          )
                        }
                        disabled={!canProceedForStep(step)}
                      />
                    </>
                  ) : null}

                  {step.step_type === 'iteration_choice' && step.options ? (
                    <View style={styles.optionList}>
                      {step.options.map((opt) => {
                        const disabled = opt.id === 'again' && attempt.iterationCount >= MAX_AI_ROUNDS - 1;
                        return (
                          <PrimaryButton
                            key={opt.id}
                            title={opt.label}
                            tone={opt.id === 'again' ? 'outline' : 'primary'}
                            onPress={() => void onIterationChoice(opt.id)}
                            disabled={disabled}
                          />
                        );
                      })}
                    </View>
                  ) : null}

                  {(step.step_type === 'single_choice' || step.step_type === 'multi_choice') && step.options ? (
                    <>
                      {step.step_type === 'multi_choice' && step.interaction_payload?.mode === 'hotspot_scene' ? (
                        <TaskHotspotCollection
                          items={step.interaction_payload.items}
                          minCount={step.completion_rule?.min ?? 1}
                          options={step.options}
                          selectedIds={selectedOptionIds}
                          onCollect={toggleOption}
                          onContinue={() => void commitStepSelection()}
                        />
                      ) : null}
                      {step.step_type === 'single_choice' && step.phase === 'validate' ? (
                        <ValidationBench options={step.options} onSelect={(id) => void commitSingleSelection(id)} />
                      ) : null}
                      {step.step_type === 'single_choice' &&
                      step.phase !== 'validate' &&
                      (step.phase === 'strategy' ||
                        step.phase === 'trust' ||
                        step.phase === 'decide' ||
                        step.phase === 'iterate') ? (
                        <StrategyChoiceCards options={step.options} onSelect={(id) => void commitSingleSelection(id)} />
                      ) : null}
                      {step.step_type === 'multi_choice' &&
                      step.interaction_payload?.mode !== 'hotspot_scene' &&
                      (step.phase === 'clean' || step.phase === 'label' || step.phase === 'rework_clean') ? (
                        <TagDropBoard
                          options={step.options}
                          selectedIds={selectedOptionIds}
                          onToggle={toggleOption}
                          selectedTitle={
                            step.phase === 'label'
                              ? t('taskWidgets.tag_selected_labeled')
                              : step.phase === 'rework_clean'
                                ? t('taskWidgets.tag_selected_rework')
                                : t('taskWidgets.tag_selected_abnormal')
                          }
                          idleTitle={
                            step.phase === 'label'
                              ? t('taskWidgets.tag_idle_samples')
                              : t('taskWidgets.tag_idle_review')
                          }
                        />
                      ) : null}
                      {(step.step_type === 'multi_choice'
                        ? !(
                            step.interaction_payload?.mode === 'hotspot_scene' ||
                            step.phase === 'clean' ||
                            step.phase === 'label' ||
                            step.phase === 'rework_clean'
                          )
                        : !(
                            step.step_type === 'single_choice' &&
                            (step.phase === 'strategy' ||
                              step.phase === 'trust' ||
                              step.phase === 'decide' ||
                              step.phase === 'iterate' ||
                              step.phase === 'validate')
                          )) ? (
                        <SampleCardGrid
                          options={step.options}
                          selectedIds={selectedOptionIds}
                          onToggle={toggleOption}
                          multi={step.step_type === 'multi_choice'}
                        />
                      ) : null}
                      {step.interaction_payload?.mode !== 'hotspot_scene' &&
                      !(step.step_type === 'single_choice' &&
                        (step.phase === 'strategy' ||
                          step.phase === 'trust' ||
                          step.phase === 'decide' ||
                          step.phase === 'iterate' ||
                          step.phase === 'validate')) ? (
                        <PrimaryButton
                          title={
                            step.step_type === 'multi_choice'
                              ? (step.presentation?.cta_label ?? t('taskWidgets.confirm_clues'))
                              : primaryCtaLabel
                          }
                          onPress={() => void commitStepSelection()}
                          disabled={!canProceedForStep(step)}
                        />
                      ) : null}
                    </>
                  ) : null}

                  {step.step_type === 'ai_generate' ? (
                    <>
                      <AiGenerateStage
                        presentation={step.ai_generate_presentation}
                        sourceChips={aiSourceChips}
                        pending={aiPending}
                        resultBody={aiGeneratedResult?.body}
                        triggerKey={stepPosition}
                        onGenerate={() => void runAi()}
                        onContinue={() => void continueAfterAi()}
                      />
                      {aiFailure ? (
                        <View style={styles.aiIssueCard}>
                          <View style={styles.aiIssueHeader}>
                            <Ionicons
                              name={aiFailure.code === 'network' ? 'cloud-offline-outline' : 'alert-circle-outline'}
                              size={18}
                              color={OckiTheme.color.outlineStrong}
                            />
                            <Text style={styles.aiIssueTitle}>
                              {aiFailure.code === 'network'
                                ? t('taskResult.ai_issue_network_title')
                                : aiFailure.code === 'timeout'
                                  ? t('taskResult.ai_issue_timeout_title')
                                  : t('taskResult.ai_issue_http_title')}
                            </Text>
                          </View>
                          <Text style={styles.aiIssueBody}>
                            {aiFailure.code === 'network'
                              ? t('taskResult.ai_issue_network_body')
                              : aiFailure.code === 'timeout'
                                ? t('taskResult.ai_issue_timeout_body')
                                : t('taskResult.ai_issue_http_body')}
                          </Text>
                          <Text style={styles.aiIssueHint}>{t('taskResult.ai_issue_hint')}</Text>
                          <View style={styles.aiIssueActions}>
                            <PrimaryButton
                              title={t('taskResult.ai_retry')}
                              tone="outline"
                              onPress={() => void runAi()}
                            />
                            <PrimaryButton
                              title={t('taskResult.ai_offline_continue')}
                              onPress={() => void continueWithOfflineAi()}
                            />
                          </View>
                        </View>
                      ) : null}
                    </>
                  ) : null}

                  {step.step_type === 'quality_check' && qualityCheck ? (
                    <View style={styles.qualityWrap}>
                      <AiQualityProgressBar
                        tier={qualityCheck.tier}
                        errorCount={qualityCheck.errorCount}
                      />
                      <Text style={styles.qualityBody}>
                        {qualityCheck.tier === 'excellent'
                          ? t('taskWidgets.quality_pass_body')
                          : t('taskWidgets.quality_fail_body')}
                      </Text>
                      <PrimaryButton
                        title={
                          qualityCheck.tier === 'excellent'
                            ? t('taskWidgets.quality_pass_cta')
                            : t('taskWidgets.quality_fail_cta')
                        }
                        onPress={() => void runQualityGate()}
                      />
                    </View>
                  ) : null}
          </ImmersiveTaskStage>
        ) : (
          <OckiCard tone="white" style={styles.interactionCard}>
            <Text style={styles.sectionBody}>{t('taskResult.empty')}</Text>
          </OckiCard>
        )}
      </ScreenScaffold>
      <TaskRouteFadeIn active={launch === '1'} />
      <TaskLaunchTransition
        active={exitToHome}
        onCovered={() => {
          prepareMainReturnAnimation();
          router.replace({
            pathname: '/(db)/(tabs)',
            params: { taskReturn: '1' },
          } as never);
        }}
      />
      <AchievementUnlockModal visible={!!unlockModalId} achievementId={unlockModalId} onClose={() => setUnlockModalId(null)} />
    </>
  );
}

const styles = StyleSheet.create({
  loadingWrap: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroCard: {
    marginBottom: 16,
    gap: 14,
  },
  heroContent: {
    gap: 8,
  },
  heroTextWrap: {
    gap: 2,
  },
  taskTitle: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  taskInstruction: {
    marginTop: 8,
    fontSize: 15,
    lineHeight: 23,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
  },
  devBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: OckiTheme.color.surfaceCard,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  devBannerText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
  },
  interactionCard: {
    gap: 12,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  sectionBody: {
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
  },
  input: {
    minHeight: 120,
    borderRadius: 22,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: OckiTheme.color.surfaceCard,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 15,
    lineHeight: 22,
    color: OckiTheme.color.outlineStrong,
    textAlignVertical: 'top',
  },
  optionList: {
    gap: 10,
  },
  qualityWrap: {
    gap: 10,
  },
  qualityBody: {
    fontSize: 13,
    lineHeight: 20,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
  },
  aiButton: {
    minHeight: OckiTheme.touchTarget.minHeight,
    borderRadius: OckiTheme.radius.button,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: OckiTheme.color.brandPrimary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  aiButtonDisabled: {
    opacity: 0.55,
  },
  aiButtonText: {
    fontSize: 18,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  aiIssueCard: {
    gap: 10,
    borderRadius: 22,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFF8EE',
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  aiIssueHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  aiIssueTitle: {
    flex: 1,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  aiIssueBody: {
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
  },
  aiIssueHint: {
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
  },
  aiIssueActions: {
    gap: 10,
  },
});
