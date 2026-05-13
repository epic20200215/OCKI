import { useEffect, useRef, useState } from 'react';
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

import { OckiFontFamily } from '@/lib/theme/typography';

const DESIGN_WIDTH = 393;
const ENTER_DURATION_MS = 300;
const EXIT_DURATION_MS = 260;

const CHAPTER_PANEL_BG = require('../../assets/images/generated/task-exclusive/task_common/chapter-page/chapter-page-panel-bg.png');
const CHAPTER_CONTINUE_BG = require('../../assets/images/generated/task-exclusive/task_common/chapter-page/chapter-page-continue-button-bg.png');

type Props = {
  chapterLabel: string;
  description: string;
  enterDelayMs?: number;
  onContinue: () => void;
  title: string;
};

const STROKE_OFFSETS = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
  [-1, -1],
  [1, -1],
  [-1, 1],
  [1, 1],
];

function splitDescriptionLines(text: string) {
  const normalized = text.trim();
  const punctuationIndex = normalized.search(/[，,]/);
  if (punctuationIndex > 0 && punctuationIndex < normalized.length - 1) {
    return `${normalized.slice(0, punctuationIndex + 1)}\n${normalized.slice(punctuationIndex + 1)}`;
  }
  const midpoint = Math.ceil(normalized.length / 2);
  return `${normalized.slice(0, midpoint)}\n${normalized.slice(midpoint)}`;
}

function StrokedText({
  color,
  fontSize,
  lineHeight,
  numberOfLines = 1,
  strokeColor = '#FFFFFF',
  strokeWidth = 2,
  style,
  text,
}: {
  color: string;
  fontSize: number;
  lineHeight: number;
  numberOfLines?: number;
  strokeColor?: string;
  strokeWidth?: number;
  style: StyleProp<ViewStyle>;
  text: string;
}) {
  const textStyle = {
    color,
    fontFamily: OckiFontFamily.cartoon,
    fontSize,
    fontWeight: '900' as const,
    includeFontPadding: false,
    lineHeight,
    textAlign: 'center' as const,
    textAlignVertical: 'center' as const,
  };
  const shouldRenderStroke = strokeWidth > 0;

  return (
    <View pointerEvents="none" style={style}>
      {shouldRenderStroke
        ? STROKE_OFFSETS.map(([left, top]) => (
            <Text
              key={`${left}:${top}`}
              adjustsFontSizeToFit
              minimumFontScale={0.62}
              numberOfLines={numberOfLines}
              style={[
                styles.strokedTextLayer,
                textStyle,
                { color: strokeColor, left: left * strokeWidth, top: top * strokeWidth },
              ]}>
              {text}
            </Text>
          ))
        : null}
      <Text
        adjustsFontSizeToFit
        minimumFontScale={0.62}
        numberOfLines={numberOfLines}
        style={[styles.strokedTextLayer, textStyle]}>
        {text}
      </Text>
    </View>
  );
}

export function TaskChapterIntro({ chapterLabel, description, enterDelayMs = 0, onContinue, title }: Props) {
  const { width } = useWindowDimensions();
  const opacity = useRef(new Animated.Value(0)).current;
  const continueCalledRef = useRef(false);
  const exitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [isExiting, setIsExiting] = useState(false);
  const scale = Math.min(1, Math.max(0.9, (Math.min(width, 430) - 6) / DESIGN_WIDTH));
  const px = (value: number) => Math.round(value * scale);
  const descriptionText = splitDescriptionLines(description);

  useEffect(() => {
    opacity.setValue(0);
    Animated.timing(opacity, {
      delay: enterDelayMs,
      duration: ENTER_DURATION_MS,
      easing: Easing.out(Easing.quad),
      toValue: 1,
      useNativeDriver: false,
    }).start();

    return () => {
      if (exitTimerRef.current) {
        clearTimeout(exitTimerRef.current);
      }
    };
  }, [enterDelayMs, opacity]);

  const finishContinue = () => {
    if (continueCalledRef.current) return;
    continueCalledRef.current = true;
    opacity.setValue(0);
    onContinue();
  };

  const handleContinue = () => {
    if (isExiting) return;
    setIsExiting(true);
    Animated.timing(opacity, {
      duration: EXIT_DURATION_MS,
      easing: Easing.in(Easing.quad),
      toValue: 0,
      useNativeDriver: false,
    }).start(({ finished }) => {
      if (finished) {
        finishContinue();
      }
    });
    exitTimerRef.current = setTimeout(finishContinue, EXIT_DURATION_MS + 120);
  };

  return (
    <Animated.View pointerEvents="box-none" style={[styles.root, { opacity }]}>
      <ImageBackground
        source={CHAPTER_PANEL_BG}
        resizeMode="stretch"
        style={[styles.panel, { width: px(352), height: px(466) }]}>
        <StrokedText
          color="#6B3B16"
          fontSize={px(24)}
          lineHeight={px(42)}
          strokeWidth={0}
          style={[styles.labelWrap, { left: px(117), top: px(72), width: px(128), height: px(48) }]}
          text={chapterLabel}
        />

        <StrokedText
          color="#6A3A17"
          fontSize={px(44)}
          lineHeight={px(64)}
          strokeColor="#FFFFFF"
          strokeWidth={2}
          style={[styles.titleWrap, { left: px(54), top: px(165), width: px(248), height: px(72) }]}
          text={title}
        />

        <StrokedText
          color="#6B3B16"
          fontSize={px(18)}
          lineHeight={px(29)}
          numberOfLines={2}
          strokeWidth={0}
          style={[styles.descriptionWrap, { left: px(65), top: px(268), width: px(238), height: px(64) }]}
          text={descriptionText}
        />

        <Pressable
          accessibilityLabel="继续任务"
          accessibilityRole="button"
          disabled={isExiting}
          onPress={handleContinue}
          style={[styles.button, { left: px(93), top: px(381), width: px(176), height: px(54) }]}>
          <Image source={CHAPTER_CONTINUE_BG} resizeMode="stretch" style={styles.fill} />
          <Text style={[styles.buttonText, { fontSize: px(22), lineHeight: px(34) }]}>继续任务</Text>
        </Pressable>
      </ImageBackground>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'absolute',
  },
  buttonText: {
    color: '#FFFFFF',
    fontFamily: OckiFontFamily.cartoon,
    fontWeight: '900',
    includeFontPadding: false,
    position: 'absolute',
    textAlign: 'center',
    textShadowColor: '#7D5125',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 1,
  },
  descriptionWrap: {
    position: 'absolute',
  },
  fill: {
    height: '100%',
    width: '100%',
  },
  labelWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'absolute',
  },
  panel: {
    position: 'relative',
  },
  root: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 15,
  },
  strokedTextLayer: {
    height: '100%',
    position: 'absolute',
    width: '100%',
  },
  titleWrap: {
    position: 'absolute',
  },
});
