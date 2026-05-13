import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { DeviceMotion } from 'expo-sensors';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  ImageBackground,
  type ImageSourcePropType,
  Modal,
  PanResponder,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';

import { OckiFigmaStage } from '@/components/ui/OckiFigmaStage';
import { OckiTopStatusBar } from '@/components/ui/OckiTopStatusBar';
import { TaskLaunchTransition, TaskRouteFadeIn } from '@/components/tasks/TaskLaunchTransition';
import { OckiTheme } from '@/constants/OckiTheme';
import { playUiEvent } from '@/lib/audio/uiEvents';
import { playUiTap } from '@/lib/audio/uiFeedback';
import { getRegionsConfig } from '@/lib/config/appConfig';
import type { TaskDefinition } from '@/lib/course/types';
import { getTaskByIdOrFallback } from '@/lib/data/tasks/registry';
import { getLatestInProgressTaskProgressSnapshot } from '@/lib/db/taskProgressSnapshotRepository';
import { computeTaskRankXp } from '@/lib/domain/rankXp';
import { homeLayoutNode, relativeToHomeNode } from '@/lib/home/homeLayout';
import type { RailSlot } from '@/lib/tasks/distribution';
import { useEnergyStore } from '@/lib/stores/energyStore';
import { useUserStore } from '@/lib/stores/userStore';
import { OckiFontFamily } from '@/lib/theme/typography';
import { useTaskTransitionCoverStore } from '@/lib/ui/taskTransitionCoverStore';

const HOME_BG = require('../../../assets/images/home/home-background.png');
const PAPER_STACK = require('../../../assets/images/home/mission-paper-stack.png');
const PAPER_FRONT = require('../../../assets/images/home/mission-paper-front.png');
const RIBBON_MAIN = require('../../../assets/images/home/mission-ribbon-main.png');
const SCENE_PHOTO_REGION_TOWN_OCKI = require('../../../assets/images/home/mission-scene-photo-region_town_ocki.png');
const SCENE_PHOTO_REGION_FARM_WHEAT = require('../../../assets/images/home/mission-scene-photo-region_farm_wheat.png');
const SCENE_PHOTO_REGION_FOREST_ECHO = require('../../../assets/images/home/mission-scene-photo-region_forest_echo.png');
const SCENE_PHOTO_REGION_STATION_STARLOOP = require('../../../assets/images/home/mission-scene-photo-region_station_starloop.png');
const SCENE_PHOTO_REGION_LAB_FUTURE = require('../../../assets/images/home/mission-scene-photo-region_lab_future.png');
const SCENE_PHOTO_REGION_COAST_TIDE = require('../../../assets/images/home/mission-scene-photo-region_coast_tide.png');
const SCENE_PHOTO_REGION_ART_CREATIVE = require('../../../assets/images/home/mission-scene-photo-region_art_creative.png');
const SCENE_PHOTO_REGION_GAME_WORKSHOP = require('../../../assets/images/home/mission-scene-photo-region_game_workshop.png');
const SCENE_PHOTO_REGION_MEDICAL_RELIEF = require('../../../assets/images/home/mission-scene-photo-region_medical_relief.png');
const SCENE_PHOTO_REGION_ARENA_VIGOR = require('../../../assets/images/home/mission-scene-photo-region_arena_vigor.png');
const REGION_TAG = require('../../../assets/images/home/mission-region-tag.png');
const REWARD_PANEL = require('../../../assets/images/home/mission-reward-panel.png');
const START_BUTTON = require('../../../assets/images/home/mission-start-button.png');
const CONTINUE_BUTTON = require('../../../assets/images/home/mission-continue-button.png');
const COMPLETE_BUTTON = require('../../../assets/images/home/mission-complete-button.png');
const TITLE_UNDERLINE = require('../../../assets/images/home/mission-title-underline.png');
const PUBLISHER_CARD = require('../../../assets/images/home/mission-publisher-card.png');
const AVATAR_RING = require('../../../assets/images/home/mission-avatar-ring.png');
const DECOR_PAPERCLIP = require('../../../assets/images/home/decor-paperclip.png');
const DECOR_SMALL_STAR = require('../../../assets/images/home/decor-small-star.png');
const CLOCK_ICON = require('../../../assets/images/home/reward-clock.png');
const SHIELD_ICON = require('../../../assets/images/home/reward-shield.png');
const ENERGY_ICON = require('../../../assets/images/home/icon-energy.png');
const DECO_SIGNPOST = require('../../../assets/images/home/deco-signpost.png');
const DECO_BALLOONS = require('../../../assets/images/home/deco-balloons.png');
const DECO_GRASS = require('../../../assets/images/home/deco-grass.png');
const NPC_FEEDBACK_CARD = require('../../../assets/images/home/npc-feedback-card.png');
const NPC_FEEDBACK_BUTTON = require('../../../assets/images/home/npc-feedback-button.png');
const PAGER_ACTIVE = require('../../../assets/images/growth/growth-pager-dot-active.png');
const PAGER_IDLE = require('../../../assets/images/growth/growth-pager-dot-idle.png');
const YAYA_AVATAR = require('../../../assets/images/generated/common/npcs/npc_yaya.png');
const AHE_AVATAR = require('../../../assets/images/generated/common/npcs/npc_ahe.png');
const GUOGUO_AVATAR = require('../../../assets/images/generated/common/npcs/npc_guoguo.png');
const MILO_AVATAR = require('../../../assets/images/generated/common/npcs/npc_milo.png');
const MAIMAI_AVATAR = require('../../../assets/images/generated/common/npcs/npc_maimai.png');

const FALLBACK_TASK_IDS = [
  'task_main_lost_pet_basic',
  'task_daily_farm_leaf_signal_sort',
  'task_daily_forest_water_source_check',
];

const TEXT_OUTLINE_OFFSETS = [
  { x: -1, y: 0 },
  { x: 1, y: 0 },
  { x: 0, y: -1 },
  { x: 0, y: 1 },
  { x: -1, y: -1 },
  { x: 1, y: -1 },
  { x: -1, y: 1 },
  { x: 1, y: 1 },
] as const;

const IS_ANDROID = Platform.OS === 'android';
const PUBLISHER_TEXT_SIZE = IS_ANDROID ? 11 : 12;
const PUBLISHER_TEXT_LINE_HEIGHT = IS_ANDROID ? 14 : 15;
const REGION_LABEL_TOP = IS_ANDROID ? 12 : 17;
const PARALLAX_SENSOR_INTERVAL_MS = 70;
const MISSION_REFRESH_SECONDS = 24 * 60 * 60;
const FLYING_BALLOON_SIZE = { width: 86, height: 92 };
const HOME_COMPLETION_STAMP_SEEN_KEY = 'ocki-home-completion-stamp-seen-task-ids';

const PAPER_STACK_NODE = homeLayoutNode('home.paper-stack');
const PAPERCLIP_NODE = relativeToHomeNode('home.paperclip', 'home.paper-stack');
const SIDE_STAR_NODE = relativeToHomeNode('home.side-star', 'home.paper-stack');
const RIBBON_NODE = relativeToHomeNode('home.ribbon', 'home.paper-stack');
const AVATAR_RING_NODE = relativeToHomeNode('home.avatar-ring', 'home.paper-stack');
const SCENE_PHOTO_NODE = relativeToHomeNode('home.scene-photo', 'home.paper-stack');
const REGION_TAG_NODE = relativeToHomeNode('home.region-tag', 'home.paper-stack');
const PUBLISHER_CARD_NODE = relativeToHomeNode('home.publisher-card', 'home.paper-stack');
const TITLE_UNDERLINE_NODE = relativeToHomeNode('home.title-underline', 'home.paper-stack');
const REWARD_PANEL_NODE = relativeToHomeNode('home.reward-panel', 'home.paper-stack');
const REWARD_CLOCK_NODE = relativeToHomeNode('home.reward-clock', 'home.paper-stack');
const REWARD_SHIELD_NODE = relativeToHomeNode('home.reward-shield', 'home.paper-stack');
const START_BUTTON_NODE = relativeToHomeNode('home.start-button', 'home.paper-stack');
const START_ENERGY_NODE = relativeToHomeNode('home.start-energy', 'home.start-button');
const BALLOONS_NODE = homeLayoutNode('home.balloons');
const SIGNPOST_NODE = homeLayoutNode('home.signpost');
const GRASS_NODE = homeLayoutNode('home.grass');
const NPC_FEEDBACK_NODE = homeLayoutNode('home.npc-feedback');
const NPC_FEEDBACK_CARD_NODE = relativeToHomeNode('home.npc-feedback-card', 'home.npc-feedback');
const NPC_FEEDBACK_BUTTON_NODE = relativeToHomeNode('home.npc-feedback-button', 'home.npc-feedback');

