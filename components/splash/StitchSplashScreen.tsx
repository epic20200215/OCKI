import { Image, Platform, StatusBar, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { OckiTheme } from '@/constants/OckiTheme';

const BG = OckiTheme.color.surfaceBackground;
const START_IMAGE_SOURCE = require('../../assets/images/ocki-start.png');
const ART_BOX_RATIO = 0.8;

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

export function StitchSplashScreen() {
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const horizontalPadding = clamp(windowWidth * 0.08, 20, 36);
  const artWidth = Math.min(windowWidth - horizontalPadding * 2, 560);
  const artHeight = Math.min(windowHeight * 0.54, artWidth / ART_BOX_RATIO);
  const titleSize = clamp(windowWidth * 0.1, 36, 54);
  const subtitleSize = clamp(windowWidth * 0.038, 13, 18);

  return (
    <View style={styles.root} accessibilityLabel="OCKI splash">
      <StatusBar
        barStyle="dark-content"
        backgroundColor={BG}
        translucent={Platform.OS === 'android'}
      />

      <View style={styles.topRibbon} />
      <View style={styles.bottomRibbon} />
      <View style={styles.leftPatch} />
      <View style={styles.rightPatch} />

      <View style={[styles.content, { paddingHorizontal: horizontalPadding }]}>
        <View style={styles.brandBlock}>
          <View style={styles.brandPill}>
            <View style={styles.brandDot} />
            <Text style={styles.brandPillText}>OCKI AI LEARNING WORLD</Text>
          </View>
          <Text style={[styles.title, { fontSize: titleSize }]}>OCKI</Text>
          <Text style={[styles.subtitle, { fontSize: subtitleSize }]}>奥奇冒险正在展开</Text>
        </View>

        <View style={[styles.artStage, { width: artWidth, height: artHeight }]}>
          <View style={styles.stageShadow} />
          <View style={styles.stagePatchLarge} />
          <View style={styles.stagePatchSmall} />
          <View style={styles.stageTicket} />
          <Image
            source={START_IMAGE_SOURCE}
            style={styles.artImage}
            resizeMode="contain"
          />
          <View style={styles.stitchRow}>
            {Array.from({ length: 9 }).map((_, index) => (
              <View key={index} style={styles.stitchDot} />
            ))}
          </View>
        </View>

        <View style={styles.footerBand}>
          <View style={styles.footerAccent} />
          <Text style={[styles.footerText, { fontSize: subtitleSize }]}>任务、地图、伙伴即将接入</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: BG,
    overflow: 'hidden',
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 74,
    paddingBottom: 44,
  },
  topRibbon: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 92,
    backgroundColor: '#EEE7FB',
  },
  bottomRibbon: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 132,
    backgroundColor: '#F4EEFF',
  },
  leftPatch: {
    position: 'absolute',
    left: -36,
    top: '24%',
    width: 116,
    height: 200,
    borderRadius: 32,
    backgroundColor: '#CFE5FB',
    transform: [{ rotate: '-10deg' }],
    opacity: 0.7,
  },
  rightPatch: {
    position: 'absolute',
    right: -26,
    top: '36%',
    width: 108,
    height: 176,
    borderRadius: 28,
    backgroundColor: '#F7E6C8',
    transform: [{ rotate: '12deg' }],
    opacity: 0.78,
  },
  brandBlock: {
    alignItems: 'center',
    gap: 10,
  },
  brandPill: {
    minHeight: 32,
    paddingHorizontal: 14,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFF8EF',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  brandDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: OckiTheme.color.brandPrimary,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
  },
  brandPillText: {
    color: OckiTheme.color.textPrimary,
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0,
  },
  title: {
    color: OckiTheme.color.textPrimary,
    fontWeight: '900',
    letterSpacing: 0,
    lineHeight: 56,
  },
  subtitle: {
    color: OckiTheme.color.textSecondary,
    fontWeight: '700',
    letterSpacing: 0,
  },
  artStage: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stageShadow: {
    position: 'absolute',
    inset: 24,
    borderRadius: 40,
    backgroundColor: '#C7BEE0',
    opacity: 0.42,
    transform: [{ translateY: 18 }],
  },
  stagePatchLarge: {
    position: 'absolute',
    inset: 0,
    borderRadius: 44,
    backgroundColor: '#F7F1FF',
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
  },
  stagePatchSmall: {
    position: 'absolute',
    inset: 18,
    borderRadius: 32,
    backgroundColor: '#EADFF8',
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    borderStyle: 'dashed',
    opacity: 0.9,
  },
  stageTicket: {
    position: 'absolute',
    top: 18,
    right: 24,
    width: 76,
    height: 34,
    borderRadius: 16,
    backgroundColor: '#FFEAA8',
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    transform: [{ rotate: '8deg' }],
  },
  artImage: {
    width: '88%',
    height: '88%',
  },
  stitchRow: {
    position: 'absolute',
    bottom: 18,
    flexDirection: 'row',
    gap: 8,
  },
  stitchDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: OckiTheme.color.paperDot,
    borderWidth: 1.5,
    borderColor: OckiTheme.color.outlineStrong,
  },
  footerBand: {
    alignItems: 'center',
    gap: 10,
  },
  footerAccent: {
    width: 74,
    height: 8,
    borderRadius: 4,
    backgroundColor: OckiTheme.color.brandPrimary,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
  },
  footerText: {
    color: OckiTheme.color.textPrimary,
    fontWeight: '800',
    letterSpacing: 0,
    textAlign: 'center',
  },
});
