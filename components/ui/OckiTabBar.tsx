import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { Image, ImageBackground, Pressable, StyleSheet, Text, View, type ImageSourcePropType } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { playUiTap } from '@/lib/audio/uiFeedback';
import { homeLayoutNode } from '@/lib/home/homeLayout';

const TAB_ORDER = ['index', 'growth', 'activity', 'square', 'creation'] as const;
const TAB_INDEX = new Map<string, number>(TAB_ORDER.map((name, index) => [name, index]));

const TAB_BG = require('../../assets/images/home/tabbar-bg.png');
const ACTIVE_BG = require('../../assets/images/home/tab-active-bg.png');
const TABBAR_BG_NODE = homeLayoutNode('home.tabbar-bg');
const TAB_ACTIVE_BG_NODE = homeLayoutNode('home.tab-active-bg');

const TAB_ITEM_LAYOUT: Record<
  string,
  {
    iconNodeId: string;
    label: string;
    labelRect: { x: number; y: number; width: number; height: number };
  }
> = {
  index: {
    iconNodeId: 'home.tab-home',
    label: '首页',
    labelRect: { x: 36, y: 817, width: 48, height: 24 },
  },
  growth: {
    iconNodeId: 'home.tab-growth',
    label: '成长',
    labelRect: { x: 106, y: 820, width: 48, height: 22 },
  },
  activity: {
    iconNodeId: 'home.tab-activity',
    label: '活动',
    labelRect: { x: 178, y: 820, width: 48, height: 22 },
  },
  square: {
    iconNodeId: 'home.tab-square',
    label: '广场',
    labelRect: { x: 250, y: 820, width: 48, height: 22 },
  },
  creation: {
    iconNodeId: 'home.tab-creation',
    label: '创作',
    labelRect: { x: 319, y: 820, width: 48, height: 22 },
  },
};

const iconMap: Record<string, ImageSourcePropType> = {
  index: require('../../assets/images/home/tab-home.png'),
  growth: require('../../assets/images/home/tab-growth.png'),
  activity: require('../../assets/images/home/tab-activity.png'),
  square: require('../../assets/images/home/tab-square.png'),
  creation: require('../../assets/images/home/tab-creation.png'),
};

function relativeTabRect(rect: { x: number; y: number; width: number; height: number }) {
  return {
    left: rect.x - TABBAR_BG_NODE.x,
    top: rect.y - TABBAR_BG_NODE.y,
    width: rect.width,
    height: rect.height,
  };
}

export function OckiTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const visibleRoutes = state.routes
    .map((route, index) => ({ route, index }))
    .filter(({ route }) => TAB_INDEX.has(route.name))
    .sort((a, b) => (TAB_INDEX.get(a.route.name) ?? 99) - (TAB_INDEX.get(b.route.name) ?? 99));

  return (
    <View style={[styles.shell, { paddingBottom: Math.max(insets.bottom, 8) }]}>
      <ImageBackground source={TAB_BG} resizeMode="stretch" style={styles.row}>
        {visibleRoutes.map(({ route, index }) => {
          const focused = state.index === index;
          const layout = TAB_ITEM_LAYOUT[route.name];
          if (!focused || !layout) return null;
          const iconRect = relativeTabRect(homeLayoutNode(layout.iconNodeId));
          return (
            <Image
              key={`${route.key}-active-bg`}
              source={ACTIVE_BG}
              style={[styles.activeBg, relativeTabRect(TAB_ACTIVE_BG_NODE), { left: iconRect.left - 7 }]}
              resizeMode="stretch"
            />
          );
        })}
        {visibleRoutes.map(({ route, index }) => {
          const focused = state.index === index;
          const layout = TAB_ITEM_LAYOUT[route.name];
          if (!layout) return null;
          const iconRect = relativeTabRect(homeLayoutNode(layout.iconNodeId));
          const labelRect = relativeTabRect(layout.labelRect);
          return (
            <View key={`${route.key}-visuals`} pointerEvents="none">
              <Image source={iconMap[route.name]} style={[styles.icon, iconRect]} resizeMode="contain" />
              <Text style={[styles.label, labelRect, focused && styles.labelFocused]} numberOfLines={1} allowFontScaling={false}>
                {layout.label}
              </Text>
            </View>
          );
        })}
        {visibleRoutes.map(({ route, index }) => {
          const focused = state.index === index;
          const options = descriptors[route.key]?.options;
          const fallbackLabel =
            typeof options?.tabBarLabel === 'string' ? options.tabBarLabel : (options?.title ?? route.name);
          const layout = TAB_ITEM_LAYOUT[route.name];
          const labelRect = layout ? relativeTabRect(layout.labelRect) : null;
          const hitLeft = labelRect ? labelRect.left - 9 : TAB_INDEX.get(route.name) ?? 0;

          const onPress = () => {
            const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!focused && !event.defaultPrevented) {
              navigation.navigate(route.name, route.params);
            }
          };

          return (
            <Pressable
              key={route.key}
              style={[styles.item, { left: hitLeft }]}
              accessibilityRole="tab"
              accessibilityLabel={layout?.label ?? fallbackLabel}
              accessibilityState={{ selected: focused }}
              onPressIn={() => void playUiTap()}
              onPress={onPress}
            />
          );
        })}
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    alignItems: 'center',
    backgroundColor: 'transparent',
    paddingTop: 0,
  },
  row: {
    width: TABBAR_BG_NODE.width,
    height: TABBAR_BG_NODE.height,
    position: 'relative',
  },
  item: {
    position: 'absolute',
    top: 0,
    width: 66,
    height: '100%',
  },
  activeBg: {
    position: 'absolute',
  },
  icon: {
    position: 'absolute',
  },
  label: {
    position: 'absolute',
    color: '#5C432E',
    fontSize: 17,
    fontWeight: '900',
    includeFontPadding: false,
    lineHeight: 22,
    textAlign: 'center',
  },
  labelFocused: {
    color: '#1683D8',
  },
});
