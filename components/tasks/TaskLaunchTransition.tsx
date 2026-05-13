import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet } from 'react-native';

type Props = {
  active: boolean;
  onCovered: () => void;
};

export function TaskLaunchTransition({ active, onCovered }: Props) {
  const opacity = useRef(new Animated.Value(0)).current;
  const coveredRef = useRef(false);

  useEffect(() => {
    if (!active) {
      coveredRef.current = false;
      opacity.setValue(0);
      return;
    }

    Animated.timing(opacity, {
      toValue: 1,
      duration: 1100,
      easing: Easing.in(Easing.cubic),
      useNativeDriver: true,
    }).start(() => {
      if (coveredRef.current) return;
      coveredRef.current = true;
      onCovered();
    });
  }, [active, onCovered, opacity]);

  if (!active) return null;

  return <Animated.View pointerEvents="auto" style={[styles.overlay, { opacity }]} />;
}

export function TaskRouteFadeIn({
  active,
  delayMs = 260,
  durationMs = 1400,
  onFinished,
}: {
  active: boolean;
  delayMs?: number;
  durationMs?: number;
  onFinished?: () => void;
}) {
  const opacity = useRef(new Animated.Value(active ? 1 : 0)).current;

  useEffect(() => {
    if (!active) return;
    opacity.setValue(1);
    Animated.timing(opacity, {
      toValue: 0,
      duration: durationMs,
      delay: delayMs,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) {
        onFinished?.();
      }
    });
  }, [active, delayMs, durationMs, onFinished, opacity]);

  if (!active) return null;
  return <Animated.View pointerEvents="none" style={[styles.overlay, { opacity }]} />;
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 999,
    backgroundColor: '#050505',
  },
});
