import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  ImageBackground,
  type ImageSourcePropType,
  Modal,
  PanResponder,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MotionPressable } from '@/components/ui/OckiMotion';
import { OckiTopStatusBar } from '@/components/ui/OckiTopStatusBar';
import { OckiTheme } from '@/constants/OckiTheme';
import { playUiTap } from '@/lib/audio/uiFeedback';
import { getRegionsConfig } from '@/lib/config/appConfig';
import type { TaskDefinition } from '@/lib/course/types';
import { getTaskByIdOrFallback } from '@/lib/data/tasks/registry';
import { homeLayoutNode, relativeToHomeNode } from '@/lib/home/homeLayout';
import type { RailSlot } from '@/lib/tasks/distribution';
import { useEnergyStore } from '@/lib/stores/energyStore';
import { useUserStore } from '@/lib/stores/userStore';

const HOME_BG = require('../../../assets/images/home/home-background.png');
const PAPER_STACK = require('../../../assets/images/home/mission-paper-stack.png');
const PAPER_FRONT = require('../../../assets/images/home/mission-paper-front.png');
const RIBBON_MAIN = require('../../../assets/images/home/mission-ribbon-main.png');
const SCENE_PHOTO = require('../../../assets/images/home/mission-scene-photo.png');
const REGION_TAG = require('../../../assets/images/home/mission-region-tag.png');
const REWARD_PANEL = require('../../../assets/images/home/mission-reward-panel.png');
const START_BUTTON = require('../../../assets/images/home/mission-start-button.png');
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

const TOP_BAR_FRAME_NODE = homeLayoutNode('home.top-bar-frame');
const PAPER_STACK_NODE = homeLayoutNode('home.paper-stack');
const PAPER_FRONT_NODE = relativeToHomeNode('home.paper-front', 'home.paper-stack');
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

type HomeMission = {
  task: TaskDefinition;
  role: 'main' | 'sub';
  typeLabel: string;
  publisherName: string;
  publisherRole: string;
  publisherAvatar: ImageSourcePropType;
  energyCost: number;
  rewardXp: number;
  remainingLabel: string;
  regionName: string;
};

type PaperTransition = {
  fromIndex: number;
  toIndex: number;
  direction: 'up' | 'down';
};

const NPC_AVATARS: Record<string, ImageSourcePropType> = {
  npc_yaya: YAYA_AVATAR,
  npc_ahe: AHE_AVATAR,
  npc_guoguo: GUOGUO_AVATAR,
  npc_milo: MILO_AVATAR,
  npc_maimai: MAIMAI_AVATAR,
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
  if (task.task_variant_type === 'mainline') return 80;
  if (task.task_variant_type === 'daily') return 30;
  return 40;
}

function remainingLabel(task: TaskDefinition) {
  if (task.countdown_hours && task.countdown_hours <= 24) return `${task.countdown_hours}:00:00`;
  return task.task_variant_type === 'mainline' ? '剩余2天' : '剩余1天';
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
    return '制作宠物定位AI模型，找到走失的宠物！';
  }
  if (task.task_id.includes('water')) return '整理水源线索，训练可靠的检查助手！';
  if (task.task_id.includes('leaf') || task.task_id.includes('orchard')) {
    return '筛选叶片样本，帮助农场训练AI医生！';
  }
  return '完成一个AI小工具，解决这次委托！';
}

function TaskCardFrame() {
  return (
    <View style={styles.cardShell} pointerEvents="none">
      <Image source={PAPER_STACK} style={styles.paperImage} resizeMode="stretch" />
    </View>
  );
}

