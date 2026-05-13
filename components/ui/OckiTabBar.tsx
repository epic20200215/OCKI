import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, ImageBackground, Pressable, StyleSheet, Text, View, type ImageSourcePropType } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { OCKI_FIGMA_HEIGHT, resolveOckiFigmaViewport, useOckiFigmaViewport } from '@/components/ui/OckiFigmaStage';
import { playUiTap } from '@/lib/audio/uiFeedback';
import { OckiFontFamily } from '@/lib/theme/typography';
import { useTaskTransitionCoverStore } from '@/lib/ui/taskTransitionCoverStore';

const TAB_ORDER = ['index', 'growth', 'activity', 'square', 'creation'] as const;
const TAB_INDEX = new Map<string, number>(TAB_ORDER.map((name, index) => [name, index]));

const TAB_BG = require('../../assets/images/home/tabbar-bg.png');
const ACTIVE_BG = require('../../assets/images/home/tab-active-bg.png');

const TABBAR_CANVAS = { width: 375, height: 93 };
const TABBAR_FIGMA_LEFT = 9;
const TABBAR_BOTTOM_GAP = 8;
const TABBAR_BG = { x: 0, y: 0, width: 375, height: 89 };
const ACTIVE_BG_RECT = { y: 3, width: 75, height: 77 };
const ACTIVE_OUTLINE_OFFSETS = [
  { x: -1, y: 0 },
  { x: 1, y: 0 },
  { x: 0, y: -1 },
  { x: 0, y: 1 },
  { x: -1, y: -1 },
  { x: 1, y: -1 },
  { x: -1, y: 1 },
  { x: 1, y: 1 },
] as const;
const TAB_CENTERS = {
  index: 40,
  growth: 115,
  activity: 188,
  square: 261,
  creation: 335,
} as const;

const TAB_ITEM_LAYOUT: Record<
  string,
  {
    icon: { x: number; y: number; width: number; height: number };
    label: string;
    labelRect: { x: number; y: number; width: number; height: number };
  }
> = {
  index: {
    icon: { x: 15, y: 8, width: 50, height: 50 },
    label: '首页',
    labelRect: { x: 12, y: 57, width: 56, height: 18 },
  },
  growth: {
    icon: { x: 92, y: 10, width: 46, height: 46 },
    label: '成长',
    labelRect: { x: 87, y: 57, width: 56, height: 18 },
  },
  activity: {
    icon: { x: 165, y: 10, width: 46, height: 46 },
    label: '活动',
    labelRect: { x: 160, y: 57, width: 56, height: 18 },
  },
  square: {
    icon: { x: 238, y: 10, width: 46, height: 46 },
    label: '广场',
    labelRect: { x: 233, y: 57, width: 56, height: 18 },
  },
  creation: {
    icon: { x: 312, y: 10, width: 46, height: 46 },
    label: '创作',
    labelRect: { x: 307, y: 57, width: 56, height: 18 },
  },
};

const iconMap: Record<string, ImageSourcePropType> = {
  index: require('../../assets/images/home/tab-home.png'),
  growth: require('../../assets/images/home/tab-growth.png'),
  activity: require('../../assets/images/home/tab-activity.png'),
  square: require('../../assets/images/home/tab-square.png'),
  creation: require('../../assets/images/home/tab-creation.png'),
};

function figmaRect(rect: { x: number; y: number; width: number; height: number }) {
  return {
    left: rect.x,
    top: rect.y,
    width: rect.width,
    height: rect.height,
  };
}

function tabHitRect(layout: { icon: { x: number; y: number; width: number; height: number }; labelRect: { x: number; y: number; width: number; height: number } }) {
  const left = Math.min(layout.icon.x, layout.labelRect.x);
  const top = Math.min(layout.icon.y, layout.labelRect.y);
  const right = Math.max(layout.icon.x + layout.icon.width, layout.labelRect.x + layout.labelRect.width);
  const bottom = Math.max(layout.icon.y + layout.icon.height, layout.labelRect.y + layout.labelRect.height);
  const width = Math.max(44, right - left);
  const height = Math.max(44, bottom - top);
  return {
    left: left - Math.max(0, (width - (right - left)) / 2),
    top: top - Math.max(0, (height - (bottom - top)) / 2),
    width,
    height,
  };
}

