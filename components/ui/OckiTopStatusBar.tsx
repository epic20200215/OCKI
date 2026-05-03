import { useRouter } from 'expo-router';
import { Image, ImageBackground, StyleSheet, Text, useWindowDimensions, View, type ImageSourcePropType } from 'react-native';

import { MotionPressable } from '@/components/ui/OckiMotion';
import { playUiTap } from '@/lib/audio/uiFeedback';
import { getEconomyConfig } from '@/lib/config/appConfig';
import { homeLayoutNode } from '@/lib/home/homeLayout';
import { useEnergyStore } from '@/lib/stores/energyStore';
import { useUserStore } from '@/lib/stores/userStore';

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
const TOP_BAR_BASE_WIDTH = 393;

const TOP_BAR_ELEMENTS = {
  flameHit: { x: 88, y: 44, width: 70, height: 44 },
  flameText: { x: 124, y: 49, width: 40, height: 28, fontSize: 18, lineHeight: 24 },
  gemText: { x: 215, y: 50, width: 74, height: 28, fontSize: 18, lineHeight: 24 },
  energyText: { x: 320, y: 52, width: 66, height: 24, fontSize: 15, lineHeight: 20 },
  gemHit: { x: 172, y: 44, width: 112, height: 44 },
  energyHit: { x: 287, y: 44, width: 96, height: 44 },
} as const;

function relativeFrameRect(rect: { x: number; y: number; width: number; height: number }, scale: number) {
  return {
    left: Math.round((rect.x - TOP_BAR_FRAME_NODE.x) * scale),
    top: Math.round((rect.y - TOP_BAR_FRAME_NODE.y) * scale),
    width: Math.round(rect.width * scale),
    height: Math.round(rect.height * scale),
  };
}

export function OckiTopStatusBar(_: TopBarProps) {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const streak = useUserStore((s) => s.streak);
  const gems = useUserStore((s) => s.gems);
  const energy = useEnergyStore((s) => s.current);
  const maxEnergy = getEconomyConfig().MAX_ENERGY;
  const playerAvatarSource = PLAYER_OCKI_AVATARS[DEFAULT_PLAYER_OCKI_AVATAR];
  const scale = Math.min(1, Math.max(0.84, width / TOP_BAR_BASE_WIDTH));
  const frameWidth = Math.round(TOP_BAR_FRAME_NODE.width * scale);
  const frameHeight = Math.round(TOP_BAR_FRAME_NODE.height * scale);
  const frameOffsetX = Math.round(TOP_BAR_FRAME_NODE.x * scale);
  const avatarRect = relativeFrameRect(homeLayoutNode('home.top-player-avatar'), scale);
  const avatarRadius = avatarRect.width / 2;
  const topIconStyle = (id: string) => {
    const node = homeLayoutNode(id);
    return relativeFrameRect(node, scale);
  };
  const topTextStyle = (rect: (typeof TOP_BAR_ELEMENTS)[keyof typeof TOP_BAR_ELEMENTS]) => ({
    left: Math.round((rect.x - TOP_BAR_FRAME_NODE.x) * scale),
    top: Math.round((rect.y - TOP_BAR_FRAME_NODE.y) * scale),
    width: Math.round(rect.width * scale),
    height: Math.round(rect.height * scale),
    fontSize: Math.max(13, Math.round(('fontSize' in rect ? rect.fontSize : 16) * scale)),
    lineHeight: Math.max(17, Math.round(('lineHeight' in rect ? rect.lineHeight : 20) * scale)),
  });

  return (
    <View style={[styles.row, { height: frameHeight, transform: [{ translateX: frameOffsetX / 2 }] }]}>
      <ImageBackground source={TOP_BAR_FRAME} resizeMode="stretch" style={[styles.frame, { width: frameWidth, height: frameHeight }]}>
        <MotionPressable
          style={[styles.avatarPressable, avatarRect, { borderRadius: avatarRadius }]}
          onPressIn={() => void playUiTap()}
          onPress={() => router.push('/profile')}>
          <Image source={playerAvatarSource} style={styles.avatarImage} resizeMode="cover" />
        </MotionPressable>

        <Image source={FLAME_ICON} style={[styles.icon, topIconStyle('home.top-icon-flame')]} resizeMode="contain" />
        <Image source={GEM_ICON} style={[styles.icon, topIconStyle('home.top-icon-gem')]} resizeMode="contain" />
        <Image source={PLUS_ICON} style={[styles.icon, topIconStyle('home.top-gem-plus')]} resizeMode="contain" />
        <Image source={ENERGY_ICON} style={[styles.icon, topIconStyle('home.top-icon-energy')]} resizeMode="contain" />
        <Image source={PLUS_ICON} style={[styles.icon, topIconStyle('home.top-energy-plus')]} resizeMode="contain" />

        <Text style={[styles.valueText, topTextStyle(TOP_BAR_ELEMENTS.flameText)]} numberOfLines={1} allowFontScaling={false}>
          {Math.min(999, streak)}
        </Text>
        <Text style={[styles.valueText, topTextStyle(TOP_BAR_ELEMENTS.gemText)]} numberOfLines={1} allowFontScaling={false}>
          {Math.min(9999, gems).toLocaleString('en-US')}
        </Text>
        <Text style={[styles.valueText, styles.energyText, topTextStyle(TOP_BAR_ELEMENTS.energyText)]} numberOfLines={1} allowFontScaling={false}>
          {Math.min(999, energy)}/{maxEnergy}
        </Text>

        <MotionPressable
          style={[styles.hitTarget, relativeFrameRect(TOP_BAR_ELEMENTS.flameHit, scale)]}
          onPressIn={() => void playUiTap()}
          onPress={() => router.push('/streak-calendar')}>
          <View />
        </MotionPressable>
        <MotionPressable style={[styles.hitTarget, relativeFrameRect(TOP_BAR_ELEMENTS.gemHit, scale)]} onPressIn={() => void playUiTap()}>
          <View />
        </MotionPressable>
        <MotionPressable
          style={[styles.hitTarget, relativeFrameRect(TOP_BAR_ELEMENTS.energyHit, scale)]}
          onPressIn={() => void playUiTap()}
          onPress={() => router.push('/energy-low')}>
          <View />
        </MotionPressable>
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  frame: {
    position: 'relative',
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
    color: '#1F243F',
    fontWeight: '900',
    includeFontPadding: false,
    textAlign: 'left',
    textAlignVertical: 'center',
  },
  energyText: {
    color: '#0F1736',
  },
});
