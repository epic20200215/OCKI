import { useFocusEffect } from 'expo-router';
import { Children, type ReactNode, useCallback, useMemo, useState } from 'react';
import { Image, ScrollView, StyleSheet, View, type ScrollViewProps } from 'react-native';
import Svg, { Circle, Defs, Pattern, Rect } from 'react-native-svg';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MotionReveal } from '@/components/ui/OckiMotion';
import { EditableView } from '@/components/ui/editor/Editable';
import { OckiTheme } from '@/constants/OckiTheme';

type Props = {
  children: ReactNode;
  scroll?: boolean;
  topSlot?: ReactNode;
  topSlotEdgeToEdge?: boolean;
  scrollViewProps?: Omit<ScrollViewProps, 'children' | 'style' | 'contentContainerStyle'>;
  entranceAnimation?: boolean;
  topSlotEntranceAnimation?: boolean;
  homeBackground?: boolean;
};

const HOME_BG = require('../../assets/images/home/home-background.png');

function PaperGridBackground() {
  return (
    <View pointerEvents="none" style={styles.paperBg}>
      <Svg width="100%" height="100%">
        <Defs>
          <Pattern id="ocki-paper-dot" patternUnits="userSpaceOnUse" width={36} height={30}>
            <Circle cx={4} cy={4} r={1.8} fill={OckiTheme.color.paperDot} />
          </Pattern>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#ocki-paper-dot)" opacity={0.75} />
      </Svg>
    </View>
  );
}

function TopEntrance({ triggerKey, enabled, children }: { triggerKey: number; enabled: boolean; children: ReactNode }) {
  return (
    <MotionReveal
      triggerKey={triggerKey}
      disabled={!enabled}
      distance={-34}
      durationMs={300}
      scaleFrom={1}>
      {children}
    </MotionReveal>
  );
}

function SectionEntrance({
  children,
  enabled,
  index,
  triggerKey,
}: {
  children: ReactNode;
  enabled: boolean;
  index: number;
  triggerKey: number;
}) {
  return (
    <MotionReveal
      triggerKey={triggerKey}
      disabled={!enabled}
      delayMs={Math.min(index * 80, 360)}
      distance={18}
      durationMs={360}>
      {children}
    </MotionReveal>
  );
}

export function ScreenScaffold({
  children,
  scroll,
  topSlot,
  topSlotEdgeToEdge = false,
  scrollViewProps,
  entranceAnimation = false,
  topSlotEntranceAnimation,
  homeBackground = false,
}: Props) {
  const [triggerKey, setTriggerKey] = useState(0);
  useFocusEffect(
    useCallback(() => {
      if (entranceAnimation) setTriggerKey((v) => v + 1);
    }, [entranceAnimation])
  );

  const childList = useMemo(() => Children.toArray(children), [children]);
  const topSlotAnimationEnabled = topSlotEntranceAnimation ?? entranceAnimation;
  const Container = homeBackground ? View : SafeAreaView;
  const containerProps = homeBackground ? {} : { edges: ['top'] as const };
  const background = homeBackground ? (
    <Image source={HOME_BG} style={styles.homeBg} resizeMode="cover" />
  ) : (
    <PaperGridBackground />
  );

  if (scroll) {
    return (
      <Container style={styles.safe} {...containerProps}>
        <View style={styles.inner}>
          {background}
          {topSlot ? (
            <TopEntrance triggerKey={triggerKey} enabled={topSlotAnimationEnabled}>
              <EditableView
                editorKey="scaffold.v2.top-slot"
                style={[styles.topSlot, topSlotEdgeToEdge && styles.topSlotEdgeToEdge]}>
                {topSlot}
              </EditableView>
            </TopEntrance>
          ) : null}
          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
            {...scrollViewProps}>
            <View style={styles.scrollChildren}>
              {childList.map((child, index) => (
                <SectionEntrance
                  key={`section-${index}`}
                  enabled={entranceAnimation}
                  index={index}
                  triggerKey={triggerKey}>
                  <EditableView editorKey={`scaffold.v2.section.${index}`} style={styles.sectionWrap}>
                    {child}
                  </EditableView>
                </SectionEntrance>
              ))}
            </View>
          </ScrollView>
        </View>
      </Container>
    );
  }

  return (
    <Container style={styles.safe} {...containerProps}>
      <View style={styles.inner}>
        {background}
        {topSlot ? (
          <TopEntrance triggerKey={triggerKey} enabled={topSlotAnimationEnabled}>
            <EditableView
              editorKey="scaffold.v2.top-slot.static"
              style={[styles.topSlot, topSlotEdgeToEdge && styles.topSlotEdgeToEdge]}>
              {topSlot}
            </EditableView>
          </TopEntrance>
        ) : null}
        <View style={styles.staticChildren}>{children}</View>
      </View>
    </Container>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: OckiTheme.color.surfaceBackground,
  },
  inner: {
    flex: 1,
    backgroundColor: OckiTheme.color.surfaceBackground,
  },
  paperBg: {
    ...StyleSheet.absoluteFillObject,
  },
  homeBg: {
    position: 'absolute',
    left: '-4%',
    top: '-2%',
    width: '108%',
    height: '104%',
  },
  topSlot: {
    paddingHorizontal: OckiTheme.spacing.screenHorizontal,
    paddingTop: 12,
    paddingBottom: 6,
    backgroundColor: 'transparent',
  },
  topSlotEdgeToEdge: {
    height: 120,
    paddingHorizontal: 0,
    paddingTop: 0,
    paddingBottom: 0,
    alignItems: 'center',
  },
  scrollContent: {
    paddingBottom: OckiTheme.spacing.module * 2,
    flexGrow: 1,
    backgroundColor: 'transparent',
  },
  scrollChildren: {
    minHeight: '100%',
    paddingHorizontal: OckiTheme.spacing.screenHorizontal,
  },
  staticChildren: {
    flex: 1,
    paddingHorizontal: OckiTheme.spacing.screenHorizontal,
  },
  sectionWrap: {
    width: '100%',
  },
});
