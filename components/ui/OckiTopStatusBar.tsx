import { useRouter } from 'expo-router';
import { useEffect, useRef } from 'react';
import { Animated, Easing, Image, ImageBackground, StyleSheet, Text, View, type ImageSourcePropType } from 'react-native';

import { MotionPressable } from '@/components/ui/OckiMotion';
import { playUiTap } from '@/lib/audio/uiFeedback';
import { getEconomyConfig } from '@/lib/config/appConfig';
import { homeLayoutNode } from '@/lib/home/homeLayout';
import { useEnergyStore } from '@/lib/stores/energyStore';
import { useUserStore } from '@/lib/stores/userStore';
import { OckiFontFamily } from '@/lib/theme/typography';
import { useTaskTransitionCoverStore } from '@/lib/ui/taskTransitionCoverStore';

type TopBarProps = Record<string, never>;

const TOP_BAR_FRAME = require('../../assets/images/home/top-bar-frame.png');
const FLAME_ICON = require('../../assets/images/home/icon-flame.png');
const GEM_ICON = require('../../assets/images/home/icon-gem.png');
const ENERGY_ICON = require('../../assets/images/home/icon-energy.png');
const PLUS_ICON = require('../../assets/images/home/icon-plus.png');
type PlayerOckiAvatarVariant = 'male' | 'female';

const PLAYER_OCKI_AVATARS = {
  male: require('../../assets/images/ocki-male.png') as ImageSourcePropType,
  female: require('../../assets/images/ocki-female.png') as ImageSourcePropType,
} satisfies Record<PlayerOckiAvatarVariant, ImageSourcePropType>;

const DEFAULT_PLAYER_OCKI_AVATAR: PlayerOckiAvatarVariant = 'male';

const TOP_BAR_FRAME_NODE = homeLayoutNode('home.top-bar-frame');
const TOP_BAR_CANVAS_WIDTH = 385;
const TOP_BAR_CANVAS_HEIGHT = 120;
const TOP_BAR_FONT_FAMILY = OckiFontFamily.uiBold;

const TOP_BAR_ELEMENTS = {
  flameHit: { x: 74, y: 45, width: 73, height: 46 },
  flameText: { x: 97, y: 53, width: 40, height: 30, fontSize: 18, lineHeight: 26.4 },
  gemText: { x: 179, y: 53, width: 54, height: 30, fontSize: 18, lineHeight: 26.4 },
  energyText: { x: 289, y: 53, width: 54, height: 30, fontSize: 18, lineHeight: 26.4 },
  gemHit: { x: 152, y: 45, width: 102, height: 46 },
  energyHit: { x: 267, y: 45, width: 103, height: 46 },
} as const;

function scaledRect(rect: { x: number; y: number; width: number; height: number }, scale: number) {
  return {
    left: Math.round(rect.x * scale),
    top: Math.round(rect.y * scale),
    width: Math.round(rect.width * scale),
    height: Math.round(rect.height * scale),
  };
}

function resourceTextMetrics(text: string) {
  if (text.length <= 5) return { fontSize: 18, lineHeight: 26.4 };
  if (text.length <= 6) return { fontSize: 15, lineHeight: 22 };
  if (text.length <= 7) return { fontSize: 13, lineHeight: 19 };
  return { fontSize: 11, lineHeight: 17 };
}