function TabIcon({
  focused,
  rect,
  source,
}: {
  focused: boolean;
  rect: { x: number; y: number; width: number; height: number };
  source: ImageSourcePropType;
}) {
  return (
    <View style={[styles.iconWrap, figmaRect(rect)]}>
      {focused
        ? ACTIVE_OUTLINE_OFFSETS.map((offset) => (
            <Image
              key={`${offset.x}:${offset.y}`}
              source={source}
              style={[styles.iconLayer, { left: offset.x, top: offset.y, tintColor: '#FFFFFF' }]}
              resizeMode="contain"
            />
          ))
        : null}
      <Image source={source} style={styles.iconLayer} resizeMode="contain" />
    </View>
  );
}

function TabLabel({
  focused,
  label,
  rect,
}: {
  focused: boolean;
  label: string;
  rect: { x: number; y: number; width: number; height: number };
}) {
  if (!focused) {
    return (
      <Text style={[styles.label, figmaRect(rect)]} numberOfLines={1} allowFontScaling={false}>
        {label}
      </Text>
    );
  }

  return (
    <View style={[styles.labelWrap, figmaRect(rect)]}>
      {ACTIVE_OUTLINE_OFFSETS.map((offset) => (
        <Text
          key={`${offset.x}:${offset.y}`}
          style={[styles.labelLayer, styles.labelOutline, { left: offset.x, top: offset.y }]}
          numberOfLines={1}
          allowFontScaling={false}>
          {label}
        </Text>
      ))}
      <Text style={[styles.labelLayer, styles.labelFocused]} numberOfLines={1} allowFontScaling={false}>
        {label}
      </Text>
    </View>
  );
}

