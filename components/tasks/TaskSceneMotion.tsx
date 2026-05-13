import { useEffect, type ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { MotionAttention, MotionReveal } from '@/components/ui/OckiMotion';
import type { TaskPresentationMotionCue } from '@/lib/course/types';

type BaseProps = {
  children: ReactNode;
  motionCue?: TaskPresentationMotionCue;
  style?: StyleProp<ViewStyle>;
  triggerKey?: number;
};

function cueConfig(motionCue?: TaskPresentationMotionCue) {
  switch (motionCue) {
    case 'slide_in':
      return { distance: 30, durationMs: 380, scaleFrom: 0.985 };
    case 'pop':
      return { distance: 10, durationMs: 300, scaleFrom: 0.92 };
    case 'scan':
      return { distance: 12, durationMs: 420, scaleFrom: 0.99 };
    case 'stamp':
      return { distance: 8, durationMs: 260, scaleFrom: 0.9 };
    case 'celebrate':
      return { distance: -10, durationMs: 420, scaleFrom: 0.96 };
    default:
      return { distance: 18, durationMs: 340, scaleFrom: 0.985 };
  }
}

function SceneCueOverlay({
  motionCue,
  triggerKey = 0,
}: {
  motionCue?: TaskPresentationMotionCue;
  triggerKey?: number;
}) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = 0;
    if (!motionCue) return;
    progress.value = withDelay(
      120,
      withSequence(
        withTiming(1, { duration: motionCue === 'scan' ? 680 : 300, easing: Easing.out(Easing.cubic) }),
        withTiming(2, { duration: 260, easing: Easing.in(Easing.quad) })
      )
    );
  }, [motionCue, progress, triggerKey]);

  const scanStyle = useAnimatedStyle(() => ({
    opacity: motionCue === 'scan' ? interpolate(progress.value, [0, 0.2, 1.6, 2], [0, 1, 1, 0]) : 0,
    transform: [
      {
        translateY: interpolate(progress.value, [0, 1.6], [-26, 210], Extrapolation.CLAMP),
      },
    ],
  }));

  const stampStyle = useAnimatedStyle(() => ({
    opacity: motionCue === 'stamp' ? interpolate(progress.value, [0, 0.45, 1.2, 2], [0, 0.95, 0.55, 0]) : 0,
    transform: [
      {
        scale: interpolate(progress.value, [0, 0.5, 1.2], [1.28, 0.96, 1.04], Extrapolation.CLAMP),
      },
      {
        rotate: '-7deg',
      },
    ],
  }));

  const celebrateStyle = useAnimatedStyle(() => ({
    opacity: motionCue === 'celebrate' ? interpolate(progress.value, [0, 0.35, 1.4, 2], [0, 1, 0.9, 0]) : 0,
    transform: [
      {
        translateY: interpolate(progress.value, [0, 1.4], [10, -18], Extrapolation.CLAMP),
      },
      {
        scale: interpolate(progress.value, [0, 0.5, 1.4], [0.7, 1, 1.06], Extrapolation.CLAMP),
      },
    ],
  }));

  if (!motionCue || (motionCue !== 'scan' && motionCue !== 'stamp' && motionCue !== 'celebrate')) {
    return null;
  }

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {motionCue === 'scan' ? <Animated.View style={[styles.scanLine, scanStyle]} /> : null}
      {motionCue === 'stamp' ? (
        <Animated.View style={[styles.stampFlash, stampStyle]}>
          <View style={styles.stampInner} />
        </Animated.View>
      ) : null}
      {motionCue === 'celebrate' ? (
        <Animated.View style={[styles.celebrateLayer, celebrateStyle]}>
          {[0, 1, 2, 3, 4].map((item) => (
            <View key={item} style={[styles.confetti, styles[`confetti${item}` as keyof typeof styles]]} />
          ))}
        </Animated.View>
      ) : null}
    </View>
  );
}

