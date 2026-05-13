import Ionicons from '@expo/vector-icons/Ionicons';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import {
  DialoguePortraitEntrance,
  ScenePanelEntrance,
} from '@/components/tasks/TaskSceneMotion';
import { TaskChapterIntro } from '@/components/tasks/TaskChapterIntro';
import { TaskDialogueStage } from '@/components/tasks/TaskDialogueStage';
import { TaskStepSceneArt } from '@/components/tasks/TaskStepSceneArt';
import { TaskTopBar } from '@/components/tasks/TaskTopBar';
import { OckiTheme, sketchCardShadow } from '@/constants/OckiTheme';
import type { TaskStep } from '@/lib/course/types';
import type { NpcDialogueScene } from '@/lib/npc/dialogueScene';

type Props = {
  chapterIntro?: {
    chapterLabel: string;
    description: string;
    onContinue: () => void;
    title: string;
  } | null;
  children: ReactNode;
  currentStep: number;
  devBanner?: ReactNode;
  dialogueScene: NpcDialogueScene | null;
  onDialogueComplete?: () => void;
  onExit?: () => void;
  primaryNpcId: string;
  progressText?: string;
  progressFraction: number;
  phaseText?: string;
  showAction?: boolean;
  showDialogue?: boolean;
  step: TaskStep;
  taskId: string;
  taskTitle: string;
  taskTypeLabel: string;
  totalSteps: number;
  userNickname: string;
};

const HOME_STAGE_BACKGROUND = require('../../assets/images/home/home-background.png');
const TOP_BAR_HIDDEN_OFFSET = -116;
const TOP_BAR_ENTER_MS = 300;
const TOP_BAR_EXIT_MS = 240;
const CHAPTER_BLACK_IN_MS = 260;
const CHAPTER_BLACK_OUT_MS = 360;

const NPC_STAGE_ART: Record<string, number> = {
  npc_yaya: require('../../assets/images/generated/common/npcs/npc_yaya.png'),
  npc_ahe: require('../../assets/images/generated/common/npcs/npc_ahe.png'),
  npc_guoguo: require('../../assets/images/generated/common/npcs/npc_guoguo.png'),
  npc_milo: require('../../assets/images/generated/common/npcs/npc_milo.png'),
  npc_maimai: require('../../assets/images/generated/common/npcs/npc_maimai.png'),
  npc_ocki: require('../../assets/images/generated/common/npcs/npc_ocki.png'),
};

function getFocusNpc(step: TaskStep, scene: NpcDialogueScene | null, fallbackNpcId: string) {
  const explicit = step.presentation?.focus_npc_id;
  if (explicit) return explicit;
  return scene?.turns.find((turn) => turn.speaker === 'npc' && turn.npcId)?.npcId ?? fallbackNpcId;
}

