import type { ReactNode } from 'react';
import { useEffect } from 'react';
import {
  Pressable,
  type GestureResponderEvent,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated, {
  Easing,
  Extrapolation,
  cancelAnimation,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

type MotionRevealProps = {
  children: ReactNode;
  delayMs?: number;
  distance?: number;
  durationMs?: number;
  disabled?: boolean;
  scaleFrom?: number;
  style?: StyleProp<ViewStyle>;
  triggerKey?: number;
};

type MotionAttentionProps = {
  children: ReactNode;
  active?: boolean;
  amplitude?: number;
  delayMs?: number;
  disabled?: boolean;
  scaleTo?: number;
  style?: StyleProp<ViewStyle>;
};

type MotionPopProps = {
  children: ReactNode;
  delayMs?: number;
  holdMs?: number;
  onExitComplete?: () => void;
  style?: StyleProp<ViewStyle>;
};

type MotionPressableProps = Omit<PressableProps, 'children' | 'style'> & {
  children: ReactNode;
  pressScale?: number;
  pressTranslateY?: number;
  style?: StyleProp<ViewStyle>;
};

export function MotionReveal({
  children,
  delayMs = 0,
  distance = 18,
  durationMs = 360,
  disabled = false,
  scaleFrom = 0.98,
  style,
  triggerKey = 0,
}: MotionRevealProps) {
  const progress = useSharedValue(disabled ? 1 : 0);

  useEffect(() => {
    cancelAnimation(progress);
    if (disabled) {
      progress.value = 1;
      return;
    }
    progress.value = 0;
    progress.value = withDelay(
      delayMs,
      withTiming(1, {
        duration: durationMs,
        easing: Easing.out(Easing.cubic),
      })
    );
  }, [delayMs, disabled, durationMs, progress, triggerKey]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [
      {
        translateY: interpolate(progress.value, [0, 1], [distance, 0], Extrapolation.CLAMP),
      },
      {
        scale: interpolate(progress.value, [0, 1], [scaleFrom, 1], Extrapolation.CLAMP),
      },
    ],
  }));

  return <Animated.View style={[style, animatedStyle]}>{children}</Animated.View>;
}

export function MotionAttention({
  children,
  active = true,
  amplitude = 4,
  delayMs = 1000,
  disabled = false,
  scaleTo = 1.015,
  style,
}: MotionAttentionProps) {
  const progress = useSharedValue(0);

  useEffect(() => {
    cancelAnimation(progress);
    if (!active || disabled) {
      progress.value = 0;
      return;
    }
    progress.value = withDelay(
      delayMs,
      withRepeat(
        withSequence(
          withTiming(1, { duration: 1400, easing: Easing.inOut(Easing.quad) }),
          withTiming(0, { duration: 0 })
        ),
        -1,
        false
      )
    );
  }, [active, delayMs, disabled, progress]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: interpolate(progress.value, [0, 0.5, 1], [0, -amplitude, 0], Extrapolation.CLAMP),
      },
      {
        scale: interpolate(progress.value, [0, 0.5, 1], [1, scaleTo, 1], Extrapolation.CLAMP),
      },
    ],
  }));

  return <Animated.View style={[style, animatedStyle]}>{children}</Animated.View>;
}

export function MotionPop({
  children,
  delayMs = 0,
  holdMs = 1200,
  onExitComplete,
  style,
}: MotionPopProps) {
  const progress = useSharedValue(0);

  useEffect(() => {
    cancelAnimation(progress);
    progress.value = 0;
    progress.value = withDelay(
      delayMs,
      withSequence(
        withTiming(1, {
          duration: 220,
          easing: Easing.out(Easing.back(1.1)),
        }),
        withDelay(
          holdMs,
          withTiming(2, {
            duration: 220,
            easing: Easing.in(Easing.quad),
          }, (finished) => {
            if (finished && onExitComplete) {
              runOnJS(onExitComplete)();
            }
          })
        )
      )
    );
  }, [delayMs, holdMs, onExitComplete, progress]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 1, 2], [0, 1, 0], Extrapolation.CLAMP),
    transform: [
      {
        translateY: interpolate(progress.value, [0, 1, 2], [10, 0, -2], Extrapolation.CLAMP),
      },
      {
        scale: interpolate(progress.value, [0, 1, 2], [0.86, 1, 1.02], Extrapolation.CLAMP),
      },
    ],
  }));

  return <Animated.View style={[style, animatedStyle]}>{children}</Animated.View>;
}

export function MotionPressable({
  children,
  disabled,
  onPressIn,
  onPressOut,
  pressScale = 0.98,
  pressTranslateY = 1,
  style,
  ...rest
}: MotionPressableProps) {
  const progress = useSharedValue(0);

  const handlePressIn = (event: GestureResponderEvent) => {
    progress.value = withTiming(1, { duration: 90, easing: Easing.out(Easing.quad) });
    onPressIn?.(event);
  };

  const handlePressOut = (event: GestureResponderEvent) => {
    progress.value = withTiming(0, { duration: 120, easing: Easing.out(Easing.quad) });
    onPressOut?.(event);
  };

  useEffect(() => {
    if (disabled) {
      cancelAnimation(progress);
      progress.value = 0;
    }
  }, [disabled, progress]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      {
        scale: interpolate(progress.value, [0, 1], [1, pressScale], Extrapolation.CLAMP),
      },
      {
        translateY: interpolate(progress.value, [0, 1], [0, pressTranslateY], Extrapolation.CLAMP),
      },
    ],
    opacity: interpolate(progress.value, [0, 1], [1, 0.94], Extrapolation.CLAMP),
  }));

  return (
    <Pressable disabled={disabled} onPressIn={handlePressIn} onPressOut={handlePressOut} {...rest}>
      <Animated.View style={[style, animatedStyle]}>{children}</Animated.View>
    </Pressable>
  );
}
