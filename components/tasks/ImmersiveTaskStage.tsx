import Ionicons from '@expo/vector-icons/Ionicons';
import type { ReactNode } from 'react';
import { Image, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import {
  DialogueBubbleEntrance,
  DialoguePortraitEntrance,
  ScenePanelEntrance,
} from '@/components/tasks/TaskSceneMotion';
import { OckiTheme, sketchCardShadow } from '@/constants/OckiTheme';
import type { TaskStep } from '@/lib/course/types';
import type { NpcDialogueScene } from '@/lib/npc/dialogueScene';

type Props = {
  taskId: string;
  taskTitle: string;
  regionId: string;
  step: TaskStep;
  primaryNpcId: string;
  progressText: string;
  progressFraction: number;
  phaseText: string;
  dialogueScene: NpcDialogueScene | null;
  devBanner?: ReactNode;
  children: ReactNode;
  onExit?: () => void;
};

const TOWN_COVER = require('../../assets/images/generated/task-exclusive/task_main_lost_pet_basic/task-cover.webp');
const NPC_STAGE_ART: Record<string, number> = {
  npc_yaya: require('../../assets/images/generated/common/npcs/npc_yaya.png'),
  npc_ahe: require('../../assets/images/generated/common/npcs/npc_ahe.png'),
  npc_guoguo: require('../../assets/images/generated/common/npcs/npc_guoguo.png'),
  npc_milo: require('../../assets/images/generated/common/npcs/npc_milo.png'),
  npc_maimai: require('../../assets/images/generated/common/npcs/npc_maimai.png'),
  npc_ocki: require('../../assets/images/generated/common/npcs/npc_ocki.png'),
};

const SCENE_TONE: Record<string, { accent: string; label: string }> = {
  town_notice_board: { accent: '#F07C3B', label: '奥奇城镇公告栏' },
  town_fountain: { accent: '#35A8E0', label: '中央喷泉' },
  town_bakery_boxes: { accent: '#B77A48', label: '面包店木箱区' },
  ai_lab_pet: { accent: '#7B72E6', label: 'AI 训练舱' },
  result_poster: { accent: '#46C86A', label: '成果发布台' },
};

function getSceneTone(step: TaskStep) {
  return SCENE_TONE[step.presentation?.scene_key ?? ''] ?? SCENE_TONE.town_notice_board;
}

function getFocusNpc(step: TaskStep, scene: NpcDialogueScene | null, fallbackNpcId: string) {
  const explicit = step.presentation?.focus_npc_id;
  if (explicit) return explicit;
  return scene?.turns.find((turn) => turn.speaker === 'npc' && turn.npcId)?.npcId ?? fallbackNpcId;
}

function getLatestTurn(scene: NpcDialogueScene | null) {
  if (!scene?.turns.length) return null;
  return scene.turns[scene.turns.length - 1] ?? null;
}

function RpgDialogueBox({ scene }: { scene: NpcDialogueScene | null }) {
  const turn = getLatestTurn(scene);
  if (!turn) return null;
  const speakerName = turn.speaker === 'player' ? '你' : turn.displayName ?? '奥奇伙伴';

  return (
    <DialogueBubbleEntrance triggerKey={scene?.sceneId.length ?? 0}>
      <View style={styles.dialogueBox}>
        <View style={[styles.dialogueNamePlate, turn.speaker === 'player' && styles.dialogueNamePlatePlayer]}>
          <Text style={styles.dialogueName}>{speakerName}</Text>
        </View>
        <Text style={styles.dialogueText} numberOfLines={2}>
          {turn.text}
        </Text>
        <View style={styles.dialogueChevron}>
          <Ionicons name="chevron-down" size={18} color={OckiTheme.color.outlineStrong} />
        </View>
      </View>
    </DialogueBubbleEntrance>
  );
}

export function ImmersiveTaskStage({
  taskTitle,
  step,
  primaryNpcId,
  progressText,
  progressFraction,
  phaseText,
  dialogueScene,
  devBanner,
  children,
  onExit,
}: Props) {
  const { height, width } = useWindowDimensions();
  const sceneTone = getSceneTone(step);
  const focusNpcId = getFocusNpc(step, dialogueScene, primaryNpcId);
  const stageNpcSource = NPC_STAGE_ART[focusNpcId] ?? NPC_STAGE_ART.npc_yaya;
  const compact = height < 720;
  const npcSize = Math.min(width * 0.62, compact ? 220 : 270);
  const dialogueDockHeight = compact ? 116 : 132;
  const actionBottom = compact ? 122 : 144;
  const actionMaxHeight = Math.min(compact ? 270 : 330, Math.max(220, height * 0.42));
  const objectiveText = step.presentation?.single_screen_hint ?? step.instruction ?? step.title;

  return (
    <View style={styles.root}>
      <Image source={TOWN_COVER} style={styles.bgImage} resizeMode="cover" blurRadius={7} />
      <View style={styles.bgWash} />
      <View style={styles.sceneShade} />

      <View style={styles.topBar}>
        <View style={styles.progressWrap}>
          <Text style={styles.progressText}>{progressText}</Text>
          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                { width: `${Math.max(0, Math.min(1, progressFraction)) * 100}%` },
              ]}
            />
          </View>
        </View>
        <View style={styles.phasePill}>
          <Text style={styles.phaseText}>{phaseText}</Text>
        </View>
        {onExit ? (
          <Pressable style={styles.exitButton} onPress={onExit}>
            <Ionicons name="close" size={18} color={OckiTheme.color.outlineStrong} />
          </Pressable>
        ) : null}
      </View>

      <View style={styles.sceneBadge}>
        <View style={[styles.sceneAccentDot, { backgroundColor: sceneTone.accent }]} />
        <View style={styles.sceneBadgeTextWrap}>
          <Text style={styles.sceneLabel}>{sceneTone.label}</Text>
          <Text style={styles.sceneTitle} numberOfLines={1}>
            {taskTitle}
          </Text>
        </View>
      </View>

      <DialoguePortraitEntrance triggerKey={step.step_index} style={styles.portraitLayer}>
        <View pointerEvents="none" style={styles.portraitWrap}>
          <Image
            source={stageNpcSource}
            style={[styles.npcStageImage, { width: npcSize, height: npcSize }]}
            resizeMode="contain"
          />
        </View>
      </DialoguePortraitEntrance>

      <ScenePanelEntrance
        triggerKey={step.step_index}
        style={[
          styles.actionLayer,
          {
            bottom: actionBottom,
            maxHeight: actionMaxHeight,
          },
        ]}>
        <View style={styles.objectiveStrip}>
          <Ionicons name="flag-outline" size={16} color={OckiTheme.color.outlineStrong} />
          <Text style={styles.objectiveText} numberOfLines={2}>
            {objectiveText}
          </Text>
        </View>
        {devBanner}
        <View style={styles.actionBody}>{children}</View>
      </ScenePanelEntrance>

      <View style={[styles.dialogueDock, { minHeight: dialogueDockHeight }]}>
        <RpgDialogueBox scene={dialogueScene} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    marginHorizontal: -OckiTheme.spacing.screenHorizontal,
    overflow: 'hidden',
    backgroundColor: '#8ED1F2',
  },
  bgImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  bgWash: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.16)',
  },
  sceneShade: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(20,28,46,0.18)',
  },
  topBar: {
    position: 'absolute',
    left: 12,
    right: 12,
    top: 8,
    minHeight: 42,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    zIndex: 20,
  },
  progressWrap: {
    flex: 1,
    gap: 5,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: 'rgba(255,251,238,0.94)',
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  progressText: {
    fontSize: 12,
    lineHeight: 14,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  progressTrack: {
    height: 8,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#FFC222',
  },
  phasePill: {
    minHeight: 40,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: 'rgba(255,251,238,0.94)',
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  phaseText: {
    fontSize: 12,
    fontWeight: '900',
    color: '#E8662A',
  },
  exitButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: 'rgba(255,251,238,0.94)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sceneBadge: {
    position: 'absolute',
    left: 16,
    top: 64,
    maxWidth: '60%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: 'rgba(255,251,238,0.92)',
    paddingHorizontal: 10,
    paddingVertical: 8,
    zIndex: 9,
    ...sketchCardShadow,
  },
  sceneAccentDot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
  },
  sceneBadgeTextWrap: {
    flex: 1,
  },
  sceneLabel: {
    fontSize: 12,
    lineHeight: 15,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  sceneTitle: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '800',
    color: OckiTheme.color.textSecondary,
  },
  portraitLayer: {
    position: 'absolute',
    right: -18,
    top: 104,
    zIndex: 4,
  },
  portraitWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  npcStageImage: {
    shadowColor: '#18223A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.28,
    shadowRadius: 0,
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
  actionBody: {
    gap: 8,
    overflow: 'hidden',
  },
  dialogueDock: {
    position: 'absolute',
    left: 10,
    right: 10,
    bottom: 8,
    zIndex: 18,
    justifyContent: 'flex-end',
  },
  dialogueBox: {
    minHeight: 102,
    borderRadius: 24,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFF8EA',
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 16,
    justifyContent: 'center',
    ...sketchCardShadow,
  },
  dialogueNamePlate: {
    position: 'absolute',
    left: 18,
    top: -17,
    minWidth: 76,
    borderRadius: 16,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#F07C3B',
    paddingHorizontal: 13,
    paddingVertical: 5,
    alignItems: 'center',
  },
  dialogueNamePlatePlayer: {
    backgroundColor: '#35A8E0',
  },
  dialogueName: {
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  dialogueText: {
    fontSize: 17,
    lineHeight: 25,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  dialogueChevron: {
    position: 'absolute',
    right: 18,
    bottom: 8,
  },
});
