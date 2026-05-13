import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  ImageBackground,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import type { ReactNode } from 'react';

import { NpcDialoguePortrait } from '@/components/art/NpcDialoguePortrait';
import { playNpcVoiceIntent, stopNpcVoiceIntent } from '@/lib/audio/npcVoice';
import { playTaskDialogueVoice, stopTaskDialogueVoice } from '@/lib/audio/taskDialogueVoice';
import { playUiEvent } from '@/lib/audio/uiEvents';
import { consumeNpcGreetingOnce, type NpcDialogueScene } from '@/lib/npc/dialogueScene';
import { OckiFontFamily } from '@/lib/theme/typography';

const DESIGN_WIDTH = 393;
const DESIGN_HEIGHT = 610;

const PANEL_BG = require('../../assets/images/generated/task-exclusive/task_common/dialogue/dialogue-panel-bg.png');
const NPC_NAME_BG = require('../../assets/images/generated/task-exclusive/task_common/dialogue/dialogue-npc-name-bg.png');
const USER_NAME_BG = require('../../assets/images/generated/task-exclusive/task_common/dialogue/dialogue-user-name-bg.png');
const NEXT_BUTTON_BG = require('../../assets/images/generated/task-exclusive/task_common/dialogue/dialogue-next-button.png');
const GUIDE_ARROW = require('../../assets/images/generated/task-exclusive/task_common/dialogue/dialogue-guide-arrow.png');
const USER_PORTRAIT = require('../../assets/images/generated/common/user/user-avatar-default.png');

type Props = {
  onComplete?: () => void;
  scene: NpcDialogueScene | null;
  userNickname: string;
};

type PositionedGlyph = {
  char: string;
  globalIndex: number;
};

function buildDialogueGlyphs(text: string): PositionedGlyph[] {
  return Array.from(text.replace(/\s+/g, ' ').trim()).map((char, globalIndex) => ({
    char,
    globalIndex,
  }));
}

function PoppingGlyph({
  char,
  fontSize,
  lineHeight,
}: {
  char: string;
  fontSize: number;
  lineHeight: number;
}) {
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.4)).current;
  const translateY = useRef(new Animated.Value(4)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        duration: 72,
        easing: Easing.out(Easing.quad),
        toValue: 1,
        useNativeDriver: true,
      }),
      Animated.timing(scale, {
        duration: 92,
        easing: Easing.out(Easing.back(1.8)),
        toValue: 1,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        duration: 92,
        easing: Easing.out(Easing.quad),
        toValue: 0,
        useNativeDriver: true,
      }),
    ]).start();
  }, [opacity, scale, translateY]);

  return (
    <Animated.Text
      style={[
        styles.dialogueGlyph,
        {
          fontSize,
          height: lineHeight,
          lineHeight,
          opacity,
          transform: [{ translateY }, { scale }],
        },
      ]}>
      {char === ' ' ? '\u00A0' : char}
    </Animated.Text>
  );
}

function PopInImage({
  children,
  show,
  style,
}: {
  children: ReactNode;
  show: boolean;
  style: StyleProp<ViewStyle>;
}) {
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.75)).current;

  useEffect(() => {
    opacity.setValue(0);
    scale.setValue(0.75);
    if (!show) return;
    Animated.parallel([
      Animated.timing(opacity, {
        duration: 120,
        easing: Easing.out(Easing.quad),
        toValue: 1,
        useNativeDriver: true,
      }),
      Animated.timing(scale, {
        duration: 150,
        easing: Easing.out(Easing.back(1.7)),
        toValue: 1,
        useNativeDriver: true,
      }),
    ]).start();
  }, [opacity, scale, show]);

  if (!show) return null;
  return (
    <Animated.View style={[style, { opacity, transform: [{ scale }] }]}>
      {children}
    </Animated.View>
  );
}

