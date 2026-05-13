import { Image, StyleSheet, useWindowDimensions, View } from 'react-native';

import { SceneArtEntrance } from '@/components/tasks/TaskSceneMotion';
import {
  LOST_PET_TASK_UI_ASSETS,
  type LostPetTaskUiAssetId,
} from '@/lib/assets/lostPetTaskUiAssets';
import type { TaskPresentationMotionCue } from '@/lib/course/types';

type Props = {
  motionCue?: TaskPresentationMotionCue;
  taskId: string;
  stepId?: string;
};

type LayerSpec = {
  id: LostPetTaskUiAssetId;
  widthRatio: number;
  aspectRatio: number;
  left?: number;
  right?: number;
  top?: number;
  bottom?: number;
  opacity?: number;
};

const STEP_LAYERS: Record<string, LayerSpec[]> = {
  B03: [{ id: 'B03-cleaning-table', widthRatio: 0.86, aspectRatio: 1179 / 900, left: 0.07, top: 0.28 }],
  B04: [{ id: 'B04-label-sticker-board', widthRatio: 0.82, aspectRatio: 1179 / 900, left: 0.09, top: 0.2 }],
  B05: [{ id: 'B05-ai-strategy-desk', widthRatio: 0.84, aspectRatio: 1179 / 1000, left: 0.08, top: 0.24 }],
  B06: [{ id: 'B06-ai-generator-core', widthRatio: 0.78, aspectRatio: 1179 / 1100, left: 0.11, top: 0.18 }],
  B07: [{ id: 'B07-quality-meter', widthRatio: 0.78, aspectRatio: 1000 / 420, left: 0.11, top: 0.22 }],
  B08: [
    { id: 'B03-cleaning-table', widthRatio: 0.76, aspectRatio: 1179 / 900, left: 0.12, top: 0.28 },
    { id: 'B07-quality-meter', widthRatio: 0.56, aspectRatio: 1000 / 420, right: 0.08, top: 0.18, opacity: 0.9 },
  ],
  B09: [{ id: 'B09-bakery-crate-scene', widthRatio: 0.9, aspectRatio: 1179 / 1300, left: 0.05, top: 0.14 }],
  B10: [
    { id: 'B05-ai-strategy-desk', widthRatio: 0.7, aspectRatio: 1179 / 1000, left: 0.06, top: 0.26 },
    { id: 'B07-quality-meter', widthRatio: 0.5, aspectRatio: 1000 / 420, right: 0.08, top: 0.2 },
  ],
  B11: [
    { id: 'B11-found-pet-moment', widthRatio: 0.84, aspectRatio: 1179 / 1300, left: 0.04, top: 0.13 },
    { id: 'B11-result-poster-prop', widthRatio: 0.3, aspectRatio: 900 / 1200, right: 0.05, top: 0.22 },
  ],
};

export function TaskStepSceneArt({ motionCue, taskId, stepId }: Props) {
  const { width, height } = useWindowDimensions();
  if (taskId !== 'task_main_lost_pet_basic' || !stepId) return null;

  const layers = STEP_LAYERS[stepId];
  if (!layers?.length) return null;

  return (
    <View pointerEvents="none" style={styles.layer}>
      {layers.map((layer) => {
        const imageWidth = Math.round(width * layer.widthRatio);
        const imageHeight = Math.round(imageWidth / layer.aspectRatio);
        const layerStyle = {
          width: imageWidth,
          height: imageHeight,
          left: typeof layer.left === 'number' ? width * layer.left : undefined,
          right: typeof layer.right === 'number' ? width * layer.right : undefined,
          top: typeof layer.top === 'number' ? height * layer.top : undefined,
          bottom: typeof layer.bottom === 'number' ? height * layer.bottom : undefined,
          opacity: layer.opacity ?? 1,
        };
        return (
          <SceneArtEntrance
            key={layer.id}
            motionCue={motionCue}
            style={[styles.image, layerStyle]}
            triggerKey={stepId?.charCodeAt(0) ?? 0}>
          <Image
            source={LOST_PET_TASK_UI_ASSETS[layer.id]}
            resizeMode="contain"
            style={styles.fillImage}
          />
          </SceneArtEntrance>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  layer: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 3,
  },
  image: {
    position: 'absolute',
  },
  fillImage: {
    width: '100%',
    height: '100%',
  },
});
