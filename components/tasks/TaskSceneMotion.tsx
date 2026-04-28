import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

import { MotionAttention, MotionReveal } from '@/components/ui/OckiMotion';

type BaseProps = {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  triggerKey?: number;
};

export function ScenePanelEntrance({ children, style, triggerKey = 0 }: BaseProps) {
  return (
    <MotionReveal
      delayMs={20}
      distance={18}
      durationMs={340}
      scaleFrom={0.985}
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
  style,
  triggerKey = 0,
}: StackItemProps) {
  return (
    <MotionReveal
      delayMs={delayMs}
      distance={12}
      durationMs={280}
      scaleFrom={0.975}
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