export function ScenePanelEntrance({ children, motionCue, style, triggerKey = 0 }: BaseProps) {
  const config = cueConfig(motionCue);
  return (
    <MotionReveal
      delayMs={20}
      distance={config.distance}
      durationMs={config.durationMs}
      scaleFrom={config.scaleFrom}
      style={style}
      triggerKey={triggerKey}>
      <View style={styles.cueWrap}>
        {children}
        <SceneCueOverlay motionCue={motionCue} triggerKey={triggerKey} />
      </View>
    </MotionReveal>
  );
}

export function SceneArtEntrance({ children, motionCue, style, triggerKey = 0 }: BaseProps) {
  const config = cueConfig(motionCue);
  return (
    <MotionReveal
      delayMs={60}
      distance={config.distance * 0.8}
      durationMs={config.durationMs + 80}
      scaleFrom={config.scaleFrom}
      style={style}
      triggerKey={triggerKey}>
      {children}
    </MotionReveal>
  );
}

export function DialoguePortraitEntrance({ children, style, triggerKey = 0 }: BaseProps) {
  return (
    <MotionReveal
      delayMs={40}
      distance={26}
      durationMs={360}
      scaleFrom={0.94}
      style={style}
      triggerKey={triggerKey}>
      {children}
    </MotionReveal>
  );
}

type BubbleProps = BaseProps & {
  delayMs?: number;
};

export function DialogueBubbleEntrance({
  children,
  delayMs = 80,
  style,
  triggerKey = 0,
}: BubbleProps) {
  return (
    <MotionReveal
      delayMs={delayMs}
      distance={14}
      durationMs={300}
      scaleFrom={0.965}
      style={style}
      triggerKey={triggerKey}>
      {children}
    </MotionReveal>
  );
}

type StackItemProps = BaseProps & {
  delayMs?: number;
};

export function SceneStackItemEntrance({
  children,
  delayMs = 0,
  motionCue,
  style,
  triggerKey = 0,
}: StackItemProps) {
  const config = cueConfig(motionCue);
  return (
    <MotionReveal
      delayMs={delayMs}
      distance={config.distance * 0.55}
      durationMs={Math.max(240, config.durationMs - 40)}
      scaleFrom={config.scaleFrom}
      style={style}
      triggerKey={triggerKey}>
      {children}
    </MotionReveal>
  );
}

type SceneAttentionProps = {
  children: ReactNode;
  active?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function SceneAttention({ children, active = true, style }: SceneAttentionProps) {
  return (
    <MotionAttention active={active} amplitude={3} delayMs={900} scaleTo={1.01} style={style}>
      {children}
    </MotionAttention>
  );
}

const styles = StyleSheet.create({
  cueWrap: {
    overflow: 'hidden',
  },
  scanLine: {
    position: 'absolute',
    left: 6,
    right: 6,
    top: 0,
    height: 18,
    borderRadius: 999,
    backgroundColor: 'rgba(107, 210, 255, 0.38)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.78)',
  },
  stampFlash: {
    position: 'absolute',
    right: 14,
    top: 12,
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 4,
    borderColor: '#31B96E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stampInner: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 3,
    borderColor: '#31B96E',
  },
  celebrateLayer: {
    ...StyleSheet.absoluteFillObject,
  },
  confetti: {
    position: 'absolute',
    width: 8,
    height: 12,
    borderRadius: 3,
  },
  confetti0: {
    left: '16%',
    top: 18,
    backgroundColor: '#FFC222',
    transform: [{ rotate: '-18deg' }],
  },
  confetti1: {
    left: '34%',
    top: 8,
    backgroundColor: '#6FD6FF',
    transform: [{ rotate: '23deg' }],
  },
  confetti2: {
    right: '28%',
    top: 20,
    backgroundColor: '#FF8E64',
    transform: [{ rotate: '16deg' }],
  },
  confetti3: {
    right: '16%',
    top: 42,
    backgroundColor: '#8EDFA8',
    transform: [{ rotate: '-28deg' }],
  },
  confetti4: {
    left: '50%',
    top: 54,
    backgroundColor: '#B9A8FF',
    transform: [{ rotate: '34deg' }],
  },
});