export function OckiTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const fallbackViewport = useOckiFigmaViewport();
  const [hostLayout, setHostLayout] = useState<{ height: number; width: number } | null>(null);
  const transitionCoverActive = useTaskTransitionCoverStore((state) => state.active);
  const mainReturnAnimationPending = useTaskTransitionCoverStore((state) => state.mainReturnAnimationPending);
  const mainReturnAnimationKey = useTaskTransitionCoverStore((state) => state.mainReturnAnimationKey);
  const coverOpacity = useRef(new Animated.Value(transitionCoverActive ? 1 : 0)).current;
  const entranceY = useRef(new Animated.Value(mainReturnAnimationPending ? 120 : 0)).current;
  const figmaViewport = hostLayout ? resolveOckiFigmaViewport(hostLayout.width, hostLayout.height) : fallbackViewport;
  const tabbarLeft =
    figmaViewport.left + TABBAR_FIGMA_LEFT * figmaViewport.scale - (TABBAR_CANVAS.width * (1 - figmaViewport.scale)) / 2;
  const visualHostHeight = hostLayout?.height ?? OCKI_FIGMA_HEIGHT * figmaViewport.scale;
  const visualTabbarTop =
    visualHostHeight - insets.bottom - TABBAR_BOTTOM_GAP * figmaViewport.scale - TABBAR_CANVAS.height * figmaViewport.scale;
  const tabbarTop = visualTabbarTop - (TABBAR_CANVAS.height * (1 - figmaViewport.scale)) / 2;
  const visibleRoutes = state.routes
    .map((route, index) => ({ route, index }))
    .filter(({ route }) => TAB_INDEX.has(route.name))
    .sort((a, b) => (TAB_INDEX.get(a.route.name) ?? 99) - (TAB_INDEX.get(b.route.name) ?? 99));

  useEffect(() => {
    Animated.timing(coverOpacity, {
      delay: transitionCoverActive ? 0 : 260,
      duration: transitionCoverActive ? 760 : 1400,
      easing: transitionCoverActive ? Easing.in(Easing.cubic) : Easing.out(Easing.quad),
      toValue: transitionCoverActive ? 1 : 0,
      useNativeDriver: true,
    }).start();
  }, [coverOpacity, transitionCoverActive]);

  useEffect(() => {
    if (!mainReturnAnimationPending) return;
    entranceY.setValue(120);
  }, [entranceY, mainReturnAnimationPending]);

  useEffect(() => {
    if (mainReturnAnimationKey <= 0) return;
    entranceY.setValue(120);
    Animated.timing(entranceY, {
      duration: 640,
      easing: Easing.out(Easing.cubic),
      toValue: 0,
      useNativeDriver: true,
    }).start();
  }, [entranceY, mainReturnAnimationKey]);

  return (
    <View
      style={styles.host}
      pointerEvents="box-none"
      onLayout={(event) => {
        const { width, height } = event.nativeEvent.layout;
        if (width <= 0 || height <= 0) return;
        setHostLayout((current) => {
          if (current && Math.abs(current.width - width) <= 0.5 && Math.abs(current.height - height) <= 0.5) {
            return current;
          }
          return { width, height };
        });
      }}>
      <Animated.View
        style={[
          styles.shell,
          { left: tabbarLeft, top: tabbarTop, transform: [{ translateY: entranceY }, { scale: figmaViewport.scale }] },
        ]}>
        <View style={styles.row}>
          <ImageBackground source={TAB_BG} resizeMode="cover" style={[styles.tabBg, figmaRect(TABBAR_BG)]} />
          {visibleRoutes.map(({ route, index }) => {
            const focused = state.index === index;
            const layout = TAB_ITEM_LAYOUT[route.name];
            if (!focused || !layout) return null;

            return (
              <Image
                key={`${route.key}-active-bg`}
                source={ACTIVE_BG}
                style={[
                  styles.activeBg,
                  {
                    left: TAB_CENTERS[route.name as keyof typeof TAB_CENTERS] - ACTIVE_BG_RECT.width / 2,
                    top: ACTIVE_BG_RECT.y,
                    width: ACTIVE_BG_RECT.width,
                    height: ACTIVE_BG_RECT.height,
                  },
                ]}
                resizeMode="stretch"
              />
            );
          })}
          {visibleRoutes.map(({ route, index }) => {
            const focused = state.index === index;
            const layout = TAB_ITEM_LAYOUT[route.name];
            if (!layout) return null;

            return (
              <View key={`${route.key}-visuals`} pointerEvents="none">
                <TabIcon focused={focused} rect={layout.icon} source={iconMap[route.name]} />
                <TabLabel focused={focused} label={layout.label} rect={layout.labelRect} />
              </View>
            );
          })}
          {visibleRoutes.map(({ route, index }) => {
            const focused = state.index === index;
            const options = descriptors[route.key]?.options;
            const fallbackLabel =
              typeof options?.tabBarLabel === 'string' ? options.tabBarLabel : (options?.title ?? route.name);
            const layout = TAB_ITEM_LAYOUT[route.name];

            const onPress = () => {
              const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
              if (!focused && !event.defaultPrevented) {
                navigation.navigate(route.name, route.params);
              }
            };

            return (
              <Pressable
                key={route.key}
                style={[
                  styles.item,
                  layout
                    ? tabHitRect(layout)
                    : { left: (TAB_INDEX.get(route.name) ?? 0) * 72, top: 10, width: 84, height: 70 },
                ]}
                accessibilityRole="tab"
                accessibilityLabel={layout?.label ?? fallbackLabel}
                accessibilityState={{ selected: focused }}
                onPressIn={() => void playUiTap()}
                onPress={onPress}
              />
            );
          })}
        </View>
      </Animated.View>
      <Animated.View
        pointerEvents={transitionCoverActive ? 'auto' : 'none'}
        style={[styles.transitionCover, { opacity: coverOpacity }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  host: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    backgroundColor: 'transparent',
  },
  transitionCover: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#000000',
    elevation: 100,
    zIndex: 100,
  },
  shell: {
    position: 'absolute',
    width: TABBAR_CANVAS.width,
    height: TABBAR_CANVAS.height,
    backgroundColor: 'transparent',
    zIndex: 50,
    elevation: 50,
  },
  row: {
    width: TABBAR_CANVAS.width,
    height: TABBAR_CANVAS.height,
    position: 'relative',
    backgroundColor: 'transparent',
  },
  tabBg: {
    position: 'absolute',
  },
  item: {
    position: 'absolute',
    zIndex: 2,
  },
  activeBg: {
    position: 'absolute',
  },
  iconWrap: {
    position: 'absolute',
  },
  iconLayer: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: '100%',
    height: '100%',
  },
  labelWrap: {
    position: 'absolute',
  },
  label: {
    position: 'absolute',
    color: '#402615',
    fontFamily: OckiFontFamily.cartoon,
    fontSize: 15,
    fontWeight: '900',
    includeFontPadding: false,
    lineHeight: 20,
    textAlign: 'center',
  },
  labelLayer: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    fontFamily: OckiFontFamily.cartoon,
    fontSize: 15,
    fontWeight: '900',
    includeFontPadding: false,
    lineHeight: 20,
    textAlign: 'center',
  },
  labelOutline: {
    color: '#FFFFFF',
  },
  labelFocused: {
    color: '#00568F',
  },
});
