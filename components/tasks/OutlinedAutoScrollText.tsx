import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';

type Props = {
  center?: boolean;
  color: string;
  containerStyle?: StyleProp<ViewStyle>;
  marquee?: boolean;
  strokeColor?: string;
  strokeWidth?: number;
  style?: StyleProp<TextStyle>;
  text: string;
};

const USE_NATIVE_DRIVER = process.env.EXPO_OS !== 'web';

function OutlinedTextLayers({
  color,
  center,
  strokeColor,
  strokeWidth,
  style,
  text,
}: {
  color: string;
  center?: boolean;
  strokeColor: string;
  strokeWidth: number;
  style?: StyleProp<TextStyle>;
  text: string;
}) {
  const offsets = useMemo(
    () => [
      [-strokeWidth, 0],
      [strokeWidth, 0],
      [0, -strokeWidth],
      [0, strokeWidth],
      [-strokeWidth, -strokeWidth],
      [strokeWidth, -strokeWidth],
      [-strokeWidth, strokeWidth],
      [strokeWidth, strokeWidth],
    ],
    [strokeWidth]
  );
  return (
    <View pointerEvents="none" style={[styles.textStack, center && styles.textStackCentered]}>
      {offsets.map(([left, top]) => (
        <Text
          key={`${left}:${top}`}
          numberOfLines={1}
          style={[style, center && styles.centeredText, styles.strokeText, { color: strokeColor, left, top }]}>
          {text}
        </Text>
      ))}
      <Text numberOfLines={1} style={[style, center && styles.centeredText, { color }]}>
        {text}
      </Text>
    </View>
  );
}

export function OutlinedAutoScrollText({
  color,
  center = false,
  containerStyle,
  marquee = false,
  strokeColor = '#FFFFFF',
  strokeWidth = 1,
  style,
  text,
}: Props) {
  const translateX = useRef(new Animated.Value(0)).current;
  const [containerWidth, setContainerWidth] = useState(0);
  const [contentWidth, setContentWidth] = useState(0);
  const shouldScroll = marquee && contentWidth > containerWidth + 2;

  useEffect(() => {
    translateX.stopAnimation();
    translateX.setValue(0);

    if (!shouldScroll) return undefined;

    const distance = contentWidth - containerWidth + 18;
    const duration = Math.max(2400, distance * 38);
    const animation = Animated.loop(
      Animated.sequence([
        Animated.delay(650),
        Animated.timing(translateX, {
          toValue: -distance,
          duration,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.delay(500),
        Animated.timing(translateX, {
          toValue: 0,
          duration: 1,
          easing: Easing.linear,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ])
    );
    animation.start();

    return () => {
      animation.stop();
    };
  }, [containerWidth, contentWidth, shouldScroll, translateX]);

  return (
    <View
      style={[styles.clip, containerStyle]}
      onLayout={(event) => setContainerWidth(event.nativeEvent.layout.width)}>
      <Text
        numberOfLines={1}
        style={[style, styles.measure]}
        onLayout={(event) => setContentWidth(event.nativeEvent.layout.width)}>
        {text}
      </Text>
      <Animated.View
        style={[
          styles.marqueeContent,
          { transform: [{ translateX }] },
        ]}>
        <OutlinedTextLayers
          color={color}
          center={!shouldScroll && center}
          strokeColor={strokeColor}
          strokeWidth={strokeWidth}
          style={style}
          text={text}
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  clip: {
    overflow: 'hidden',
  },
  marqueeContent: {
    alignSelf: 'flex-start',
  },
  measure: {
    opacity: 0,
    position: 'absolute',
    zIndex: -1,
  },
  strokeText: {
    position: 'absolute',
  },
  textStack: {
    alignSelf: 'flex-start',
  },
  textStackCentered: {
    alignSelf: 'stretch',
    width: '100%',
  },
  centeredText: {
    width: '100%',
  },
});