type HomeMission = {
  task: TaskDefinition;
  role: 'main' | 'sub';
  typeLabel: string;
  publisherName: string;
  publisherRole: string;
  publisherAvatar: ImageSourcePropType;
  energyCost: number;
  rewardXp: number;
  remainingSeconds: number;
  remainingLabel: string;
  regionName: string;
  scenePhoto: ImageSourcePropType;
};

type FlyingBalloonSeed = {
  left: number;
  top: number;
  delayMs: number;
  durationMs: number;
};

type PaperTransition = {
  fromIndex: number;
  toIndex: number;
  direction: 'up' | 'down';
};

type HomeTipKind = 'countdown' | 'reward';
type MissionCtaState = 'start' | 'continue' | 'completed';

const NPC_AVATARS: Record<string, ImageSourcePropType> = {
  npc_yaya: YAYA_AVATAR,
  npc_ahe: AHE_AVATAR,
  npc_guoguo: GUOGUO_AVATAR,
  npc_milo: MILO_AVATAR,
  npc_maimai: MAIMAI_AVATAR,
};

const REGION_SCENE_PHOTOS: Record<string, ImageSourcePropType> = {
  region_town_ocki: SCENE_PHOTO_REGION_TOWN_OCKI,
  region_farm_wheat: SCENE_PHOTO_REGION_FARM_WHEAT,
  region_forest_echo: SCENE_PHOTO_REGION_FOREST_ECHO,
  region_station_starloop: SCENE_PHOTO_REGION_STATION_STARLOOP,
  region_lab_future: SCENE_PHOTO_REGION_LAB_FUTURE,
  region_coast_tide: SCENE_PHOTO_REGION_COAST_TIDE,
  region_art_creative: SCENE_PHOTO_REGION_ART_CREATIVE,
  region_game_workshop: SCENE_PHOTO_REGION_GAME_WORKSHOP,
  region_medical_relief: SCENE_PHOTO_REGION_MEDICAL_RELIEF,
  region_arena_vigor: SCENE_PHOTO_REGION_ARENA_VIGOR,
};

const NPC_NAMES: Record<string, string> = {
  npc_yaya: '丫丫',
  npc_ahe: '阿禾',
  npc_guoguo: '果果',
  npc_milo: '米洛',
  npc_maimai: '麦麦',
};

const ROLE_LABELS: Record<string, string> = {
  pet_owner: '居民',
  orchard_keeper: '果园管理员',
  forest_ranger: '森林巡护员',
  ai_mentor: 'AI导师',
  resident: '居民',
};

function taskTypeLabel(task: TaskDefinition) {
  if (task.task_variant_type === 'mainline') return '主线任务';
  if (task.task_variant_type === 'daily') return '日常任务';
  return '活动任务';
}

function energyCostForTask(task: TaskDefinition) {
  return task.task_variant_type === 'mainline' ? 20 : 10;
}

function rewardXpForTask(task: TaskDefinition) {
  return computeTaskRankXp({
    taskVariantType: task.task_variant_type,
    baseScore: task.base_score,
  });
}

function missionDurationSeconds(task: TaskDefinition) {
  if (task.countdown_hours && task.countdown_hours > 0) {
    return Math.max(60, Math.round(task.countdown_hours * 60 * 60));
  }
  return MISSION_REFRESH_SECONDS;
}