function TaskPaperFace({
  mission,
  compact,
  onStart,
  onRewardInfo,
}: {
  mission: HomeMission;
  compact: boolean;
  onStart: () => void;
  onRewardInfo: () => void;
}) {
  return (
    <View style={styles.paperFace}>
      <Image source={PAPER_FRONT} style={styles.paperFrontImage} resizeMode="stretch" />
      <Image source={DECOR_PAPERCLIP} style={styles.paperclipDecor} resizeMode="contain" />
      <Image source={DECOR_SMALL_STAR} style={styles.starDecor} resizeMode="contain" />
      <Image source={RIBBON_MAIN} style={styles.ribbonImage} resizeMode="contain" />
      <View style={styles.ribbonTextRow}>
        <Ionicons name="star" size={compact ? 18 : 21} color="#FFE36E" />
        <Text style={[styles.ribbonText, compact && styles.ribbonTextCompact]}>{mission.typeLabel}</Text>
      </View>

      <View style={[styles.publisherSceneRow, compact && styles.publisherSceneRowCompact]}>
        <View style={styles.publisherColumn}>
          <View style={styles.publisherAvatarWrap}>
            <Image source={AVATAR_RING} style={styles.publisherAvatarRing} resizeMode="contain" />
            <Image source={mission.publisherAvatar} style={styles.publisherAvatar} resizeMode="cover" />
          </View>
          <ImageBackground source={PUBLISHER_CARD} resizeMode="stretch" style={styles.publisherCard}>
            <View style={styles.publisherLine}>
              <Text style={styles.publisherLabel}>发布人</Text>
              <Text style={styles.publisherValue}>{mission.publisherName}</Text>
            </View>
            <View style={styles.publisherLine}>
              <Text style={styles.publisherLabel}>职务</Text>
              <Text style={styles.publisherValue}>{mission.publisherRole}</Text>
            </View>
          </ImageBackground>
        </View>

        <View style={styles.sceneColumn}>
          <Image source={SCENE_PHOTO} style={styles.scenePhoto} resizeMode="contain" />
          <ImageBackground source={REGION_TAG} resizeMode="stretch" style={styles.regionTag}>
            <Ionicons name="location" size={18} color="#FFFFFF" />
            <Text style={styles.regionTagText}>{mission.regionName}</Text>
          </ImageBackground>
        </View>
      </View>

      <View style={styles.titleBlock}>
        <Text style={[styles.title, compact && styles.titleCompact]} numberOfLines={2}>
          {mission.task.title}
        </Text>
        <Image source={TITLE_UNDERLINE} style={styles.titleUnderline} resizeMode="stretch" />
        <Text style={[styles.objective, compact && styles.objectiveCompact]} numberOfLines={2}>
          {objectiveText(mission.task)}
        </Text>
      </View>

      <Pressable style={styles.rewardPressable} onPress={onRewardInfo}>
        <Image source={REWARD_PANEL} style={styles.rewardPanel} resizeMode="stretch" />
        <View style={styles.rewardLeft}>
          <Image source={CLOCK_ICON} style={styles.rewardClock} resizeMode="contain" />
          <Text style={styles.rewardTime}>{mission.remainingLabel}</Text>
        </View>
        <View style={styles.rewardRight}>
          <Image source={SHIELD_ICON} style={styles.rewardShield} resizeMode="contain" />
          <Text style={styles.rewardXp}>+{mission.rewardXp}</Text>
          <Text style={styles.rewardExp}>EXP</Text>
        </View>
      </Pressable>

      <MotionPressable style={styles.startPressable} onPressIn={() => void playUiTap()} onPress={onStart}>
        <Image source={START_BUTTON} style={styles.startButtonImage} resizeMode="stretch" />
        <Text style={styles.startButtonText}>开始委托</Text>
        <View style={styles.energyCost}>
          <Image source={ENERGY_ICON} style={styles.energyCostIcon} resizeMode="contain" />
          <Text style={styles.energyCostText}>{mission.energyCost}</Text>
        </View>
      </MotionPressable>
    </View>
  );
}

