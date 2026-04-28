import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useCallback, useEffect, useRef, useState } from 'react';
import Svg, { Circle, Line, Polygon } from 'react-native-svg';

import { getOckiIconDimensions, OckiIcon } from '@/components/ui/OckiIcon';
import { type AbilityKey } from '@/constants/abilityVisual';
import { OckiTheme } from '@/constants/OckiTheme';

import type { SixAbilities } from '@/lib/domain/rank';

const ORDER: AbilityKey[] = ['autonomy', 'questioning', 'judgment', 'creativity', 'perception', 'collaboration'];
const GAP = 5;






type Props = {
  abilities: SixAbilities;
  labels: Record<AbilityKey, string>;
  size?: number;
  maxValue?: number;
};

export function SixAbilityRadar({ abilities, labels, size = 214, maxValue = 10 }: Props) {
  const { t } = useTranslation();
  const canvasWidth = size + 152;
  const canvasHeight = size + 56;
  const cx = canvasWidth / 2;
  const cy = canvasHeight / 2 + 4;
  const maxR = size * 0.34;
  const iconR = maxR + 14;
  const safeMax = Math.max(1, maxValue);
  const rings = [0.2, 0.4, 0.6, 0.8, 1];
  const tipText: Record<AbilityKey, string> = {
    autonomy: t('growth.radar_tip_autonomy', { defaultValue: '知道自己要什么' }),
    questioning: t('growth.radar_tip_questioning', { defaultValue: '能发现值得解决的好问题' }),
    judgment: t('growth.radar_tip_judgment', { defaultValue: '能做出负责任的选择' }),
    creativity: t('growth.radar_tip_creativity', { defaultValue: '能把想法做出来' }),
    perception: t('growth.radar_tip_perception', { defaultValue: '能感受到数据看不见的东西' }),
    collaboration: t('growth.radar_tip_collaboration', { defaultValue: '能和人、和AI高效合作' }),
  };

  const [labelSizes, setLabelSizes] = useState<Record<AbilityKey, { width: number; height: number }>>({
    autonomy: { width: 56, height: 20 },
    questioning: { width: 56, height: 20 },
    judgment: { width: 56, height: 20 },
    creativity: { width: 56, height: 20 },
    perception: { width: 56, height: 20 },
    collaboration: { width: 56, height: 20 },
  });
  const [activeTipKey, setActiveTipKey] = useState<AbilityKey | null>(null);
  const tipOpacity = useRef(new Animated.Value(0)).current;
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (hideTimerRef.current) {
        clearTimeout(hideTimerRef.current);
      }
    };
  }, []);

  const axis = ORDER.map((key, i) => {
    const angle = (Math.PI * 2 * i) / ORDER.length - Math.PI / 2;
    const x = cx + Math.cos(angle) * maxR;
    const y = cy + Math.sin(angle) * maxR;
    const ix = cx + Math.cos(angle) * iconR;
    const iy = cy + Math.sin(angle) * iconR;
    const dim = getOckiIconDimensions(key);
    const iconLeft = ix - dim.width / 2;
    const iconTop = iy - dim.height / 2;
    return { key, angle, x, y, ix, iy, dim, iconLeft, iconTop };
  });

  const getLabelPosition = useCallback(
    (item: (typeof axis)[number]) => {
      const sizeInfo = labelSizes[item.key];
      const iconCenterX = item.iconLeft + item.dim.width / 2;
      const iconCenterY = item.iconTop + item.dim.height / 2;

      switch (item.key) {
        case 'autonomy':
          return { left: iconCenterX - sizeInfo.width / 2, top: item.iconTop - GAP - sizeInfo.height };
        case 'creativity':
          return { left: iconCenterX - sizeInfo.width / 2, top: item.iconTop + item.dim.height + GAP };
        case 'questioning':
        case 'judgment':
          return { left: item.iconLeft + item.dim.width + GAP, top: iconCenterY - sizeInfo.height / 2 };
        case 'collaboration':
        case 'perception':
          return { left: item.iconLeft - GAP - sizeInfo.width, top: iconCenterY - sizeInfo.height / 2 };
      }
    },
    [labelSizes],
  );

  const onPressLabel = useCallback(
    (key: AbilityKey) => {
      if (hideTimerRef.current) {
        clearTimeout(hideTimerRef.current);
      }
      tipOpacity.stopAnimation();
      tipOpacity.setValue(1);
      setActiveTipKey(key);

      hideTimerRef.current = setTimeout(() => {
        Animated.timing(tipOpacity, {
          toValue: 0,
          duration: 420,
          useNativeDriver: true,
        }).start(({ finished }) => {
          if (finished) {
            setActiveTipKey(null);
          }
        });
      }, 3000);
    },
    [tipOpacity],
  );

  const valuePoints = axis
    .map(({ key, angle }) => {
      const ratio = Math.max(0, Math.min(1, abilities[key] / safeMax));
      const x = cx + Math.cos(angle) * maxR * ratio;
      const y = cy + Math.sin(angle) * maxR * ratio;
      return `${x},${y}`;
    })
    .join(' ');

  const activeTipPosition =
    activeTipKey === null
      ? null
      : (() => {
          const item = axis.find((a) => a.key === activeTipKey);
          if (!item) {
            return null;
          }
          const p = getLabelPosition(item);
          return {
            left: Math.max(8, Math.min(canvasWidth - 180, p.left + labelSizes[activeTipKey].width / 2 - 90)),
            top: Math.max(4, p.top - 40),
          };
        })();

  return (
    <View style={styles.wrap}>
      <View style={[styles.canvas, { width: canvasWidth, height: canvasHeight }]}>
        <Svg width={canvasWidth} height={canvasHeight}>
          {rings.map((ratio) => {
            const points = axis
              .map(({ angle }) => {
                const x = cx + Math.cos(angle) * maxR * ratio;
                const y = cy + Math.sin(angle) * maxR * ratio;
                return `${x},${y}`;
              })
              .join(' ');
            return <Polygon key={`ring-${ratio}`} points={points} fill="none" stroke="#68708C" strokeDasharray="4 4" strokeWidth={1.4} />;
          })}

          {axis.map((a) => (
            <Line key={`axis-${a.key}`} x1={cx} y1={cy} x2={a.x} y2={a.y} stroke="#68708C" strokeDasharray="4 4" strokeWidth={1.4} />
          ))}

          <Polygon points={valuePoints} fill="#A7A4FF88" stroke="#1F2445" strokeWidth={3} />
          {axis.map((a) => (
            <Circle key={`pt-${a.key}`} cx={cx + Math.cos(a.angle) * maxR * Math.max(0, Math.min(1, abilities[a.key] / safeMax))} cy={cy + Math.sin(a.angle) * maxR * Math.max(0, Math.min(1, abilities[a.key] / safeMax))} r={3} fill="#1F2445" />
          ))}
        </Svg>

        {axis.map((a) => (
          <View key={`ic-${a.key}`} style={[styles.radarIconWrap, { left: a.iconLeft, top: a.iconTop, width: a.dim.width, height: a.dim.height }]}>
            <OckiIcon name={a.key} />
          </View>
        ))}

        {axis.map((a) => {
          const p = getLabelPosition(a);
          return (
            <Pressable
              key={`lb-${a.key}`}
              style={[styles.labelWrap, { left: p.left, top: p.top }]}
              onPress={() => onPressLabel(a.key)}
              onLayout={(e) => {
                const { width, height } = e.nativeEvent.layout;
                setLabelSizes((prev) => {
                  const current = prev[a.key];
                  if (current.width === width && current.height === height) {
                    return prev;
                  }
                  return { ...prev, [a.key]: { width, height } };
                });
              }}
            >
              <Text style={styles.labelText}>{labels[a.key]}</Text>
            </Pressable>
          );
        })}

        {activeTipKey && activeTipPosition ? (
          <Animated.View style={[styles.tipBubble, activeTipPosition, { opacity: tipOpacity }]} pointerEvents="none">
            <Text style={styles.tipText}>{tipText[activeTipKey]}</Text>
          </Animated.View>
        ) : null}
      </View>
    </View>
  );
}


const styles = StyleSheet.create({
  wrap: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    marginBottom: 6,
  },
  canvas: {
    position: 'relative',
  },
  labelWrap: {
    position: 'absolute',
  },
  labelText: {
    fontSize: 14,
    lineHeight: 16,
    fontWeight: '400',
    color: OckiTheme.color.outlineStrong,
  },
  radarIconWrap: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tipBubble: {
    position: 'absolute',
    width: 180,
    minHeight: 30,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: '#1F2445EE',
    justifyContent: 'center',
  },
  tipText: {
    color: '#FFFFFF',
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500',
  },
});

