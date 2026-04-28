import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { OckiTheme, sketchCardShadow, thickBorder } from '@/constants/OckiTheme';
import { playUiTap } from '@/lib/audio/uiFeedback';


const iconMap: Record<string, keyof typeof Ionicons.glyphMap> = {
  index: 'home-outline',
  growth: 'trending-up-outline',
  square: 'chatbubble-ellipses-outline',
  tasks: 'document-text-outline',
  communications: 'mail-open-outline',
  profile: 'person-outline',
};

export function OckiTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.shell, { paddingBottom: Math.max(insets.bottom, 8) }]}>
      <View style={styles.row}>
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const options = descriptors[route.key]?.options;
          const label = typeof options?.tabBarLabel === 'string' ? options.tabBarLabel : (options?.title ?? route.name);
          const onPress = () => {
            const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!focused && !event.defaultPrevented) {
              navigation.navigate(route.name, route.params);
            }
          };

          return (
            <Pressable key={route.key} style={styles.item} onPressIn={() => void playUiTap()} onPress={onPress}>

              <View style={[styles.iconCircle, focused && styles.iconCircleFocused]}>
                <Ionicons
                  name={iconMap[route.name] ?? 'ellipse-outline'}
                  size={24}
                  color={focused ? OckiTheme.color.outlineStrong : OckiTheme.color.tabInactive}
                />
              </View>
              <Text style={[styles.label, focused && styles.labelFocused]}>{label}</Text>
              <View style={[styles.underline, focused && styles.underlineFocused]} />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    backgroundColor: OckiTheme.color.surfaceCard,
    borderTopWidth: 3,
    borderTopColor: OckiTheme.color.outlineStrong,
    paddingTop: 10,
    paddingHorizontal: 10,
    ...Platform.select({ ios: { shadowColor: '#26253B', shadowOffset: { width: 0, height: -2 }, shadowOpacity: 0.08, shadowRadius: 0 } }),
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  item: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: OckiTheme.color.surfaceCard,
    ...thickBorder,
  },
  iconCircleFocused: {
    backgroundColor: OckiTheme.color.surfaceLavender,
    ...sketchCardShadow,
  },
  label: {
    fontSize: 11,
    color: OckiTheme.color.tabInactive,
    fontWeight: '700',
  },
  labelFocused: {
    color: OckiTheme.color.outlineStrong,
  },
  underline: {
    width: 20,
    height: 4,
    borderRadius: 999,
    backgroundColor: 'transparent',
    marginTop: 2,
  },
  underlineFocused: {
    backgroundColor: OckiTheme.color.moodAiAccent,
  },
});
