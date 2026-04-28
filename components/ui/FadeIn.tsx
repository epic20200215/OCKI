import type { ReactNode } from 'react';
import { useEffect } from 'react';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

type Props = { children: ReactNode; delayMs?: number };

export function FadeIn({ children, delayMs = 0 }: Props) {
  const o = useSharedValue(0);

  useEffect(() => {
    const t = setTimeout(() => {
      o.value = withTiming(1, { duration: 280 });
    }, delayMs);
    return () => clearTimeout(t);
  }, [delayMs, o]);

  const style = useAnimatedStyle(() => ({ opacity: o.value }));

  return <Animated.View style={style}>{children}</Animated.View>;
}