export function ImmersiveTaskStage({
  chapterIntro,
  children,
  currentStep,
  devBanner,
  dialogueScene,
  onDialogueComplete,
  onExit,
  primaryNpcId,
  progressFraction,
  showAction = true,
  showDialogue = true,
  step,
  taskId,
  taskTitle,
  taskTypeLabel,
  totalSteps,
  userNickname,
}: Props) {
  const { height, width } = useWindowDimensions();
  const hasChapterIntro = !!chapterIntro;
  const topBarTranslateY = useRef(new Animated.Value(hasChapterIntro ? TOP_BAR_HIDDEN_OFFSET : 0)).current;
  const chapterBlackOpacity = useRef(new Animated.Value(0)).current;
  const topBarExitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const chapterTransitionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [renderChapterIntro, setRenderChapterIntro] = useState(false);
  const [renderChapterBlack, setRenderChapterBlack] = useState(false);
  const previousHasChapterIntroRef = useRef(hasChapterIntro);
  const previousChapterKeyRef = useRef<string | null>(null);
  const focusNpcId = getFocusNpc(step, dialogueScene, primaryNpcId);
  const stageNpcSource = NPC_STAGE_ART[focusNpcId] ?? NPC_STAGE_ART.npc_yaya;
  const compact = height < 720;
  const incomingCallStep = step.presentation?.shell === 'incoming_call';
  const hotspotStep = step.presentation?.shell === 'hotspot_scene' || step.interaction_payload?.mode === 'hotspot_scene';
  const callOnlyMode = incomingCallStep && !showDialogue;
  const chapterIntroKey = chapterIntro ? `${currentStep}:${chapterIntro.chapterLabel}:${chapterIntro.title}` : null;
  const npcSize = hotspotStep
    ? Math.min(width * 0.4, compact ? 142 : 166)
    : Math.min(width * 0.62, compact ? 220 : 270);
  const actionBottom = hotspotStep ? 20 : compact ? 122 : 144;
  const actionMaxHeight = callOnlyMode
    ? undefined
    : hotspotStep
      ? undefined
    : Math.min(compact ? 270 : 330, Math.max(220, height * 0.42));
  const objectiveText = step.presentation?.single_screen_hint ?? step.instruction ?? step.title;

  useEffect(() => {
    if (topBarExitTimerRef.current) {
      clearTimeout(topBarExitTimerRef.current);
      topBarExitTimerRef.current = null;
    }
    if (chapterTransitionTimerRef.current) {
      clearTimeout(chapterTransitionTimerRef.current);
      chapterTransitionTimerRef.current = null;
    }

    const previousHasChapterIntro = previousHasChapterIntroRef.current;
    const previousChapterKey = previousChapterKeyRef.current;
    previousHasChapterIntroRef.current = hasChapterIntro;
    previousChapterKeyRef.current = chapterIntroKey;

    if (hasChapterIntro) {
      const shouldPlayChapterTransition =
        !previousHasChapterIntro || previousChapterKey !== chapterIntroKey;

      if (shouldPlayChapterTransition) {
        let didStartChapterIntro = false;
        const startChapterIntroAfterBlack = () => {
          if (didStartChapterIntro) return;
          didStartChapterIntro = true;
          setRenderChapterIntro(true);
          Animated.timing(chapterBlackOpacity, {
            duration: CHAPTER_BLACK_OUT_MS,
            easing: Easing.out(Easing.cubic),
            toValue: 0,
            useNativeDriver: true,
          }).start(({ finished }) => {
            if (finished) {
              setRenderChapterBlack(false);
            }
          });
        };

        setRenderChapterIntro(false);
        setRenderChapterBlack(true);
        chapterBlackOpacity.setValue(0);
        Animated.timing(chapterBlackOpacity, {
          duration: CHAPTER_BLACK_IN_MS,
          easing: Easing.in(Easing.cubic),
          toValue: 1,
          useNativeDriver: true,
        }).start(({ finished }) => {
          if (finished) {
            startChapterIntroAfterBlack();
          }
        });
        chapterTransitionTimerRef.current = setTimeout(startChapterIntroAfterBlack, CHAPTER_BLACK_IN_MS + 140);

        Animated.timing(topBarTranslateY, {
          duration: TOP_BAR_EXIT_MS,
          easing: Easing.in(Easing.quad),
          toValue: TOP_BAR_HIDDEN_OFFSET,
          useNativeDriver: true,
        }).start();
      } else {
        setRenderChapterIntro(true);
        setRenderChapterBlack(false);
        chapterBlackOpacity.setValue(0);
        topBarTranslateY.setValue(TOP_BAR_HIDDEN_OFFSET);
      }
      return;
    }

    setRenderChapterIntro(false);
    setRenderChapterBlack(false);
    chapterBlackOpacity.setValue(0);
    topBarTranslateY.setValue(TOP_BAR_HIDDEN_OFFSET);
    Animated.timing(topBarTranslateY, {
      duration: TOP_BAR_ENTER_MS,
      easing: Easing.out(Easing.quad),
      toValue: 0,
      useNativeDriver: true,
    }).start();

    return () => {
      if (topBarExitTimerRef.current) {
        clearTimeout(topBarExitTimerRef.current);
        topBarExitTimerRef.current = null;
      }
      if (chapterTransitionTimerRef.current) {
        clearTimeout(chapterTransitionTimerRef.current);
        chapterTransitionTimerRef.current = null;
      }
    };
  }, [chapterBlackOpacity, chapterIntroKey, hasChapterIntro, topBarTranslateY]);

  return (
    <View style={styles.root}>
      <Image source={HOME_STAGE_BACKGROUND} style={styles.bgImage} resizeMode="stretch" blurRadius={1} />
      <View style={styles.bgWash} />
      <View style={styles.sceneShade} />

      {!renderChapterIntro ? (
        <Animated.View style={[styles.topBar, { transform: [{ translateY: topBarTranslateY }] }]}>
          <TaskTopBar
            currentStep={currentStep}
            onExit={onExit}
            progressFraction={progressFraction}
            taskTitle={taskTitle}
            taskTypeLabel={taskTypeLabel}
            totalSteps={totalSteps}
          />
        </Animated.View>
      ) : null}

      {chapterIntro && renderChapterIntro ? (
        <TaskChapterIntro
          chapterLabel={chapterIntro.chapterLabel}
          description={chapterIntro.description}
          enterDelayMs={renderChapterBlack ? CHAPTER_BLACK_OUT_MS : 0}
          onContinue={chapterIntro.onContinue}
          title={chapterIntro.title}
        />
      ) : null}

      {renderChapterBlack ? (
        <Animated.View pointerEvents="auto" style={[styles.chapterBlackOverlay, { opacity: chapterBlackOpacity }]} />
      ) : null}

      {!chapterIntro && !showDialogue ? (
        <TaskStepSceneArt motionCue={step.presentation?.motion_cue} taskId={taskId} stepId={step.step_id} />
      ) : null}

      {!chapterIntro && !incomingCallStep && !showDialogue ? (
        <DialoguePortraitEntrance
          triggerKey={step.step_index}
          style={[styles.portraitLayer, hotspotStep ? styles.portraitLayerHotspot : null]}>
          <View pointerEvents="none" style={styles.portraitWrap}>
            <Image
              source={stageNpcSource}
              style={[styles.npcStageImage, { width: npcSize, height: npcSize }]}
              resizeMode="contain"
            />
          </View>
        </DialoguePortraitEntrance>
      ) : null}

      {!chapterIntro && showAction ? (
        <ScenePanelEntrance
          motionCue={step.presentation?.motion_cue}
          triggerKey={step.step_index}
          style={[
            styles.actionLayer,
            callOnlyMode ? styles.actionLayerCallOnly : null,
            {
              bottom: callOnlyMode ? 0 : actionBottom,
              top: callOnlyMode ? 0 : hotspotStep ? 112 : undefined,
              maxHeight: actionMaxHeight,
            },
            hotspotStep ? styles.actionLayerHotspot : null,
          ]}>
          {!callOnlyMode && !hotspotStep ? (
            <View style={styles.objectiveStrip}>
              <Ionicons name="flag-outline" size={16} color={OckiTheme.color.outlineStrong} />
              <Text style={styles.objectiveText} numberOfLines={2}>
                {objectiveText}
              </Text>
            </View>
          ) : null}
          {devBanner}
          <View style={[styles.actionBody, callOnlyMode ? styles.actionBodyCallOnly : null]}>{children}</View>
        </ScenePanelEntrance>
      ) : null}

      {!chapterIntro && showDialogue ? (
        <TaskDialogueStage
          onComplete={onDialogueComplete}
          scene={dialogueScene}
          userNickname={userNickname}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  actionBody: {
    gap: 8,
    overflow: 'hidden',
  },
  actionBodyCallOnly: {
    overflow: 'visible',
  },
  chapterBlackOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#050505',
    zIndex: 30,
  },
  actionLayer: {
    position: 'absolute',
    left: 16,
    right: 16,
    zIndex: 12,
    gap: 8,
    borderRadius: 24,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: 'rgba(255,248,230,0.96)',
    paddingHorizontal: 12,
    paddingVertical: 10,
    overflow: 'hidden',
    ...sketchCardShadow,
  },
  actionLayerCallOnly: {
    left: 0,
    right: 0,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 0,
    borderRadius: 0,
    backgroundColor: 'transparent',
    paddingHorizontal: 0,
    paddingVertical: 0,
    shadowOpacity: 0,
    overflow: 'visible',
  },
  actionLayerHotspot: {
    justifyContent: 'flex-end',
    borderWidth: 0,
    borderRadius: 0,
    backgroundColor: 'transparent',
    paddingHorizontal: 8,
    paddingVertical: 0,
    shadowOpacity: 0,
    overflow: 'visible',
  },
  bgImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  bgWash: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  npcStageImage: {
    shadowColor: '#18223A',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.13,
    shadowRadius: 0,
  },
  objectiveStrip: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 7,
    borderRadius: 16,
    backgroundColor: '#FFF1A7',
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  objectiveText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 17,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  portraitLayer: {
    position: 'absolute',
    right: -18,
    top: 104,
    zIndex: 4,
  },
  portraitLayerHotspot: {
    right: 20,
    top: 126,
  },
  portraitWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  root: {
    flex: 1,
    marginHorizontal: -OckiTheme.spacing.screenHorizontal,
    overflow: 'hidden',
    backgroundColor: '#BFEAFF',
  },
  sceneShade: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(215,247,255,0.10)',
  },
  topBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 48,
    zIndex: 20,
    alignItems: 'center',
  },
});
