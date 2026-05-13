import { Image, ImageBackground, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { OutlinedAutoScrollText } from '@/components/tasks/OutlinedAutoScrollText';
import { OckiFontFamily } from '@/lib/theme/typography';

const TOP_BAR_BG = require('../../assets/images/generated/task-exclusive/task_common/top-bar/task-topbar-panel.png');
const TOP_BAR_EXIT = require('../../assets/images/generated/task-exclusive/task_common/top-bar/task-topbar-exit-button.png');
const TOP_BAR_TYPE_BG = require('../../assets/images/generated/task-exclusive/task_common/top-bar/task-topbar-type-badge-bg.png');
const PROGRESS_TRACK_BG = require('../../assets/images/generated/task-exclusive/task_common/top-bar/task-topbar-progress-track-bg.png');
const DESIGN_WIDTH = 393;
const TRACK_WIDTH = 226;

type Props = {
  currentStep: number;
  onExit?: () => void;
  progressFraction: number;
  taskTitle: string;
  taskTypeLabel: string;
  totalSteps: number;
};

function clamp01(value: number) {
  return Math.max(0, Math.min(1, value));
}

export function TaskTopBar({
  currentStep,
  onExit,
  progressFraction,
  taskTitle,
  taskTypeLabel,
  totalSteps,
}: Props) {
  const { width } = useWindowDimensions();
  const scale = Math.min(1, Math.max(0.82, (width - 8) / DESIGN_WIDTH));
  const progress = clamp01(progressFraction);
  const px = (value: number) => Math.round(value * scale);
  const progressTrackHeight = px(16);
  const progressFillHeight = Math.max(10, px(15));
  const progressFillTopOffset = -px(1);
  const fillWidth = progress > 0 ? Math.max(progressFillHeight, TRACK_WIDTH * scale * progress) : 0;

  return (
    <View style={[styles.root, { width: px(DESIGN_WIDTH), height: px(96) }]}>
      <ImageBackground
        source={TOP_BAR_BG}
        resizeMode="stretch"
        style={[styles.panelBg, { left: px(16), top: 0, width: px(294), height: px(77) }]}>
        <ImageBackground
          source={TOP_BAR_TYPE_BG}
          resizeMode="stretch"
          style={[styles.typeBadge, { left: px(24), top: px(17), width: px(57), height: px(19) }]}>
          <OutlinedAutoScrollText
            color="#FFFFFF"
            containerStyle={[styles.typeTextClip, { transform: [{ translateX: px(8) }, { translateY: px(-1) }] }]}
            marquee
            strokeColor="#C85B23"
            strokeWidth={0.75}
            center
            style={[styles.typeText, { fontSize: px(10), lineHeight: px(16) }]}
            text={taskTypeLabel}
          />
        </ImageBackground>

        <OutlinedAutoScrollText
          color="#4B2E15"
          containerStyle={[styles.titleClip, { left: px(92), top: px(14), width: px(150), height: px(25) }]}
          marquee
          strokeColor="#FFF5D7"
          strokeWidth={1}
          style={[styles.titleText, { fontSize: px(17), lineHeight: px(24) }]}
          text={taskTitle}
        />

        <ImageBackground
          source={PROGRESS_TRACK_BG}
          capInsets={{ left: 20, right: 20, top: 8, bottom: 8 }}
          resizeMode="stretch"
          style={[styles.progressTrack, { left: px(21), top: px(43), width: px(TRACK_WIDTH), height: px(16) }]}>
          <View style={[styles.progressClip, { width: fillWidth, height: progressTrackHeight }]}>
            {fillWidth > 0 ? (
              <View
                style={[
                  styles.progressFill,
                  {
                    height: progressFillHeight,
                    borderRadius: progressFillHeight / 2,
                    transform: [{ translateY: progressFillTopOffset }],
                  },
                ]}>
                <View style={styles.progressFillHighlight} />
              </View>
            ) : null}
          </View>
        </ImageBackground>

        <OutlinedAutoScrollText
          color="#4B2E15"
          containerStyle={[styles.progressNumberClip, { left: px(251), top: px(38), width: px(45), height: px(27) }]}
          strokeColor="#FFF7DF"
          strokeWidth={1}
          style={[styles.progressNumberText, { fontSize: px(15), lineHeight: px(24) }]}
          text={`${currentStep}/${totalSteps}`}
        />
      </ImageBackground>

      {onExit ? (
        <Pressable
          accessibilityLabel="退出任务"
          accessibilityRole="button"
          onPress={onExit}
          style={[styles.exitPressable, { left: px(318), top: px(8), width: px(60), height: px(60) }]}>
          <Image source={TOP_BAR_EXIT} resizeMode="contain" style={styles.fill} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  exitPressable: {
    position: 'absolute',
  },
  fill: {
    height: '100%',
    width: '100%',
  },
  panelBg: {
    position: 'absolute',
  },
  progressClip: {
    alignItems: 'flex-start',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  progressFill: {
    backgroundColor: '#58D829',
    borderColor: '#2B9F16',
    borderWidth: 1,
    overflow: 'hidden',
    width: '100%',
  },
  progressFillHighlight: {
    backgroundColor: 'rgba(173,255,96,0.55)',
    borderRadius: 999,
    height: '38%',
    left: 4,
    position: 'absolute',
    right: 4,
    top: 1,
  },
  progressNumberClip: {
    position: 'absolute',
  },
  progressNumberText: {
    fontFamily: OckiFontFamily.cartoon,
    fontWeight: '900',
    textAlign: 'center',
  },
  progressTrack: {
    justifyContent: 'center',
    overflow: 'hidden',
  },
  root: {
    alignSelf: 'center',
    position: 'relative',
  },
  titleClip: {
    position: 'absolute',
  },
  titleText: {
    fontFamily: OckiFontFamily.cartoon,
    fontWeight: '900',
  },
  typeBadge: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'absolute',
  },
  typeText: {
    fontFamily: OckiFontFamily.cartoon,
    fontWeight: '900',
    textAlign: 'center',
  },
  typeTextClip: {
    width: '88%',
  },
});
