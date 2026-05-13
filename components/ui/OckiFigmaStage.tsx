import type { ReactNode } from 'react';
import { useEffect, useState } from 'react';
import { Platform, StyleSheet, View, useWindowDimensions } from 'react-native';

export const OCKI_FIGMA_WIDTH = 393;
export const OCKI_FIGMA_HEIGHT = 852;

export type OckiFigmaViewportMetrics = {
  left: number;
  scale: number;
  top: number;
};

export function resolveOckiFigmaViewport(width: number, height: number): OckiFigmaViewportMetrics {
  const scale = Math.min(width / OCKI_FIGMA_WIDTH, height / OCKI_FIGMA_HEIGHT);
  const scaledWidth = OCKI_FIGMA_WIDTH * scale;

  return {
    left: scale > 1 ? (width - scaledWidth) / 2 : 0,
    scale,
    top: 0,
  };
}

function readVisualViewportSize(fallback: { width: number; height: number }) {
  if (Platform.OS !== 'web') return fallback;
  const widthCandidates = [
    globalThis.visualViewport?.width,
    globalThis.document?.documentElement?.clientWidth,
    globalThis.innerWidth,
    fallback.width,
  ].filter((value): value is number => typeof value === 'number' && value > 0);
  const heightCandidates = [
    globalThis.visualViewport?.height,
    globalThis.document?.documentElement?.clientHeight,
    globalThis.innerHeight,
    fallback.height,
  ].filter((value): value is number => typeof value === 'number' && value > 0);

  if (widthCandidates.length === 0 || heightCandidates.length === 0) return fallback;
  return {
    width: Math.min(...widthCandidates),
    height: Math.min(...heightCandidates),
  };
}

export function useOckiFigmaViewport() {
  const fallback = useWindowDimensions();
  const [viewportSize, setViewportSize] = useState(() => readVisualViewportSize(fallback));

  useEffect(() => {
    const update = () => setViewportSize(readVisualViewportSize(fallback));
    update();

    if (Platform.OS !== 'web') return undefined;
    globalThis.visualViewport?.addEventListener('resize', update);
    globalThis.addEventListener?.('resize', update);
    return () => {
      globalThis.visualViewport?.removeEventListener('resize', update);
      globalThis.removeEventListener?.('resize', update);
    };
  }, [fallback]);

  const metrics = resolveOckiFigmaViewport(viewportSize.width, viewportSize.height);
  return metrics;
}

export function scaledFigmaFrame(metrics: OckiFigmaViewportMetrics) {
  return {
    left: metrics.left - (OCKI_FIGMA_WIDTH * (1 - metrics.scale)) / 2,
    top: metrics.top - (OCKI_FIGMA_HEIGHT * (1 - metrics.scale)) / 2,
    transform: [{ scale: metrics.scale }],
  };
}

export function OckiFigmaStage({ children }: { children: ReactNode }) {
  const fallbackMetrics = useOckiFigmaViewport();
  const [layout, setLayout] = useState<{ height: number; width: number } | null>(null);
  const metrics = layout ? resolveOckiFigmaViewport(layout.width, layout.height) : fallbackMetrics;

  return (
    <View
      style={styles.host}
      pointerEvents="box-none"
      onLayout={(event) => {
        const { width, height } = event.nativeEvent.layout;
        if (width <= 0 || height <= 0) return;
        setLayout((current) => {
          if (current && Math.abs(current.width - width) <= 0.5 && Math.abs(current.height - height) <= 0.5) {
            return current;
          }
          return { width, height };
        });
      }}>
      <View style={[styles.stage, scaledFigmaFrame(metrics)]}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  host: {
    ...StyleSheet.absoluteFillObject,
  },
  stage: {
    position: 'absolute',
    width: OCKI_FIGMA_WIDTH,
    height: OCKI_FIGMA_HEIGHT,
    overflow: 'visible',
  },
});