export default function HomeTab() {
  const router = useRouter();
  const { height } = useWindowDimensions();
  const compact = height < 760;
  const tickRecovery = useEnergyStore((s) => s.tickRecovery);
  const spendForTask = useEnergyStore((s) => s.spendForTask);
  const ensureDailyBundle = useUserStore((s) => s.ensureDailyBundle);
  const syncStructuredTaskRail = useUserStore((s) => s.syncStructuredTaskRail);
  const syncStreakForCalendarDay = useUserStore((s) => s.syncStreakForCalendarDay);
  const taskRailSlots = useUserStore((s) => s.taskRailSlots);
  const [rewardVisible, setRewardVisible] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [paperTransition, setPaperTransition] = useState<PaperTransition | null>(null);
  const paperAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    tickRecovery();
    ensureDailyBundle();
    syncStructuredTaskRail();
    syncStreakForCalendarDay();
  }, [ensureDailyBundle, syncStreakForCalendarDay, syncStructuredTaskRail, tickRecovery]);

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
    const sourceSlots: Pick<RailSlot, 'task_id' | 'slot_kind'>[] = [
      ...taskRailSlots,
      ...FALLBACK_TASK_IDS.map((task_id) => ({
        task_id,
        slot_kind: task_id === 'task_main_lost_pet_basic' ? ('mainline' as const) : ('daily' as const),
      })),
    ];

    return sourceSlots
      .filter((slot) => {
        if (seen.has(slot.task_id)) return false;
        seen.add(slot.task_id);
        return true;
      })
      .slice(0, 3)
      .map((slot) => {
        const task = getTaskByIdOrFallback(slot.task_id);
        const publisher = buildPublisher(task);
        return {
          task,
          role: slot.slot_kind === 'mainline' ? 'main' : 'sub',
          typeLabel: taskTypeLabel(task),
          publisherName: publisher.name,
          publisherRole: publisher.role,
          publisherAvatar: publisher.avatar,
          energyCost: energyCostForTask(task),
          rewardXp: rewardXpForTask(task),
          remainingLabel: remainingLabel(task),
          regionName: regionNameMap[task.region_id] ?? '奥奇城镇',
        };
      });
  }, [regionNameMap, taskRailSlots]);

  const startMission = (mission: HomeMission) => {
    if (!spendForTask(mission.energyCost)) {
      router.push('/energy-low');
      return;
    }
    router.push({
      pathname: '/demo-task',
      params: {
        taskId: mission.task.task_id,
        role: mission.role,
      },
    });
  };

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
      duration: 220,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (!finished) return;
      setActiveIndex(normalized);
      setPaperTransition(null);
      paperAnim.setValue(0);
    });
  }, [activeIndex, missions.length, paperAnim, paperTransition, resolveDirection]);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, gesture) =>
          Math.abs(gesture.dy) > 12 && Math.abs(gesture.dy) > Math.abs(gesture.dx) * 1.15,
        onPanResponderRelease: (_, gesture) => {
          if (paperTransition) return;
          if (gesture.dy < -42) goToMission(activeIndex + 1, 'up');
          if (gesture.dy > 42) goToMission(activeIndex - 1, 'down');
        },
      }),
    [activeIndex, goToMission, paperTransition]
  );

  useEffect(() => {
    if (activeIndex > missions.length - 1) setActiveIndex(0);
  }, [activeIndex, missions.length]);

  const activeMission = missions[activeIndex] ?? missions[0];
  const displayIndex = paperTransition?.toIndex ?? activeIndex;
  const transitionDirectionSign = paperTransition?.direction === 'down' ? 1 : -1;
  const outgoingMission = paperTransition ? missions[paperTransition.fromIndex] : null;
  const incomingMission = paperTransition ? missions[paperTransition.toIndex] : null;
  const outgoingPaperStyle = paperTransition
    ? {
        opacity: paperAnim.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }),
        transform: [
          {
            translateY: paperAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [0, transitionDirectionSign * 74],
            }),
          },
        ],
      }
    : null;
  const incomingPaperStyle = paperTransition
    ? {
        opacity: paperAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 1] }),
        transform: [
          {
            translateY: paperAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [-transitionDirectionSign * 74, 0],
            }),
          },
        ],
      }
    : null;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <Image source={HOME_BG} style={styles.bg} resizeMode="cover" blurRadius={3} />
      <View style={styles.bgWash} />
      <View style={styles.topSlot}>
        <OckiTopStatusBar />
      </View>

      <View style={styles.deck} {...panResponder.panHandlers}>
        <Image source={DECO_BALLOONS} style={styles.balloons} resizeMode="contain" />
        <Image source={DECO_SIGNPOST} style={styles.signpost} resizeMode="contain" />
        <Image source={DECO_GRASS} style={styles.grass} resizeMode="contain" />
        {activeMission ? (
          <View style={styles.cardMotion}>
            <TaskCardFrame />
            {paperTransition && outgoingMission && outgoingPaperStyle ? (
              <Animated.View pointerEvents="none" style={[styles.paperLayer, outgoingPaperStyle]}>
                <TaskPaperFace
                  mission={outgoingMission}
                  compact={compact}
                  onStart={() => undefined}
                  onRewardInfo={() => undefined}
                />
              </Animated.View>
            ) : null}
            {paperTransition && incomingMission && incomingPaperStyle ? (
              <Animated.View pointerEvents="none" style={[styles.paperLayer, incomingPaperStyle]}>
                <TaskPaperFace
                  mission={incomingMission}
                  compact={compact}
                  onStart={() => undefined}
                  onRewardInfo={() => undefined}
                />
              </Animated.View>
            ) : null}
            {!paperTransition ? (
              <View style={styles.paperLayer}>
                <TaskPaperFace
                  mission={activeMission}
                  compact={compact}
                  onStart={() => startMission(activeMission)}
                  onRewardInfo={() => setRewardVisible(true)}
                />
              </View>
            ) : null}
          </View>
        ) : null}
        <View style={styles.pageDots}>
          {missions.map((mission, index) => (
            <Pressable
              key={mission.task.task_id}
              onPress={() => goToMission(index)}
              style={[styles.pageDot, index === displayIndex && styles.pageDotActive]}
              accessibilityRole="button"
              accessibilityLabel={`切换到第 ${index + 1} 个委托`}
            />
          ))}
        </View>
      </View>

      <Modal transparent visible={rewardVisible} animationType="fade" onRequestClose={() => setRewardVisible(false)}>
        <Pressable style={styles.modalScrim} onPress={() => setRewardVisible(false)}>
          <View style={styles.tipCard}>
            <Text style={styles.tipTitle}>EXP 是什么？</Text>
            <Text style={styles.tipBody}>完成委托会获得 EXP。EXP 用来提升星级，星级满了以后就能提升段位。</Text>
          </View>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#79C9F3',
    overflow: 'hidden',
  },
  bg: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  bgWash: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  topSlot: {
    paddingHorizontal: 0,
    paddingTop: TOP_BAR_FRAME_NODE.y,
    zIndex: 10,
  },
  deck: {
    flex: 1,
    position: 'relative',
    paddingHorizontal: 0,
    paddingBottom: 0,
  },
  cardMotion: {
    width: PAPER_STACK_NODE.width,
    height: PAPER_STACK_NODE.height,
    alignSelf: 'center',
    marginTop: PAPER_STACK_NODE.y - TOP_BAR_FRAME_NODE.y - TOP_BAR_FRAME_NODE.height,
    zIndex: 3,
  },
  paperLayer: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 4,
  },
  balloons: {
    position: 'absolute',
    left: BALLOONS_NODE.x,
    top: BALLOONS_NODE.y - TOP_BAR_FRAME_NODE.y - TOP_BAR_FRAME_NODE.height,
    width: BALLOONS_NODE.width,
    height: BALLOONS_NODE.height,
    opacity: 0.92,
    zIndex: 1,
  },
  signpost: {
    position: 'absolute',
    left: SIGNPOST_NODE.x,
    bottom: 852 - SIGNPOST_NODE.y - SIGNPOST_NODE.height - TOP_BAR_FRAME_NODE.y - TOP_BAR_FRAME_NODE.height,
    width: SIGNPOST_NODE.width,
    height: SIGNPOST_NODE.height,
    zIndex: 4,
  },
  grass: {
    position: 'absolute',
    left: GRASS_NODE.x,
    bottom: 852 - GRASS_NODE.y - GRASS_NODE.height - TOP_BAR_FRAME_NODE.y - TOP_BAR_FRAME_NODE.height,
    width: GRASS_NODE.width,
    height: GRASS_NODE.height,
    zIndex: 2,
  },
  pageDots: {
    position: 'absolute',
    right: 10,
    top: 294,
    zIndex: 6,
    gap: 8,
  },
  pageDot: {
    width: 9,
    height: 9,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: '#2D3156',
    backgroundColor: '#FFF8E8',
  },
  pageDotActive: {
    height: 22,
    backgroundColor: '#FFC222',
  },
  cardShell: {
    flex: 1,
    alignItems: 'center',
  },
  paperFace: {
    flex: 1,
    alignItems: 'center',
  },
  paperImage: {
    position: 'absolute',
    width: '100%',
    height: '100%',
  },
  paperFrontImage: {
    position: 'absolute',
    left: PAPER_FRONT_NODE.x,
    top: PAPER_FRONT_NODE.y,
    width: PAPER_FRONT_NODE.width,
    height: PAPER_FRONT_NODE.height,
    zIndex: 1,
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
    left: RIBBON_NODE.x,
    top: RIBBON_NODE.y,
    width: RIBBON_NODE.width,
    height: RIBBON_NODE.height,
    zIndex: 4,
  },
  ribbonTextRow: {
    position: 'absolute',
    left: RIBBON_NODE.x + 23,
    top: RIBBON_NODE.y + 9,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    zIndex: 5,
  },
  ribbonText: {
    color: '#FFFFFF',
    fontSize: 20,
    lineHeight: 24,
    fontWeight: '900',
  },
  ribbonTextCompact: {
    fontSize: 19,
    lineHeight: 23,
  },
  publisherSceneRow: {
    position: 'absolute',
    left: PUBLISHER_CARD_NODE.x - PAPER_STACK_NODE.x,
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
    width: 83,
    height: 83,
    borderRadius: 42,
  },
  publisherCard: {
    marginTop: PUBLISHER_CARD_NODE.y - AVATAR_RING_NODE.y - AVATAR_RING_NODE.height,
    width: PUBLISHER_CARD_NODE.width,
    height: PUBLISHER_CARD_NODE.height,
    justifyContent: 'center',
    paddingHorizontal: 12,
    gap: 2,
  },
  publisherLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  publisherLabel: {
    fontSize: 12,
    lineHeight: 14,
    fontWeight: '900',
    color: '#5C3C25',
  },
  publisherValue: {
    flexShrink: 1,
    fontSize: 13,
    lineHeight: 15,
    fontWeight: '900',
    color: '#E5672B',
  },
  sceneColumn: {
    flex: 1,
    height: '100%',
    justifyContent: 'flex-start',
    alignItems: 'center',
  },
  scenePhoto: {
    width: SCENE_PHOTO_NODE.width,
    height: SCENE_PHOTO_NODE.height,
    marginTop: 0,
    transform: [{ rotate: '-2deg' }],
  },
  regionTag: {
    position: 'absolute',
    right: PUBLISHER_CARD_NODE.x + 309 - REGION_TAG_NODE.x - REGION_TAG_NODE.width,
    top: REGION_TAG_NODE.y - SCENE_PHOTO_NODE.y,
    width: REGION_TAG_NODE.width,
    height: REGION_TAG_NODE.height,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  regionTagText: {
    color: '#FFFFFF',
    fontSize: 16,
    lineHeight: 20,
    fontWeight: '900',
  },
  titleBlock: {
    position: 'absolute',
    left: 52,
    top: 275,
    width: 290,
    alignItems: 'center',
    zIndex: 4,
  },
  title: {
    color: '#3B241A',
    fontSize: 42,
    lineHeight: 49,
    fontWeight: '900',
    textAlign: 'center',
  },
  titleCompact: {
    fontSize: 36,
    lineHeight: 42,
  },
  titleUnderline: {
    width: TITLE_UNDERLINE_NODE.width,
    height: TITLE_UNDERLINE_NODE.height,
    marginTop: 0,
    marginBottom: 11,
  },
  objective: {
    color: '#5D3A24',
    fontSize: 19,
    lineHeight: 29,
    fontWeight: '900',
    textAlign: 'center',
  },
  objectiveCompact: {
    fontSize: 15,
    lineHeight: 21,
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
  rewardPanel: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  rewardLeft: {
    position: 'absolute',
    left: 14,
    top: 0,
    bottom: 0,
    width: '43%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  rewardRight: {
    position: 'absolute',
    right: 8,
    top: 0,
    bottom: 0,
    width: '47%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  rewardClock: {
    width: REWARD_CLOCK_NODE.width,
    height: REWARD_CLOCK_NODE.height,
  },
  rewardTime: {
    color: '#4D3320',
    fontSize: 17,
    lineHeight: 21,
    fontWeight: '900',
  },
  rewardShield: {
    width: REWARD_SHIELD_NODE.width,
    height: REWARD_SHIELD_NODE.height,
  },
  rewardXp: {
    color: '#E96822',
    fontSize: 25,
    lineHeight: 30,
    fontWeight: '900',
  },
  rewardExp: {
    color: '#4D3320',
    fontSize: 16,
    lineHeight: 20,
    fontWeight: '900',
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
  startButtonImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  startButtonText: {
    color: '#FFFFFF',
    fontSize: 32,
    lineHeight: 38,
    fontWeight: '900',
    textShadowColor: '#7A4A12',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 0,
  },
  energyCost: {
    position: 'absolute',
    right: 24,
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
    fontSize: 21,
    lineHeight: 25,
    fontWeight: '900',
  },
  modalScrim: {
    flex: 1,
    backgroundColor: 'rgba(24,27,52,0.28)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  tipCard: {
    borderRadius: 22,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFF8E8',
    padding: 18,
    gap: 8,
  },
  tipTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  tipBody: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '800',
    color: '#5D3A24',
  },
});