function BouncingNextButton({
  onPress,
  show,
  style,
}: {
  onPress: () => void;
  show: boolean;
  style: StyleProp<ViewStyle>;
}) {
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.7)).current;

  useEffect(() => {
    opacity.setValue(0);
    scale.setValue(0.7);
    if (!show) return;
    Animated.parallel([
      Animated.timing(opacity, {
        duration: 80,
        easing: Easing.out(Easing.quad),
        toValue: 1,
        useNativeDriver: true,
      }),
      Animated.sequence([
        Animated.timing(scale, {
          duration: 120,
          easing: Easing.out(Easing.back(1.9)),
          toValue: 1.08,
          useNativeDriver: true,
        }),
        Animated.timing(scale, {
          duration: 70,
          easing: Easing.out(Easing.quad),
          toValue: 0.96,
          useNativeDriver: true,
        }),
        Animated.timing(scale, {
          duration: 95,
          easing: Easing.out(Easing.quad),
          toValue: 1.04,
          useNativeDriver: true,
        }),
        Animated.timing(scale, {
          duration: 75,
          easing: Easing.out(Easing.quad),
          toValue: 0.98,
          useNativeDriver: true,
        }),
        Animated.timing(scale, {
          duration: 80,
          easing: Easing.out(Easing.quad),
          toValue: 1,
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  }, [opacity, scale, show]);

  if (!show) return null;
  return (
    <Animated.View style={[style, { opacity, transform: [{ scale }] }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Next dialogue"
        onPress={onPress}
        style={styles.nextButtonPressable}>
        <Image source={NEXT_BUTTON_BG} resizeMode="contain" style={styles.nextButtonImage} />
        <View pointerEvents="none" style={styles.nextButtonTextLayer}>
          <Text style={styles.nextButtonText}>NEXT</Text>
        </View>
      </Pressable>
    </Animated.View>
  );
}

function resolveFontSize(text: string, scale: number) {
  if (text.length > 72) return Math.round(15 * scale);
  if (text.length > 58) return Math.round(17 * scale);
  if (text.length > 42) return Math.round(19 * scale);
  return Math.round(21 * scale);
}

export function TaskDialogueStage({ onComplete, scene, userNickname }: Props) {
  const [turnIndex, setTurnIndex] = useState(0);
  const [visibleCount, setVisibleCount] = useState(0);
  const [showArrow, setShowArrow] = useState(false);
  const [showNext, setShowNext] = useState(false);
  const entranceX = useRef(new Animated.Value(0)).current;
  const playedTurnIdsRef = useRef<Set<string>>(new Set());
  const { height, width } = useWindowDimensions();

  useEffect(() => {
    setTurnIndex(0);
  }, [scene?.sceneId]);

  const turnCount = scene?.turns.length ?? 0;
  const turn = scene?.turns[Math.min(turnIndex, Math.max(0, turnCount - 1))] ?? null;
  const glyphs = useMemo(() => buildDialogueGlyphs(turn?.text ?? ''), [turn?.text]);
  const glyphCount = glyphs.length;
  const completedText = glyphCount === 0 || visibleCount >= glyphCount;
  const scale = Math.min(1.1, Math.max(0.92, (Math.min(width, 430) - 8) / DESIGN_WIDTH));
  const bottomOffset = Math.max(64, Math.min(84, height * 0.038 + 40));
  const px = (value: number) => Math.round(value * scale);
  const fontSize = resolveFontSize(turn?.text ?? '', scale);
  const lineHeight = px(30);

  useEffect(() => {
    setVisibleCount(0);
    setShowArrow(false);
    setShowNext(false);
  }, [turn?.id]);

  useEffect(() => {
    if (!turn) return;
    entranceX.setValue(turn.speaker === 'player' ? -86 : 86);
    Animated.timing(entranceX, {
      duration: 320,
      easing: Easing.out(Easing.cubic),
      toValue: 0,
      useNativeDriver: true,
    }).start();
  }, [entranceX, turn]);

  useEffect(() => {
    if (!turn || visibleCount >= glyphCount) return;
    const timeout = setTimeout(() => {
      setVisibleCount((current) => Math.min(glyphCount, current + 1));
    }, 22);
    return () => clearTimeout(timeout);
  }, [glyphCount, turn, visibleCount]);

  useEffect(() => {
    if (!completedText) return;
    const arrowTimeout = setTimeout(() => setShowArrow(true), 90);
    const nextTimeout = setTimeout(() => setShowNext(true), 230);
    return () => {
      clearTimeout(arrowTimeout);
      clearTimeout(nextTimeout);
    };
  }, [completedText, turn?.id]);

  useEffect(() => {
    if (!scene || turn?.speaker !== 'npc' || !turn.npcId) return;
    const npcId = turn.npcId;
    const playbackKey = `${scene.sceneId}:${turn.id}`;
    if (playedTurnIdsRef.current.has(playbackKey)) return;
    playedTurnIdsRef.current.add(playbackKey);

    void (async () => {
      const playedDialogueVoice = await playTaskDialogueVoice(scene.taskId, turn.id);
      if (playedDialogueVoice || !turn.voiceCue) return;
      if (turn.voiceCue.oncePerTask && !consumeNpcGreetingOnce(scene.attemptId, npcId)) return;
      void playNpcVoiceIntent(npcId, turn.voiceCue.intent);
    })();
  }, [scene, turn]);

  useEffect(() => {
    return () => {
      void stopTaskDialogueVoice();
      void stopNpcVoiceIntent();
    };
  }, [scene?.sceneId]);

  if (!scene || !turn) return null;

  const isPlayer = turn.speaker === 'player';
  const speakerName = isPlayer ? userNickname : turn.displayName ?? scene.title;
  const hasNextTurn = turnIndex < turnCount - 1;
  const nameBg = isPlayer ? USER_NAME_BG : NPC_NAME_BG;
  const namePlateWidth = isPlayer ? 126 : 94;
  const namePlateLeft = isPlayer ? 349 - namePlateWidth : 45;

  const advance = () => {
    void stopTaskDialogueVoice();
    void stopNpcVoiceIntent();
    void playUiEvent('dialogue_next');
    if (!completedText) {
      setVisibleCount(glyphCount);
      return;
    }
    if (!showNext) return;
    if (hasNextTurn) {
      const nextTurn = scene.turns[turnIndex + 1];
      if (nextTurn?.speaker === 'npc') {
        void playTaskDialogueVoice(scene.taskId, nextTurn.id);
      }
      setTurnIndex((current) => current + 1);
    } else {
      onComplete?.();
    }
  };

  return (
    <Animated.View
      pointerEvents="box-none"
      style={[
        styles.root,
        {
          bottom: bottomOffset,
          height: px(DESIGN_HEIGHT),
          width: px(DESIGN_WIDTH),
          transform: [{ translateX: entranceX }],
        },
      ]}>
      <View style={styles.fill}>
        {isPlayer ? (
          <Image
            source={USER_PORTRAIT}
            resizeMode="contain"
            style={[
              styles.userPortrait,
              { height: px(285), left: px(37), top: px(96), width: px(190) },
            ]}
          />
        ) : turn.npcId ? (
          <NpcDialoguePortrait
            npcId={turn.npcId}
            expression={turn.expression ?? 'default'}
            width={px(205)}
            height={px(274)}
            style={[
              styles.npcPortrait,
              { height: px(274), left: px(154), top: px(77), width: px(205) },
            ]}
          />
        ) : null}

        <ImageBackground
          capInsets={{ left: 48, right: 48, top: 48, bottom: 48 }}
          source={PANEL_BG}
          resizeMode="stretch"
          style={[
            styles.panel,
            { height: px(196), left: px(19), top: px(338), width: px(355) },
          ]}>
          <View
            style={[
              styles.dialogueTextBlock,
              {
                height: px(90),
                left: px(33),
                top: px(30),
                width: px(290),
              },
            ]}>
            {glyphs.map((glyph) =>
              glyph.globalIndex < visibleCount ? (
                <PoppingGlyph
                  key={`${turn.id}:${glyph.globalIndex}`}
                  char={glyph.char}
                  fontSize={fontSize}
                  lineHeight={lineHeight}
                />
              ) : null
            )}
          </View>
        </ImageBackground>

        <ImageBackground
          source={nameBg}
          resizeMode="stretch"
          style={[
            styles.namePlate,
            {
              height: px(36),
              left: px(namePlateLeft),
              top: px(320),
              width: px(namePlateWidth),
            },
          ]}>
          <Text
            adjustsFontSizeToFit
            minimumFontScale={0.62}
            numberOfLines={1}
            style={[styles.nameText, { fontSize: px(isPlayer ? 18 : 22), lineHeight: px(30) }]}>
            {speakerName}
          </Text>
        </ImageBackground>

        <PopInImage
          show={showArrow}
          style={[
            styles.arrowWrap,
            { height: px(38), left: px(211), top: px(462), width: px(31) },
          ]}>
          <Image source={GUIDE_ARROW} resizeMode="contain" style={styles.fill} />
        </PopInImage>

        <BouncingNextButton
          onPress={advance}
          show={showNext}
          style={[
            styles.nextButton,
            { height: px(38), left: px(248), top: px(471), width: px(95) },
          ]}
        />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  arrowWrap: {
    position: 'absolute',
    zIndex: 6,
  },
  dialogueGlyph: {
    color: '#2C1B0D',
    fontFamily: OckiFontFamily.cartoon,
    fontWeight: '900',
    includeFontPadding: false,
    textShadowColor: '#FFF5D7',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 1,
  },
  dialogueTextBlock: {
    alignContent: 'flex-start',
    flexDirection: 'row',
    flexWrap: 'wrap',
    overflow: 'hidden',
    position: 'absolute',
  },
  fill: {
    height: '100%',
    width: '100%',
  },
  namePlate: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'absolute',
    zIndex: 5,
  },
  nameText: {
    color: '#FFFFFF',
    fontFamily: OckiFontFamily.cartoon,
    fontWeight: '900',
    includeFontPadding: false,
    paddingHorizontal: 8,
    textAlign: 'center',
    textShadowColor: '#9A4B12',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 1,
  },
  nextButton: {
    position: 'absolute',
    zIndex: 7,
  },
  nextButtonImage: {
    height: '100%',
    width: '100%',
  },
  nextButtonPressable: {
    height: '100%',
    width: '100%',
  },
  nextButtonTextLayer: {
    alignItems: 'center',
    ...StyleSheet.absoluteFillObject,
    height: '100%',
    justifyContent: 'center',
    transform: [{ translateY: -2 }],
    width: '100%',
  },
  nextButtonText: {
    color: '#452609',
    fontFamily: OckiFontFamily.cartoon,
    fontSize: 20,
    fontWeight: '900',
    includeFontPadding: false,
    letterSpacing: 0,
    lineHeight: 25,
    textAlign: 'center',
    textShadowColor: '#FFF0A6',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 1,
  },
  npcPortrait: {
    position: 'absolute',
    zIndex: 2,
  },
  panel: {
    position: 'absolute',
    zIndex: 3,
  },
  root: {
    alignSelf: 'center',
    position: 'absolute',
    zIndex: 18,
  },
  userPortrait: {
    position: 'absolute',
    zIndex: 2,
  },
});