function formatRemainingTime(seconds: number) {
  const safeSeconds = Math.max(0, Math.floor(seconds));
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const secs = safeSeconds % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function buildFlyingBalloonSeed(): FlyingBalloonSeed {
  return {
    left: 96 + Math.round(Math.random() * 174),
    top: 256 + Math.round(Math.random() * 160),
    delayMs: 6500 + Math.round(Math.random() * 9000),
    durationMs: 8200 + Math.round(Math.random() * 2400),
  };
}

function buildPublisher(task: TaskDefinition) {
  const npcId = task.npc_ids?.find((id) => id !== 'npc_ocki') ?? task.npc_ids?.[0] ?? 'npc_yaya';
  const rawRole = task.npc_role?.trim();
  return {
    name: NPC_NAMES[npcId] ?? '居民',
    role: rawRole ? (ROLE_LABELS[rawRole] ?? rawRole) : '居民',
    avatar: NPC_AVATARS[npcId] ?? YAYA_AVATAR,
  };
}

function objectiveText(task: TaskDefinition) {
  if (task.task_id === 'task_main_lost_pet_basic') {
    return '制作宠物定位AI模型，\n找到走失的宠物！';
  }
  if (task.task_id.includes('water')) return '整理水源线索，训练可靠的检查助手！';
  if (task.task_id.includes('leaf') || task.task_id.includes('orchard')) {
    return '筛选叶片样本，帮助农场训练AI医生！';
  }
  return '完成一个AI小工具，解决这次委托！';
}

function stableMissionTitle(mission: HomeMission) {
  if (mission.task.task_id === 'task_main_lost_pet_basic') return '寻找走失的宠物';
  const title = mission.task.title.trim();
  return title;
}

function missionTitleSize(title: string) {
  if (title.length <= 8) return 35;
  if (title.length <= 11) return 31;
  if (title.length <= 14) return 27;
  return 24;
}

function stableMissionObjectiveLines(task: TaskDefinition): [string, string] {
  if (task.task_id === 'task_main_lost_pet_basic') {
    return ['制作宠物定位AI模型，', '找到走失的宠物！'];
  }
  if (task.task_id.includes('water')) {
    return ['整理水源线索，', '训练可靠的检查助手！'];
  }
  if (task.task_id.includes('leaf') || task.task_id.includes('orchard')) {
    return ['筛选叶片样本，', '训练AI果园医生！'];
  }
  const compact = objectiveText(task).replace(/\s+/g, '');
  const commaIndex = compact.indexOf('，');
  if (commaIndex > 0) {
    return [compact.slice(0, commaIndex + 1), compact.slice(commaIndex + 1).replace(/[。；，]*$/, '！')];
  }
  return [compact.slice(0, 10).replace(/[。；，!！]*$/, '，'), `${compact.slice(10, 22).replace(/[。；，!！]*$/, '')}！`];
}

function trimInfoValue(value: string) {
  return value.trim();
}

async function loadSeenCompletionStampTaskIds() {
  try {
    const raw = await AsyncStorage.getItem(HOME_COMPLETION_STAMP_SEEN_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : [];
  } catch {
    return [];
  }
}

async function saveSeenCompletionStampTaskIds(taskIds: string[]) {
  try {
    await AsyncStorage.setItem(HOME_COMPLETION_STAMP_SEEN_KEY, JSON.stringify([...new Set(taskIds)]));
  } catch {
    /* storage unavailable */
  }
}

function TaskCardFrame() {
  return (
    <View style={styles.cardShell} pointerEvents="none">
      <Image source={PAPER_STACK} style={styles.paperImage} resizeMode="stretch" />
    </View>
  );
}

function NpcFeedbackBar({
  mission,
  liked,
  onPressBody,
  onPressButton,
}: {
  mission: HomeMission;
  liked: boolean;
  onPressBody: () => void;
  onPressButton: () => void;
}) {
  return (
    <View style={styles.npcFeedbackWrap}>
      <Pressable style={styles.npcFeedbackBodyHit} onPressIn={() => void playUiTap()} onPress={onPressBody}>
        <Image source={NPC_FEEDBACK_CARD} style={styles.npcFeedbackCard} resizeMode="stretch" />
        <Image source={mission.publisherAvatar} style={styles.npcFeedbackAvatar} resizeMode="cover" />
        <Text style={styles.npcFeedbackText} numberOfLines={1}>
          {`${mission.publisherName}：谢谢你帮我完成委托！`}
        </Text>
      </Pressable>
      <Pressable
        style={styles.npcFeedbackButtonHit}
        disabled={liked}
        onPressIn={() => void playUiTap()}
        onPress={onPressButton}>
        <Image source={NPC_FEEDBACK_BUTTON} style={[styles.npcFeedbackButton, liked && styles.npcFeedbackButtonLiked]} resizeMode="stretch" />
      </Pressable>
    </View>
  );
}

function OutlinedText({
  children,
  containerStyle,
  textStyle,
  strokeColor,
}: {
  children: string | number;
  containerStyle: StyleProp<ViewStyle>;
  textStyle: StyleProp<TextStyle>;
  strokeColor: string;
}) {
  return (
    <View
      pointerEvents="none"
      style={containerStyle}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants">
      {TEXT_OUTLINE_OFFSETS.map((offset) => (
        <Text
          key={`${offset.x}:${offset.y}`}
          style={[
            textStyle,
            styles.outlinedTextLayer,
            { color: strokeColor, left: offset.x, top: offset.y },
          ]}
          numberOfLines={1}
          allowFontScaling={false}
          accessible={false}>
          {children}
        </Text>
      ))}
      <Text style={[textStyle, styles.outlinedTextLayer]} numberOfLines={1} allowFontScaling={false} accessible={false}>
        {children}
      </Text>
    </View>
  );
}

function TaskPaperFace({
  mission,
  compact,
  ctaState,
  showCompletionStamp,
  onStart,
  onRewardInfo,
  onCountdownInfo,
  onCompletionStampDone,
}: {
  mission: HomeMission;
  compact: boolean;
  ctaState: MissionCtaState;
  showCompletionStamp: boolean;
  onStart: () => void;
  onRewardInfo: () => void;
  onCountdownInfo: () => void;
  onCompletionStampDone: (taskId: string) => void;
}) {
  const startButtonIdle = useRef(new Animated.Value(0)).current;
  const stampScale = useRef(new Animated.Value(2.8)).current;
  const stampOpacity = useRef(new Animated.Value(0)).current;
  const paperShake = useRef(new Animated.Value(0)).current;
  const stampPlayedRef = useRef(false);
  const ctaLabel =
    ctaState === 'completed' ? '任务完成' : ctaState === 'continue' ? '继续任务' : '开始任务';
  const ctaButtonSource =
    ctaState === 'completed' ? COMPLETE_BUTTON : ctaState === 'continue' ? CONTINUE_BUTTON : START_BUTTON;

  useEffect(() => {
    if (ctaState === 'completed') {
      startButtonIdle.stopAnimation();
      startButtonIdle.setValue(0);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(8400),
        Animated.timing(startButtonIdle, {
          toValue: 1,
          duration: 105,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(startButtonIdle, {
          toValue: 0,
          duration: 135,
          easing: Easing.bounce,
          useNativeDriver: true,
        }),
        Animated.delay(55),
        Animated.timing(startButtonIdle, {
          toValue: 0.55,
          duration: 90,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(startButtonIdle, {
          toValue: 0,
          duration: 125,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [ctaState, startButtonIdle]);

  useEffect(() => {
    if (!showCompletionStamp || stampPlayedRef.current) return;
    stampPlayedRef.current = true;
    stampScale.setValue(2.8);
    stampOpacity.setValue(0);
    paperShake.setValue(0);
    const soundTimer = setTimeout(() => {
      void playUiEvent('task_complete');
    }, 260);
    Animated.sequence([
      Animated.parallel([
        Animated.timing(stampOpacity, {
          toValue: 1,
          duration: 120,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.spring(stampScale, {
          toValue: 1,
          speed: 22,
          bounciness: 3,
          useNativeDriver: true,
        }),
      ]),
      Animated.parallel([
        Animated.sequence([
          Animated.timing(paperShake, { toValue: 1, duration: 34, useNativeDriver: true }),
          Animated.timing(paperShake, { toValue: -1, duration: 46, useNativeDriver: true }),
          Animated.timing(paperShake, { toValue: 0.5, duration: 44, useNativeDriver: true }),
          Animated.timing(paperShake, { toValue: 0, duration: 56, useNativeDriver: true }),
        ]),
        Animated.timing(stampScale, {
          toValue: 0.94,
          duration: 80,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
      Animated.spring(stampScale, {
        toValue: 1,
        speed: 16,
        bounciness: 4,
        useNativeDriver: true,
      }),
    ]).start(() => onCompletionStampDone(mission.task.task_id));
    return () => clearTimeout(soundTimer);
  }, [mission.task.task_id, onCompletionStampDone, paperShake, showCompletionStamp, stampOpacity, stampScale]);

  const startButtonIdleStyle = {
    transform: [
      {
        translateY: startButtonIdle.interpolate({
          inputRange: [0, 1],
          outputRange: [0, -7],
        }),
      },
      {
        scale: startButtonIdle.interpolate({
          inputRange: [0, 1],
          outputRange: [1, 1.035],
        }),
      },
    ],
  };
  const missionTitle = stableMissionTitle(mission);
  const objectiveLines = stableMissionObjectiveLines(mission.task);
  const publisherNameText = trimInfoValue(mission.publisherName);
  const publisherRoleText = trimInfoValue(mission.publisherRole);

  const paperShakeStyle = {
    transform: [
      {
        translateX: paperShake.interpolate({
          inputRange: [-1, 0, 1],
          outputRange: [-3, 0, 3],
        }),
      },
      {
        translateY: paperShake.interpolate({
          inputRange: [-1, 0, 1],
          outputRange: [1, 0, -1],
        }),
      },
    ],
  };

  return (
    <Animated.View style={[styles.paperFace, paperShakeStyle]}>
      <Image source={PAPER_FRONT} style={styles.paperFrontImage} resizeMode="stretch" />
      <Image source={DECOR_PAPERCLIP} style={styles.paperclipDecor} resizeMode="contain" />
      <Image source={DECOR_SMALL_STAR} style={styles.starDecor} resizeMode="contain" />
      <Image source={RIBBON_MAIN} style={styles.ribbonImage} resizeMode="cover" />
      <OutlinedText
        containerStyle={styles.ribbonTextRow}
        textStyle={[styles.ribbonText, compact && styles.ribbonTextCompact]}
        strokeColor="#9B4A16">
        {mission.typeLabel}
      </OutlinedText>

      <View style={[styles.publisherSceneRow, compact && styles.publisherSceneRowCompact]}>
        <View style={styles.publisherColumn}>
          <View style={styles.publisherAvatarWrap}>
            <Image source={AVATAR_RING} style={styles.publisherAvatarRing} resizeMode="contain" />
            <Image source={mission.publisherAvatar} style={styles.publisherAvatar} resizeMode="cover" />
          </View>
          <ImageBackground source={PUBLISHER_CARD} resizeMode="stretch" style={styles.publisherCard}>
            <View style={[styles.publisherLine, styles.publisherNameLine]}>
              <Text style={styles.publisherLabel} numberOfLines={1} allowFontScaling={false}>
                发布人
              </Text>
              <Text
                style={styles.publisherValue}
                numberOfLines={1}
                allowFontScaling={false}
                adjustsFontSizeToFit
                minimumFontScale={0.78}>
                {publisherNameText}
              </Text>
            </View>
            <View style={[styles.publisherLine, styles.publisherRoleLine]}>
              <Text style={styles.publisherLabel} numberOfLines={1} allowFontScaling={false}>
                职务
              </Text>
              <Text
                style={styles.publisherValue}
                numberOfLines={1}
                allowFontScaling={false}
                adjustsFontSizeToFit
                minimumFontScale={0.72}>
                {publisherRoleText}
              </Text>
            </View>
          </ImageBackground>
        </View>

        <View style={styles.sceneColumn}>
          <Image source={mission.scenePhoto} style={styles.scenePhoto} resizeMode="contain" />
          <ImageBackground source={REGION_TAG} resizeMode="contain" style={styles.regionTag}>
            <OutlinedText containerStyle={styles.regionTagTextWrap} textStyle={styles.regionTagText} strokeColor="#176C68">
              {mission.regionName}
            </OutlinedText>
          </ImageBackground>
        </View>
      </View>

      <View style={styles.titleBlock}>
        <Text
          style={[styles.title, compact && styles.titleCompact, { fontSize: missionTitleSize(missionTitle) }]}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.68}>
          {missionTitle}
        </Text>
        <Image source={TITLE_UNDERLINE} style={styles.titleUnderline} resizeMode="stretch" />
        <View style={styles.objectiveBlock}>
          <Text style={[styles.objective, compact && styles.objectiveCompact]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.72}>
            {objectiveLines[0]}
          </Text>
          <Text style={[styles.objective, compact && styles.objectiveCompact]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.72}>
            {objectiveLines[1]}
          </Text>
        </View>
      </View>

      <View style={styles.rewardPressable}>
        <Image source={REWARD_PANEL} style={styles.rewardPanel} resizeMode="stretch" />
        <View style={styles.rewardLeft}>
          <Image source={CLOCK_ICON} style={styles.rewardClock} resizeMode="contain" />
          <Text style={styles.rewardTime}>{mission.remainingLabel}</Text>
        </View>
        <View style={styles.rewardRight}>
          <Image source={SHIELD_ICON} style={styles.rewardShield} resizeMode="contain" />
          <Text style={styles.rewardXp}>+{mission.rewardXp}</Text>
          <Text style={styles.rewardExp}>积分</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="查看倒计时说明"
          style={styles.rewardCountdownHit}
          onPress={onCountdownInfo}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="查看积分说明"
          style={styles.rewardPointsHit}
          onPress={onRewardInfo}
        />
      </View>

      <Animated.View style={[styles.startPressable, startButtonIdleStyle]}>
        <Pressable
          style={styles.startButtonHit}
          disabled={ctaState === 'completed'}
          onPressIn={() => {
            if (ctaState !== 'completed') void playUiTap();
          }}
          onPress={ctaState === 'completed' ? undefined : onStart}>
          <Image source={ctaButtonSource} style={styles.startButtonImage} resizeMode="stretch" />
          <OutlinedText
            containerStyle={[
              styles.startButtonTextWrap,
              ctaState !== 'start' && styles.startButtonTextWrapCentered,
            ]}
            textStyle={[styles.startButtonText, ctaState === 'completed' && styles.startButtonTextCompleted]}
            strokeColor="#7A4A12">
            {ctaLabel}
          </OutlinedText>
          {ctaState === 'start' ? (
            <View style={styles.energyCost}>
              <Image source={ENERGY_ICON} style={styles.energyCostIcon} resizeMode="contain" />
              <Text style={styles.energyCostText}>{mission.energyCost}</Text>
            </View>
          ) : null}
        </Pressable>
      </Animated.View>
      {showCompletionStamp ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.completionStamp,
            {
              opacity: stampOpacity,
              transform: [{ rotate: '-10deg' }, { scale: stampScale }],
            },
          ]}>
          <Text style={styles.completionStampText}>任务完成</Text>
        </Animated.View>
      ) : null}
    </Animated.View>
  );
}

export default function HomeTab() {
  const router = useRouter();
  const { taskReturn } = useLocalSearchParams<{ taskReturn?: string }>();
  const db = useSQLiteContext();
  const compact = false;
  const setTaskTransitionCoverActive = useTaskTransitionCoverStore((state) => state.setTaskTransitionCoverActive);
  const triggerMainReturnAnimation = useTaskTransitionCoverStore((state) => state.triggerMainReturnAnimation);
  const mainReturnAnimationKey = useTaskTransitionCoverStore((state) => state.mainReturnAnimationKey);
  const mainReturnAnimationPending = useTaskTransitionCoverStore((state) => state.mainReturnAnimationPending);
  const tickRecovery = useEnergyStore((s) => s.tickRecovery);
  const spendForTask = useEnergyStore((s) => s.spendForTask);
  const ensureDailyBundle = useUserStore((s) => s.ensureDailyBundle);
  const syncStructuredTaskRail = useUserStore((s) => s.syncStructuredTaskRail);
  const syncStreakForCalendarDay = useUserStore((s) => s.syncStreakForCalendarDay);
  const taskRailSlots = useUserStore((s) => s.taskRailSlots);
  const completedStructuredTaskIds = useUserStore((s) => s.completedStructuredTaskIds);
  const [homeTipKind, setHomeTipKind] = useState<HomeTipKind | null>(null);
  const [lastHomeTipKind, setLastHomeTipKind] = useState<HomeTipKind>('reward');
  const [launchMission, setLaunchMission] = useState<HomeMission | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [paperTransition, setPaperTransition] = useState<PaperTransition | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [missionTimerStartedAtMs, setMissionTimerStartedAtMs] = useState(() => Date.now());
  const [balloonSeed, setBalloonSeed] = useState<FlyingBalloonSeed>(() => buildFlyingBalloonSeed());
  const [feedbackVisible, setFeedbackVisible] = useState(false);
  const [feedbackLiked, setFeedbackLiked] = useState(false);
  const [dismissedFeedbackTaskIds, setDismissedFeedbackTaskIds] = useState<string[]>([]);
  const [inProgressTaskIds, setInProgressTaskIds] = useState<string[]>([]);
  const [seenCompletionStampTaskIds, setSeenCompletionStampTaskIds] = useState<string[]>([]);
  const [completionStampVisibleTaskIds, setCompletionStampVisibleTaskIds] = useState<string[]>([]);
  const paperAnim = useRef(new Animated.Value(0)).current;
  const homeReturnAnim = useRef(new Animated.Value(mainReturnAnimationPending ? 0 : 1)).current;
  const parallaxX = useRef(new Animated.Value(0)).current;
  const flyingBalloon = useRef(new Animated.Value(0)).current;
  const feedbackAnim = useRef(new Animated.Value(0)).current;
  const launchClearTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    tickRecovery();
    ensureDailyBundle();
    syncStructuredTaskRail();
    syncStreakForCalendarDay();
  }, [ensureDailyBundle, syncStreakForCalendarDay, syncStructuredTaskRail, tickRecovery]);

  useEffect(
    () => () => {
      if (launchClearTimerRef.current) {
        clearTimeout(launchClearTimerRef.current);
        launchClearTimerRef.current = null;
      }
    },
    []
  );

  useEffect(() => {
    if (!mainReturnAnimationPending) return;
    homeReturnAnim.setValue(0);
  }, [homeReturnAnim, mainReturnAnimationPending]);

  useFocusEffect(
    useCallback(() => {
      let alive = true;
      const taskIds = [
        ...FALLBACK_TASK_IDS,
        ...taskRailSlots.map((slot) => slot.task_id),
      ].filter((taskId, index, list) => list.indexOf(taskId) === index);

      void (async () => {
        const [seenIds, progressRows] = await Promise.all([
          loadSeenCompletionStampTaskIds(),
          Promise.all(
            taskIds.map(async (taskId) => ({
              taskId,
              row: await getLatestInProgressTaskProgressSnapshot(db, taskId),
            }))
          ),
        ]);
        if (!alive) return;
        const visibleCompletedIds = completedStructuredTaskIds.filter((taskId) => !seenIds.includes(taskId));
        setSeenCompletionStampTaskIds(seenIds);
        setCompletionStampVisibleTaskIds(visibleCompletedIds);
        setInProgressTaskIds(progressRows.filter((item) => item.row).map((item) => item.taskId));
      })().catch(() => {
        if (!alive) return;
        setInProgressTaskIds([]);
      });

      return () => {
        alive = false;
      };
    }, [completedStructuredTaskIds, db, taskRailSlots])
  );

  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;

    const runFlight = () => {
      if (cancelled) return;
      const nextSeed = buildFlyingBalloonSeed();
      setBalloonSeed(nextSeed);
      flyingBalloon.setValue(0);
      timer = setTimeout(() => {
        if (cancelled) return;
        Animated.timing(flyingBalloon, {
          toValue: 1,
          duration: nextSeed.durationMs,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }).start(() => runFlight());
      }, nextSeed.delayMs);
    };

    runFlight();
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
      flyingBalloon.stopAnimation();
    };
  }, [flyingBalloon]);

  useEffect(() => {
    if (Platform.OS === 'web') return;

    let mounted = true;
    let smoothedTilt = 0;
    let subscription: { remove: () => void } | null = null;

    void DeviceMotion.isAvailableAsync()
      .then((available) => {
        if (!mounted || !available) return;
        DeviceMotion.setUpdateInterval(PARALLAX_SENSOR_INTERVAL_MS);
        subscription = DeviceMotion.addListener((motion) => {
          const gravityX = motion.accelerationIncludingGravity?.x ?? 0;
          const normalizedTilt = Math.max(-1, Math.min(1, gravityX / (DeviceMotion.Gravity * 0.42)));
          smoothedTilt = smoothedTilt * 0.82 + normalizedTilt * 0.18;
          parallaxX.setValue(smoothedTilt);
        });
      })
      .catch(() => {
        // Devices without motion access keep the drag-driven parallax fallback.
      });

    return () => {
      mounted = false;
      subscription?.remove();
    };
  }, [parallaxX]);

  const regionNameMap = useMemo(() => {
    return Object.fromEntries(
      getRegionsConfig().REGIONS.map((region) => [
        region.region_id,
        region.short_name ?? region.name ?? region.region_id,
      ])
    );
  }, []);

  const missions = useMemo<HomeMission[]>(() => {
    const seen = new Set<string>();
    const elapsedSeconds = Math.max(0, Math.floor((nowMs - missionTimerStartedAtMs) / 1000));
    const sourceSlots: Pick<RailSlot, 'task_id' | 'slot_kind'>[] = [
      ...FALLBACK_TASK_IDS.map((task_id) => ({
        task_id,
        slot_kind: task_id === 'task_main_lost_pet_basic' ? ('mainline' as const) : ('daily' as const),
      })),
      ...taskRailSlots,
    ];

    return sourceSlots
      .filter((slot) => {
        if (seen.has(slot.task_id)) return false;
        seen.add(slot.task_id);
        if (
          completedStructuredTaskIds.includes(slot.task_id) &&
          seenCompletionStampTaskIds.includes(slot.task_id) &&
          !completionStampVisibleTaskIds.includes(slot.task_id)
        ) {
          return false;
        }
        return true;
      })
      .slice(0, 3)
      .map((slot) => {
        const task = getTaskByIdOrFallback(slot.task_id);
        const publisher = buildPublisher(task);
        const isLostPetMainline = task.task_id === 'task_main_lost_pet_basic';
        const remainingSeconds = Math.max(0, missionDurationSeconds(task) - elapsedSeconds - 1);
        return {
          task,
          role: slot.slot_kind === 'mainline' ? 'main' : 'sub',
          typeLabel: taskTypeLabel(task),
          publisherName: isLostPetMainline ? 'YY' : publisher.name,
          publisherRole: isLostPetMainline ? '居民' : publisher.role,
          publisherAvatar: publisher.avatar,
          energyCost: energyCostForTask(task),
          rewardXp: rewardXpForTask(task),
          remainingSeconds,
          remainingLabel: formatRemainingTime(remainingSeconds),
          regionName: regionNameMap[task.region_id] ?? '奥奇城镇',
          scenePhoto: REGION_SCENE_PHOTOS[task.region_id] ?? SCENE_PHOTO_REGION_TOWN_OCKI,
        };
      });
  }, [
    completedStructuredTaskIds,
    completionStampVisibleTaskIds,
    missionTimerStartedAtMs,
    nowMs,
    regionNameMap,
    seenCompletionStampTaskIds,
    taskRailSlots,
  ]);

  useEffect(() => {
    if (taskReturn !== '1') return undefined;
    triggerMainReturnAnimation();
    const timeout = setTimeout(() => {
      setTaskTransitionCoverActive(false);
    }, 80);
    return () => clearTimeout(timeout);
  }, [setTaskTransitionCoverActive, taskReturn, triggerMainReturnAnimation]);

  useEffect(() => {
    if (mainReturnAnimationKey <= 0) return;
    homeReturnAnim.setValue(0);
    Animated.timing(homeReturnAnim, {
      toValue: 1,
      duration: 520,
      delay: 80,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [homeReturnAnim, mainReturnAnimationKey]);

  useEffect(() => {
    if (!missions.length || missions.every((mission) => mission.remainingSeconds > 0)) return;
    setMissionTimerStartedAtMs(Date.now());
    ensureDailyBundle();
    syncStructuredTaskRail();
    setActiveIndex(0);
  }, [ensureDailyBundle, missions, syncStructuredTaskRail]);

  const startMission = (mission: HomeMission) => {
    if (launchMission) return;
    const alreadyInProgress = inProgressTaskIds.includes(mission.task.task_id);
    if (!alreadyInProgress && !spendForTask(mission.energyCost)) {
      router.push('/energy-low');
      return;
    }
    setTaskTransitionCoverActive(true);
    setLaunchMission(mission);
  };

  const markCompletionStampSeen = useCallback((taskId: string) => {
    setSeenCompletionStampTaskIds((current) => {
      if (current.includes(taskId)) return current;
      const next = [...current, taskId];
      void saveSeenCompletionStampTaskIds(next);
      return next;
    });
  }, []);

  const enterLaunchMission = useCallback(() => {
    if (!launchMission) return;
    if (launchClearTimerRef.current) {
      clearTimeout(launchClearTimerRef.current);
      launchClearTimerRef.current = null;
    }
    router.push({
      pathname: '/(db)/demo-task',
      params: {
        taskId: launchMission.task.task_id,
        role: launchMission.role,
        launch: '1',
      },
    });
    launchClearTimerRef.current = setTimeout(() => {
      setTaskTransitionCoverActive(false);
      setLaunchMission(null);
      launchClearTimerRef.current = null;
    }, 700);
  }, [launchMission, router, setTaskTransitionCoverActive]);

  const activeMission = missions[activeIndex] ?? missions[0];
  const ctaStateForMission = useCallback((mission: HomeMission): MissionCtaState => {
    if (completedStructuredTaskIds.includes(mission.task.task_id)) return 'completed';
    if (inProgressTaskIds.includes(mission.task.task_id)) return 'continue';
    return 'start';
  }, [completedStructuredTaskIds, inProgressTaskIds]);
  const openHomeTip = useCallback((kind: HomeTipKind) => {
    setLastHomeTipKind(kind);
    setHomeTipKind(kind);
  }, []);
  const closeHomeTip = useCallback(() => {
    setHomeTipKind(null);
  }, []);
  const visibleHomeTipKind = homeTipKind ?? lastHomeTipKind;
  const homeTipCopy = visibleHomeTipKind === 'countdown'
    ? {
        title: '倒计时说明',
        body: '你好调查员，争取在倒计时结束之前完成任务哦。不然的话，这个任务就会被其他调查员抢去了呦！',
      }
    : {
        title: '积分说明',
        body: '你好调查员，积分奖励可以提升OCKI星星和OCKI段位。段位提升后，你就可以接到更高难度的委托呦！',
      };
  const activeMissionId = activeMission?.task.task_id;
  const shouldShowFeedback =
    Boolean(activeMissionId) &&
    activeMission?.task.task_variant_type === 'mainline' &&
    completedStructuredTaskIds.includes(activeMissionId!) &&
    !dismissedFeedbackTaskIds.includes(activeMissionId!);

  const resolveDirection = useCallback(
    (nextIndex: number): 'up' | 'down' => {
      if (missions.length <= 1) return 'up';
      const forwardDistance = (nextIndex - activeIndex + missions.length) % missions.length;
      const backwardDistance = (activeIndex - nextIndex + missions.length) % missions.length;
      return forwardDistance <= backwardDistance ? 'up' : 'down';
    },
    [activeIndex, missions.length]
  );

  const goToMission = useCallback((nextIndex: number, directionOverride?: 'up' | 'down') => {
    if (missions.length <= 1 || paperTransition) return;
    const normalized = (nextIndex + missions.length) % missions.length;
    if (normalized === activeIndex) return;
    const direction = directionOverride ?? resolveDirection(normalized);
    setPaperTransition({
      fromIndex: activeIndex,
      toIndex: normalized,
      direction,
    });
    paperAnim.setValue(0);
    void playUiTap();
    Animated.timing(paperAnim, {
      toValue: 1,
      duration: 360,
      easing: Easing.inOut(Easing.cubic),
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (!finished) return;
      setActiveIndex(normalized);
      setPaperTransition(null);
      paperAnim.setValue(0);
    });
  }, [activeIndex, missions.length, paperAnim, paperTransition, resolveDirection]);

  useEffect(() => {
    if (!shouldShowFeedback) {
      setFeedbackVisible(false);
      return;
    }
    setFeedbackVisible(true);
    setFeedbackLiked(false);
    feedbackAnim.setValue(0);
    Animated.timing(feedbackAnim, {
      toValue: 1,
      duration: 420,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();

    const id = setTimeout(() => {
      Animated.timing(feedbackAnim, {
        toValue: 2,
        duration: 460,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished) {
          setFeedbackVisible(false);
          if (activeMissionId) {
            setDismissedFeedbackTaskIds((ids) => (ids.includes(activeMissionId) ? ids : [...ids, activeMissionId]));
          }
        }
      });
    }, 30_000);

    return () => {
      clearTimeout(id);
      feedbackAnim.stopAnimation();
    };
  }, [activeMissionId, feedbackAnim, shouldShowFeedback]);

  const dismissFeedback = useCallback(() => {
    if (!feedbackVisible || feedbackLiked) return;
    setFeedbackLiked(true);
    void playUiTap();
    Animated.timing(feedbackAnim, {
      toValue: 2,
      duration: 460,
      easing: Easing.in(Easing.cubic),
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) {
        setFeedbackVisible(false);
        if (activeMissionId) {
          setDismissedFeedbackTaskIds((ids) => (ids.includes(activeMissionId) ? ids : [...ids, activeMissionId]));
        }
      }
    });
  }, [activeMissionId, feedbackAnim, feedbackLiked, feedbackVisible]);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, gesture) =>
          (Platform.OS === 'web' && Math.abs(gesture.dx) > 6) ||
          (Math.abs(gesture.dy) > 12 && Math.abs(gesture.dy) > Math.abs(gesture.dx) * 1.15),
        onPanResponderMove: (_, gesture) => {
          if (Platform.OS === 'web') {
            parallaxX.setValue(Math.max(-1, Math.min(1, gesture.dx / 90)));
          }
        },
        onPanResponderRelease: (_, gesture) => {
          if (Platform.OS === 'web') {
            Animated.spring(parallaxX, {
              toValue: 0,
              tension: 70,
              friction: 9,
              useNativeDriver: true,
            }).start();
          }
          if (paperTransition) return;
          if (gesture.dx < -50) {
            goToMission(activeIndex + 1, 'up');
            return;
          }
          if (gesture.dx > 50) {
            goToMission(activeIndex - 1, 'down');
            return;
          }
          if (gesture.dy < -42) goToMission(activeIndex + 1, 'up');
          if (gesture.dy > 42) goToMission(activeIndex - 1, 'down');
        },
        onPanResponderTerminate: () => {
          if (Platform.OS === 'web') {
            Animated.spring(parallaxX, {
              toValue: 0,
              tension: 70,
              friction: 9,
              useNativeDriver: true,
            }).start();
          }
        },
      }),
    [activeIndex, goToMission, paperTransition, parallaxX]
  );

  useEffect(() => {
    if (activeIndex > missions.length - 1) setActiveIndex(0);
  }, [activeIndex, missions.length]);

  const displayIndex = paperTransition?.toIndex ?? activeIndex;
  const transitionDirectionSign = paperTransition?.direction === 'down' ? 1 : -1;
  const outgoingMission = paperTransition ? missions[paperTransition.fromIndex] : null;
  const incomingMission = paperTransition ? missions[paperTransition.toIndex] : null;
  const outgoingPaperStyle = paperTransition
    ? {
        opacity: paperAnim.interpolate({ inputRange: [0, 0.78, 1], outputRange: [1, 0.82, 0] }),
        transform: [
          { perspective: 850 },
          {
            translateX: paperAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [0, transitionDirectionSign * 132],
            }),
          },
          {
            rotateY: paperAnim.interpolate({
              inputRange: [0, 1],
              outputRange: ['0deg', `${-transitionDirectionSign * 24}deg`],
            }),
          },
          {
            scale: paperAnim.interpolate({ inputRange: [0, 1], outputRange: [1, 0.965] }),
          },
        ],
      }
    : null;
  const incomingPaperStyle = paperTransition
    ? {
        opacity: paperAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 1] }),
        transform: [
          { perspective: 850 },
          {
            translateX: paperAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [-transitionDirectionSign * 132, 0],
            }),
          },
          {
            rotateY: paperAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [`${transitionDirectionSign * 18}deg`, '0deg'],
            }),
          },
          {
            scale: paperAnim.interpolate({ inputRange: [0, 1], outputRange: [0.965, 1] }),
          },
        ],
      }
    : null;
  const backgroundParallaxStyle = {
    transform: [
      {
        translateX: parallaxX.interpolate({
          inputRange: [-1, 1],
          outputRange: [-8, 8],
          extrapolate: 'clamp',
        }),
      },
    ],
  };
  const decorParallaxStyle = {
    transform: [
      {
        translateX: parallaxX.interpolate({
          inputRange: [-1, 1],
          outputRange: [-13, 13],
          extrapolate: 'clamp',
        }),
      },
    ],
  };
  const cardParallaxStyle = {
    transform: [
      {
        translateX: parallaxX.interpolate({
          inputRange: [-1, 1],
          outputRange: [4, -4],
          extrapolate: 'clamp',
        }),
      },
    ],
  };
  const flyingBalloonStyle = {
    left: balloonSeed.left,
    top: balloonSeed.top,
    opacity: flyingBalloon.interpolate({
      inputRange: [0, 0.08, 0.82, 1],
      outputRange: [0, 0.9, 0.9, 0],
      extrapolate: 'clamp',
    }),
    transform: [
      {
        translateY: flyingBalloon.interpolate({
          inputRange: [0, 1],
          outputRange: [0, -460],
          extrapolate: 'clamp',
        }),
      },
      {
        translateX: flyingBalloon.interpolate({
          inputRange: [0, 0.22, 0.48, 0.72, 1],
          outputRange: [0, 18, -13, 16, -4],
          extrapolate: 'clamp',
        }),
      },
      {
        rotate: flyingBalloon.interpolate({
          inputRange: [0, 0.5, 1],
          outputRange: ['-4deg', '5deg', '-2deg'],
          extrapolate: 'clamp',
        }),
      },
    ],
  };
  const feedbackMotionStyle = {
    opacity: feedbackAnim.interpolate({
      inputRange: [0, 1, 2],
      outputRange: [0, 1, 0],
      extrapolate: 'clamp',
    }),
    transform: [
      {
        translateX: feedbackAnim.interpolate({
          inputRange: [0, 1, 2],
          outputRange: [420, 0, -420],
          extrapolate: 'clamp',
        }),
      },
    ],
  };
  const missionReturnTranslateY = homeReturnAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [18, 0],
    extrapolate: 'clamp',
  });
  const cardReturnStyle = {
    opacity: homeReturnAnim,
    transform: [...cardParallaxStyle.transform, { translateY: missionReturnTranslateY }],
  };
  const pageDotsReturnStyle = {
    opacity: homeReturnAnim,
    transform: [{ translateY: missionReturnTranslateY }],
  };

  return (
    <View style={styles.safe}>
      <Animated.Image source={HOME_BG} style={[styles.bg, backgroundParallaxStyle]} resizeMode="cover" />
      <OckiFigmaStage>
        <View style={styles.topSlot}>
          <OckiTopStatusBar />
        </View>

        <View style={styles.deck} {...panResponder.panHandlers}>
          <Animated.Image source={DECO_BALLOONS} style={[styles.balloons, decorParallaxStyle]} resizeMode="contain" />
          <Animated.Image
            source={DECO_BALLOONS}
            style={[styles.flyingBalloon, flyingBalloonStyle]}
            resizeMode="contain"
          />
          <Animated.Image source={DECO_SIGNPOST} style={[styles.signpost, decorParallaxStyle]} resizeMode="contain" />
          <Animated.Image source={DECO_GRASS} style={[styles.grass, decorParallaxStyle]} resizeMode="contain" />
          {activeMission ? (
            <Animated.View style={[styles.cardMotion, cardReturnStyle]}>
              <TaskCardFrame />
              {paperTransition && outgoingMission && outgoingPaperStyle ? (
                <Animated.View pointerEvents="none" style={[styles.paperLayer, outgoingPaperStyle]}>
                  <TaskPaperFace
                    mission={outgoingMission}
                    compact={compact}
                    ctaState={ctaStateForMission(outgoingMission)}
                    showCompletionStamp={completionStampVisibleTaskIds.includes(outgoingMission.task.task_id)}
                    onStart={() => undefined}
                    onRewardInfo={() => undefined}
                    onCountdownInfo={() => undefined}
                    onCompletionStampDone={markCompletionStampSeen}
                  />
                </Animated.View>
              ) : null}
              {paperTransition && incomingMission && incomingPaperStyle ? (
                <Animated.View pointerEvents="none" style={[styles.paperLayer, incomingPaperStyle]}>
                  <TaskPaperFace
                    mission={incomingMission}
                    compact={compact}
                    ctaState={ctaStateForMission(incomingMission)}
                    showCompletionStamp={completionStampVisibleTaskIds.includes(incomingMission.task.task_id)}
                    onStart={() => undefined}
                    onRewardInfo={() => undefined}
                    onCountdownInfo={() => undefined}
                    onCompletionStampDone={markCompletionStampSeen}
                  />
                </Animated.View>
              ) : null}
              {!paperTransition ? (
                <View style={styles.paperLayer}>
                  <TaskPaperFace
                    mission={activeMission}
                    compact={compact}
                    ctaState={ctaStateForMission(activeMission)}
                    showCompletionStamp={completionStampVisibleTaskIds.includes(activeMission.task.task_id)}
                    onStart={() => startMission(activeMission)}
                    onRewardInfo={() => openHomeTip('reward')}
                    onCountdownInfo={() => openHomeTip('countdown')}
                    onCompletionStampDone={markCompletionStampSeen}
                  />
                </View>
              ) : null}
            </Animated.View>
          ) : null}
          <Animated.View style={[styles.pageDots, pageDotsReturnStyle]}>
            {missions.map((mission, index) => (
              <Pressable
                key={mission.task.task_id}
                onPress={() => goToMission(index)}
                style={styles.pageDotHit}
                accessibilityRole="button"
                accessibilityLabel={`切换到第 ${index + 1} 个委托`}>
                <Image
                  source={index === displayIndex ? PAGER_ACTIVE : PAGER_IDLE}
                  style={styles.pageDot}
                  resizeMode="contain"
                />
              </Pressable>
            ))}
          </Animated.View>
          {activeMission && shouldShowFeedback && feedbackVisible ? (
            <Animated.View style={[styles.npcFeedbackMotion, feedbackMotionStyle]}>
                <NpcFeedbackBar
                  mission={activeMission}
                  liked={feedbackLiked}
                onPressBody={dismissFeedback}
                  onPressButton={dismissFeedback}
                />
            </Animated.View>
          ) : null}
        </View>
      </OckiFigmaStage>

      <Modal transparent visible={homeTipKind !== null} animationType="fade" onRequestClose={closeHomeTip}>
        <Pressable style={styles.modalScrim} onPress={closeHomeTip}>
          <View style={styles.tipCard}>
            <Text style={styles.tipTitle}>{homeTipCopy.title}</Text>
            <Text style={styles.tipBody}>{homeTipCopy.body}</Text>
          </View>
        </Pressable>
      </Modal>
      <TaskLaunchTransition active={!!launchMission} onCovered={enterLaunchMission} />
      <TaskRouteFadeIn active={taskReturn === '1'} delayMs={0} durationMs={760} />
    </View>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#79C9F3',
    overflow: 'hidden',
  },
  bg: {
    position: 'absolute',
    left: '-4%',
    top: '-2%',
    width: '108%',
    height: '104%',
  },
  topSlot: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    height: 120,
    zIndex: 10,
  },
  deck: {
    ...StyleSheet.absoluteFillObject,
    position: 'relative',
  },
  cardMotion: {
    position: 'absolute',
    left: PAPER_STACK_NODE.x - 5,
    top: PAPER_STACK_NODE.y,
    width: PAPER_STACK_NODE.width,
    height: PAPER_STACK_NODE.height,
    zIndex: 3,
  },
  paperLayer: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 4,
  },
  balloons: {
    position: 'absolute',
    left: BALLOONS_NODE.x,
    top: BALLOONS_NODE.y,
    width: BALLOONS_NODE.width,
    height: BALLOONS_NODE.height,
    opacity: 0.92,
    zIndex: 1,
  },
  flyingBalloon: {
    position: 'absolute',
    width: FLYING_BALLOON_SIZE.width,
    height: FLYING_BALLOON_SIZE.height,
    zIndex: 2,
  },
  signpost: {
    position: 'absolute',
    left: SIGNPOST_NODE.x,
    top: SIGNPOST_NODE.y,
    width: SIGNPOST_NODE.width,
    height: SIGNPOST_NODE.height,
    zIndex: 4,
  },
  grass: {
    position: 'absolute',
    left: GRASS_NODE.x,
    top: GRASS_NODE.y - 20,
    width: GRASS_NODE.width,
    height: GRASS_NODE.height,
    zIndex: 5,
  },
  pageDots: {
    position: 'absolute',
    left: 183,
    top: 696,
    flexDirection: 'row',
    zIndex: 6,
    gap: 6,
  },
  pageDotHit: {
    width: 9,
    height: 9,
  },
  pageDot: {
    width: 9,
    height: 9,
  },
  cardShell: {
    flex: 1,
    alignItems: 'center',
  },
  paperFace: {
    flex: 1,
    alignItems: 'center',
  },
  paperFrontImage: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: PAPER_STACK_NODE.width,
    height: PAPER_STACK_NODE.height,
    zIndex: 1,
  },
  paperImage: {
    position: 'absolute',
    left: -18,
    top: -16,
    width: PAPER_STACK_NODE.width + 36,
    height: PAPER_STACK_NODE.height + 36,
  },
  outlinedTextLayer: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
  paperclipDecor: {
    position: 'absolute',
    left: PAPERCLIP_NODE.x,
    top: PAPERCLIP_NODE.y,
    width: PAPERCLIP_NODE.width,
    height: PAPERCLIP_NODE.height,
    zIndex: 5,
    transform: [{ rotate: '6deg' }],
  },
  starDecor: {
    position: 'absolute',
    left: SIDE_STAR_NODE.x,
    top: SIDE_STAR_NODE.y,
    width: SIDE_STAR_NODE.width,
    height: SIDE_STAR_NODE.height,
    zIndex: 5,
  },
  ribbonImage: {
    position: 'absolute',
    left: RIBBON_NODE.x - 8,
    top: RIBBON_NODE.y,
    width: RIBBON_NODE.width,
    height: RIBBON_NODE.height,
    zIndex: 4,
  },
  ribbonTextRow: {
    position: 'absolute',
    left: RIBBON_NODE.x + 32,
    top: RIBBON_NODE.y + 8,
    width: 92,
    height: 24,
    zIndex: 5,
    transform: [{ rotate: '0deg' }],
  },
  ribbonText: {
    color: '#FFFFFF',
    fontFamily: OckiFontFamily.cartoon,
    fontSize: 16,
    lineHeight: 23,
    fontWeight: '900',
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  ribbonTextCompact: {
    fontSize: 16,
    lineHeight: 23,
  },
  publisherSceneRow: {
    position: 'absolute',
    left: PUBLISHER_CARD_NODE.x,
    top: SCENE_PHOTO_NODE.y,
    width: 292,
    height: 231,
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 4,
  },
  publisherSceneRowCompact: {
    top: 58,
    height: 170,
  },
  publisherColumn: {
    width: PUBLISHER_CARD_NODE.width,
    alignItems: 'center',
    paddingTop: AVATAR_RING_NODE.y - SCENE_PHOTO_NODE.y,
    transform: [{ translateY: -10 }],
  },
  publisherAvatarWrap: {
    width: AVATAR_RING_NODE.width,
    height: AVATAR_RING_NODE.height,
    alignItems: 'center',
    justifyContent: 'center',
  },
  publisherAvatarRing: {
    position: 'absolute',
    width: '100%',
    height: '100%',
  },
  publisherAvatar: {
    width: 95,
    height: 95,
    borderRadius: 48,
    transform: [{ translateY: 2 }],
  },
  publisherCard: {
    marginTop: PUBLISHER_CARD_NODE.y - AVATAR_RING_NODE.y - AVATAR_RING_NODE.height,
    width: PUBLISHER_CARD_NODE.width,
    height: PUBLISHER_CARD_NODE.height,
    paddingHorizontal: 4,
  },
  publisherLine: {
    position: 'absolute',
    left: 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    gap: 2,
    overflow: 'hidden',
    width: PUBLISHER_CARD_NODE.width - 8,
    height: 15,
  },
  publisherNameLine: {
    top: IS_ANDROID ? 9 : 10,
  },
  publisherRoleLine: {
    top: IS_ANDROID ? 28 : 29,
  },
  publisherLabel: {
    width: 38,
    fontFamily: OckiFontFamily.cartoon,
    fontSize: PUBLISHER_TEXT_SIZE,
    lineHeight: PUBLISHER_TEXT_LINE_HEIGHT,
    fontWeight: '900',
    color: '#4A2714',
    includeFontPadding: false,
    letterSpacing: 0,
    flexShrink: 0,
    textAlign: 'left',
    textAlignVertical: 'center',
    height: 15,
  },
  publisherValue: {
    width: 68,
    flexShrink: 1,
    fontFamily: OckiFontFamily.cartoon,
    fontSize: PUBLISHER_TEXT_SIZE,
    lineHeight: PUBLISHER_TEXT_LINE_HEIGHT,
    fontWeight: '900',
    color: '#4A2714',
    includeFontPadding: false,
    letterSpacing: 0,
    textAlign: 'right',
    textAlignVertical: 'center',
    height: 15,
  },
  sceneColumn: {
    position: 'absolute',
    left: SCENE_PHOTO_NODE.x - PUBLISHER_CARD_NODE.x,
    top: 0,
    width: SCENE_PHOTO_NODE.width,
    height: 200,
  },
  scenePhoto: {
    width: SCENE_PHOTO_NODE.width,
    height: SCENE_PHOTO_NODE.height,
    marginTop: 0,
    transform: [{ rotate: '-2deg' }],
  },
  regionTag: {
    position: 'absolute',
    left: REGION_TAG_NODE.x - SCENE_PHOTO_NODE.x,
    top: REGION_TAG_NODE.y - SCENE_PHOTO_NODE.y,
    width: REGION_TAG_NODE.width,
    height: REGION_TAG_NODE.height,
    overflow: 'hidden',
    transform: [{ rotate: '5deg' }],
  },
  regionTagTextWrap: {
    position: 'absolute',
    left: 42,
    top: REGION_LABEL_TOP,
    width: 82,
    height: 33,
  },
  regionTagText: {
    color: '#FFFFFF',
    fontFamily: OckiFontFamily.cartoon,
    fontSize: 16,
    lineHeight: 21,
    fontWeight: '900',
    textAlign: 'center',
    includeFontPadding: false,
    letterSpacing: 0.5,
  },
  titleBlock: {
    position: 'absolute',
    left: 18,
    top: 224,
    width: 290,
    alignItems: 'center',
    zIndex: 4,
  },
  title: {
    color: '#2A1207',
    fontFamily: OckiFontFamily.cartoon,
    fontSize: 35,
    lineHeight: 49,
    fontWeight: '900',
    letterSpacing: 0.3,
    textAlign: 'center',
    includeFontPadding: false,
  },
  titleCompact: {
    fontSize: 35,
    lineHeight: 49,
  },
  titleUnderline: {
    width: TITLE_UNDERLINE_NODE.width,
    height: TITLE_UNDERLINE_NODE.height,
    marginTop: 0,
    marginBottom: 5,
  },
  objectiveBlock: {
    width: 260,
    alignItems: 'center',
  },
  objective: {
    color: '#4A2714',
    fontFamily: OckiFontFamily.cartoon,
    fontSize: 18,
    lineHeight: 28,
    fontWeight: '900',
    textAlign: 'center',
    includeFontPadding: false,
    letterSpacing: 0.45,
  },
  objectiveCompact: {
    fontSize: 18,
    lineHeight: 28,
  },
  rewardPressable: {
    position: 'absolute',
    left: REWARD_PANEL_NODE.x,
    top: REWARD_PANEL_NODE.y,
    width: REWARD_PANEL_NODE.width,
    height: REWARD_PANEL_NODE.height,
    zIndex: 4,
    justifyContent: 'center',
  },
  rewardCountdownHit: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: 122,
    height: '100%',
  },
  rewardPointsHit: {
    position: 'absolute',
    right: 0,
    top: 0,
    width: 124,
    height: '100%',
  },
  rewardPanel: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  rewardLeft: {
    position: 'absolute',
    left: 8,
    top: 17,
    width: 106,
    height: 25,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    gap: 6,
  },
  rewardRight: {
    position: 'absolute',
    left: 129,
    top: 15,
    width: 106,
    height: 25,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    gap: 3,
  },
  rewardClock: {
    width: REWARD_CLOCK_NODE.width,
    height: REWARD_CLOCK_NODE.height,
  },
  rewardTime: {
    color: '#4D3320',
    fontFamily: OckiFontFamily.uiBold,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '900',
    letterSpacing: 0.25,
  },
  rewardShield: {
    width: REWARD_SHIELD_NODE.width,
    height: REWARD_SHIELD_NODE.height,
  },
  rewardXp: {
    color: '#E96822',
    fontFamily: OckiFontFamily.uiBold,
    fontSize: 20,
    lineHeight: 27,
    fontWeight: '900',
    letterSpacing: 0.25,
  },
  rewardExp: {
    color: '#4D3320',
    fontFamily: OckiFontFamily.uiBold,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '900',
    letterSpacing: 0.35,
  },
  startPressable: {
    position: 'absolute',
    left: START_BUTTON_NODE.x,
    top: START_BUTTON_NODE.y,
    width: START_BUTTON_NODE.width,
    height: START_BUTTON_NODE.height,
    zIndex: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  startButtonHit: {
    width: '100%',
    height: '100%',
  },
  startButtonImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  startButtonTextWrap: {
    position: 'absolute',
    left: 27,
    top: 15,
    width: 122,
    height: 36,
  },
  startButtonTextWrapCentered: {
    left: 0,
    width: START_BUTTON_NODE.width,
  },
  startButtonText: {
    color: '#FFFFFF',
    fontFamily: OckiFontFamily.cartoon,
    fontSize: 24,
    lineHeight: 37,
    fontWeight: '900',
    letterSpacing: 2.3,
    textAlign: 'center',
  },
  startButtonTextCompleted: {
    color: '#FBE7C3',
  },
  energyCost: {
    position: 'absolute',
    left: START_ENERGY_NODE.x,
    top: START_ENERGY_NODE.y,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  energyCostIcon: {
    width: START_ENERGY_NODE.width,
    height: START_ENERGY_NODE.height,
  },
  energyCostText: {
    color: '#4B3118',
    fontFamily: OckiFontFamily.uiBold,
    fontSize: 18,
    lineHeight: 27,
    fontWeight: '900',
    letterSpacing: 0.25,
  },
  npcFeedbackWrap: {
    position: 'absolute',
    left: NPC_FEEDBACK_NODE.x,
    top: NPC_FEEDBACK_NODE.y,
    width: NPC_FEEDBACK_NODE.width,
    height: NPC_FEEDBACK_NODE.height,
    zIndex: 12,
  },
  completionStamp: {
    position: 'absolute',
    left: 86,
    top: 258,
    width: 118,
    height: 54,
    borderRadius: 10,
    borderWidth: 4,
    borderColor: '#D6472C',
    backgroundColor: 'rgba(255,248,232,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 18,
  },
  completionStampText: {
    color: '#D6472C',
    fontFamily: OckiFontFamily.cartoon,
    fontSize: 22,
    lineHeight: 30,
    fontWeight: '900',
    includeFontPadding: false,
    letterSpacing: 0,
  },
  npcFeedbackMotion: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: '100%',
    height: '100%',
    zIndex: 12,
  },
  npcFeedbackBodyHit: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: NPC_FEEDBACK_NODE.width,
    height: NPC_FEEDBACK_NODE.height,
  },
  npcFeedbackCard: {
    position: 'absolute',
    left: NPC_FEEDBACK_CARD_NODE.x,
    top: NPC_FEEDBACK_CARD_NODE.y,
    width: NPC_FEEDBACK_CARD_NODE.width,
    height: NPC_FEEDBACK_CARD_NODE.height,
  },
  npcFeedbackAvatar: {
    position: 'absolute',
    left: 7,
    top: 9,
    width: 54,
    height: 54,
    borderRadius: 27,
  },
  npcFeedbackText: {
    position: 'absolute',
    left: 72,
    top: 22,
    width: 190,
    color: '#2E170A',
    fontFamily: OckiFontFamily.uiBold,
    fontSize: 15,
    lineHeight: 26,
    fontWeight: '900',
    includeFontPadding: false,
  },
  npcFeedbackButtonHit: {
    position: 'absolute',
    left: NPC_FEEDBACK_BUTTON_NODE.x,
    top: NPC_FEEDBACK_BUTTON_NODE.y,
    width: NPC_FEEDBACK_BUTTON_NODE.width,
    height: NPC_FEEDBACK_BUTTON_NODE.height,
  },
  npcFeedbackButton: {
    width: '100%',
    height: '100%',
  },
  npcFeedbackButtonLiked: {
    opacity: 0.42,
  },
  modalScrim: {
    flex: 1,
    backgroundColor: 'rgba(24,27,52,0.28)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 18,
  },
  tipCard: {
    width: 229,
    maxWidth: '68%',
    borderRadius: 13,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFF8E8',
    paddingHorizontal: 11,
    paddingVertical: 10,
    gap: 5,
  },
  tipTitle: {
    fontFamily: OckiFontFamily.uiBold,
    fontSize: 12,
    lineHeight: 17,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
    includeFontPadding: false,
  },
  tipBody: {
    fontFamily: OckiFontFamily.uiBold,
    fontSize: 10.5,
    lineHeight: 15,
    fontWeight: '800',
    color: '#5D3A24',
    includeFontPadding: false,
  },
});