export function OckiTopStatusBar(_: TopBarProps) {
  const router = useRouter();
  const mainReturnAnimationPending = useTaskTransitionCoverStore((state) => state.mainReturnAnimationPending);
  const entranceY = useRef(new Animated.Value(mainReturnAnimationPending ? -TOP_BAR_CANVAS_HEIGHT : 0)).current;
  const mainReturnAnimationKey = useTaskTransitionCoverStore((state) => state.mainReturnAnimationKey);
  const streak = useUserStore((s) => s.streak);
  const gems = useUserStore((s) => s.gems);
  const energy = useEnergyStore((s) => s.current);
  const maxEnergy = getEconomyConfig().MAX_ENERGY;
  const displayStreak = streak.toLocaleString('en-US');
  const displayGems = gems.toLocaleString('en-US');
  const displayEnergy = `${energy}/${maxEnergy}`;
  const flameMetrics = resourceTextMetrics(displayStreak);
  const gemMetrics = resourceTextMetrics(displayGems);
  const energyMetrics = resourceTextMetrics(displayEnergy);
  const playerAvatarSource = PLAYER_OCKI_AVATARS[DEFAULT_PLAYER_OCKI_AVATAR];
  const baseAvatarRect = scaledRect(homeLayoutNode('home.top-player-avatar'), 1);
  const avatarRect = { ...baseAvatarRect, left: baseAvatarRect.left - 2 };
  const avatarRadius = avatarRect.width / 2;
  const topIconStyle = (id: string) => {
    const node = homeLayoutNode(id);
    return scaledRect(node, 1);
  };
  const topPlusStyle = (id: string) => {
    const node = homeLayoutNode(id);
    return {
      left: node.x - 2,
      top: node.y - 4,
      width: node.width + 5,
      height: node.height + 5,
    };
  };
  const topTextStyle = (rect: (typeof TOP_BAR_ELEMENTS)[keyof typeof TOP_BAR_ELEMENTS]) => ({
    left: rect.x,
    top: rect.y,
    width: rect.width,
    height: rect.height,
    fontSize: 'fontSize' in rect ? rect.fontSize : 16,
    lineHeight: 'lineHeight' in rect ? rect.lineHeight : 20,
  });

  useEffect(() => {
    if (!mainReturnAnimationPending) return;
    entranceY.setValue(-TOP_BAR_CANVAS_HEIGHT);
  }, [entranceY, mainReturnAnimationPending]);

  useEffect(() => {
    if (mainReturnAnimationKey <= 0) return;
    entranceY.setValue(-TOP_BAR_CANVAS_HEIGHT);
    Animated.timing(entranceY, {
      duration: 640,
      easing: Easing.out(Easing.cubic),
      toValue: 0,
      useNativeDriver: true,
    }).start();
  }, [entranceY, mainReturnAnimationKey]);

  return (
    <Animated.View style={[styles.row, { transform: [{ translateY: entranceY }] }]}>
      <View style={styles.canvas}>
        <ImageBackground source={TOP_BAR_FRAME} resizeMode="stretch" style={[styles.frame, scaledRect(TOP_BAR_FRAME_NODE, 1)]} />
        <MotionPressable
          style={[styles.avatarPressable, avatarRect, { borderRadius: avatarRadius }]}
          onPressIn={() => void playUiTap()}
          onPress={() => router.push('/profile')}>
          <Image source={playerAvatarSource} style={styles.avatarImage} resizeMode="cover" />
        </MotionPressable>

        <Image source={FLAME_ICON} style={[styles.icon, topIconStyle('home.top-icon-flame')]} resizeMode="contain" />
        <Image source={GEM_ICON} style={[styles.icon, topIconStyle('home.top-icon-gem')]} resizeMode="contain" />
        <Image source={PLUS_ICON} style={[styles.icon, topPlusStyle('home.top-gem-plus')]} resizeMode="contain" />
        <Image source={ENERGY_ICON} style={[styles.icon, topIconStyle('home.top-icon-energy')]} resizeMode="contain" />
        <Image source={PLUS_ICON} style={[styles.icon, topPlusStyle('home.top-energy-plus')]} resizeMode="contain" />

        <Text
          style={[styles.valueText, topTextStyle(TOP_BAR_ELEMENTS.flameText), flameMetrics]}
          numberOfLines={1}
          allowFontScaling={false}
          adjustsFontSizeToFit
          minimumFontScale={0.55}>
          {displayStreak}
        </Text>
        <Text
          style={[styles.valueText, topTextStyle(TOP_BAR_ELEMENTS.gemText), gemMetrics]}
          numberOfLines={1}
          allowFontScaling={false}
          adjustsFontSizeToFit
          minimumFontScale={0.55}>
          {displayGems}
        </Text>
        <Text
          style={[
            styles.valueText,
            styles.energyText,
            topTextStyle(TOP_BAR_ELEMENTS.energyText),
            energyMetrics,
          ]}
          numberOfLines={1}
          allowFontScaling={false}
          adjustsFontSizeToFit
          minimumFontScale={0.55}>
          {displayEnergy}
        </Text>

        <MotionPressable
          style={[styles.hitTarget, scaledRect(TOP_BAR_ELEMENTS.flameHit, 1)]}
          onPressIn={() => void playUiTap()}
          onPress={() => router.push('/streak-calendar')}>
          <View />
        </MotionPressable>
        <MotionPressable style={[styles.hitTarget, scaledRect(TOP_BAR_ELEMENTS.gemHit, 1)]} onPressIn={() => void playUiTap()}>
          <View />
        </MotionPressable>
        <MotionPressable
          style={[styles.hitTarget, scaledRect(TOP_BAR_ELEMENTS.energyHit, 1)]}
          onPressIn={() => void playUiTap()}
          onPress={() => router.push('/energy-low')}>
          <View />
        </MotionPressable>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: 'flex-end',
    justifyContent: 'center',
    height: TOP_BAR_CANVAS_HEIGHT,
  },
  canvas: {
    width: TOP_BAR_CANVAS_WIDTH,
    height: TOP_BAR_CANVAS_HEIGHT,
    position: 'relative',
    overflow: 'visible',
  },
  frame: {
    position: 'absolute',
    overflow: 'visible',
  },
  avatarPressable: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  hitTarget: {
    position: 'absolute',
  },
  icon: {
    position: 'absolute',
  },
  valueText: {
    position: 'absolute',
    color: '#281307',
    fontFamily: TOP_BAR_FONT_FAMILY,
    fontWeight: '500',
    includeFontPadding: false,
    textAlign: 'center',
    textAlignVertical: 'center',
  },
  energyText: {
    color: '#281307',
  },
});
