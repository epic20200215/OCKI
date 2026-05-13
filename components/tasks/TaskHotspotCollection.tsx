import Ionicons from '@expo/vector-icons/Ionicons';
import { useMemo, useState } from 'react';
import { ImageBackground, Pressable, StyleSheet, Text, View } from 'react-native';

import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { OckiTheme, sketchCardShadow } from '@/constants/OckiTheme';
import type { TaskInteractionItem, TaskOption } from '@/lib/course/types';
import { OckiFontStyles } from '@/lib/theme/typography';

const TOWN_MAP = require('../../assets/images/home/mission-scene-photo-region_town_ocki.png');

type HotspotKind = 'npc' | 'location' | 'object' | 'photo' | 'voicemail' | 'broadcast' | 'call';

type HotspotSpec = {
  icon: keyof typeof Ionicons.glyphMap;
  fallbackX: number;
  fallbackY: number;
  label: string;
  sceneId: string;
};

const HOTSPOT_SPECS: Record<string, HotspotSpec> = {
  fear_noise: { icon: 'person', fallbackX: 0.2, fallbackY: 0.38, label: '丫丫', sceneId: 'notice' },
  bell_near_board: { icon: 'notifications', fallbackX: 0.3, fallbackY: 0.52, label: '公告栏', sceneId: 'notice' },
  old_poster: { icon: 'document-text', fallbackX: 0.22, fallbackY: 0.66, label: '旧海报', sceneId: 'notice' },
  cute_comment: { icon: 'heart', fallbackX: 0.6, fallbackY: 0.38, label: '留言', sceneId: 'notice' },
  last_seen_fountain: { icon: 'water', fallbackX: 0.48, fallbackY: 0.52, label: '喷泉', sceneId: 'fountain' },
  white_cat_rumor: { icon: 'chatbubble-ellipses', fallbackX: 0.33, fallbackY: 0.66, label: '路人', sceneId: 'fountain' },
  left_town_guess: { icon: 'trail-sign', fallbackX: 0.78, fallbackY: 0.42, label: '路牌', sceneId: 'fountain' },
  bakery_box_paw: { icon: 'cube', fallbackX: 0.64, fallbackY: 0.56, label: '木箱', sceneId: 'bakery' },
  warm_cardboard: { icon: 'archive', fallbackX: 0.48, fallbackY: 0.68, label: '纸箱', sceneId: 'bakery' },
  shop_quiet_gap: { icon: 'map', fallbackX: 0.78, fallbackY: 0.48, label: '窄巷', sceneId: 'bakery' },
};

const SCENES = [
  { id: 'notice', title: '公告栏街角', hint: '先问人，再看公告栏周围。' },
  { id: 'fountain', title: '中央喷泉', hint: '查看最后目击点附近。' },
  { id: 'bakery', title: '面包店后巷', hint: '检查安静、遮挡和温暖的位置。' },
] as const;

function iconForKind(kind: HotspotKind | string | undefined, id: string): keyof typeof Ionicons.glyphMap {
  if (HOTSPOT_SPECS[id]) return HOTSPOT_SPECS[id].icon;
  if (kind === 'npc' || kind === 'voicemail') return 'person';
  if (kind === 'location') return 'location';
  if (kind === 'object') return 'cube';
  return 'search';
}

function titleFor(item: TaskInteractionItem | undefined, option: TaskOption) {
  return item?.title ?? HOTSPOT_SPECS[option.id]?.label ?? option.label;
}

function bodyFor(item: TaskInteractionItem | undefined, option: TaskOption) {
  return item?.body ?? option.label;
}

export function TaskHotspotCollection({
  items,
  minCount,
  onCollect,
  onContinue,
  options,
  selectedIds,
}: {
  items: TaskInteractionItem[];
  minCount: number;
  onCollect: (id: string) => void;
  onContinue: () => void;
  options: TaskOption[];
  selectedIds: string[];
}) {
  const [sceneIndex, setSceneIndex] = useState(0);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const selectedSet = new Set(selectedIds);
  const itemById = new Map(items.map((item) => [item.id, item]));
  const currentScene = SCENES[sceneIndex] ?? SCENES[0];
  const visibleOptions = useMemo(
    () => options.filter((option) => (HOTSPOT_SPECS[option.id]?.sceneId ?? 'notice') === currentScene.id),
    [currentScene.id, options]
  );
  const previewOption = previewId ? options.find((option) => option.id === previewId) : null;
  const previewItem = previewOption ? itemById.get(previewOption.id) : undefined;
  const canContinue = selectedIds.length >= minCount;

  return (
    <View style={styles.root}>
      <View style={styles.ockiTip}>
        <Ionicons name="sparkles" size={15} color={OckiTheme.color.outlineStrong} />
        <Text style={styles.ockiTipText}>OCKI：先把三个场景里的原始数据找全，下一章再判断哪些可靠。</Text>
      </View>

      <View style={styles.sceneHeader}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="上一个场景"
          style={styles.sceneArrow}
          onPress={() => setSceneIndex((value) => (value + SCENES.length - 1) % SCENES.length)}>
          <Ionicons name="chevron-back" size={18} color={OckiTheme.color.outlineStrong} />
        </Pressable>
        <View style={styles.sceneTitleWrap}>
          <Text style={styles.sceneTitle}>{currentScene.title}</Text>
          <Text style={styles.sceneHint}>{currentScene.hint}</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="下一个场景"
          style={styles.sceneArrow}
          onPress={() => setSceneIndex((value) => (value + 1) % SCENES.length)}>
          <Ionicons name="chevron-forward" size={18} color={OckiTheme.color.outlineStrong} />
        </Pressable>
        <Text style={styles.countText}>
          {selectedIds.length}/{options.length}
        </Text>
      </View>

      <ImageBackground source={TOWN_MAP} resizeMode="cover" style={styles.map}>
        <View style={styles.mapWash} />
        {visibleOptions.map((option) => {
          const item = itemById.get(option.id);
          const spec = HOTSPOT_SPECS[option.id];
          const collected = selectedSet.has(option.id);
          const x = typeof item?.x === 'number' ? item.x : spec?.fallbackX ?? 0.5;
          const y = typeof item?.y === 'number' ? item.y : spec?.fallbackY ?? 0.5;
          return (
            <Pressable
              key={option.id}
              accessibilityRole="button"
              accessibilityLabel={`查看数据：${titleFor(item, option)}`}
              onPress={() => setPreviewId(option.id)}
              style={[
                styles.hotspot,
                collected && styles.hotspotCollected,
                { left: `${x * 100}%`, top: `${y * 100}%` },
              ]}>
              <Ionicons
                name={collected ? 'checkmark' : iconForKind(item?.kind, option.id)}
                size={17}
                color={collected ? '#FFFFFF' : OckiTheme.color.outlineStrong}
              />
            </Pressable>
          );
        })}
        <View style={styles.sceneDots}>
          {SCENES.map((scene, index) => (
            <View key={scene.id} style={[styles.sceneDot, index === sceneIndex && styles.sceneDotOn]} />
          ))}
        </View>
      </ImageBackground>

      <View style={styles.clueBook}>
        <View style={styles.clueBookHeader}>
          <Ionicons name="book" size={16} color={OckiTheme.color.outlineStrong} />
          <Text style={styles.clueBookTitle}>原始数据收集</Text>
        </View>
        <View style={styles.clueChips}>
          {options.map((option, index) => {
            const collected = selectedSet.has(option.id);
            return (
              <View key={option.id} style={[styles.clueChip, collected && styles.clueChipOn]}>
                <Text style={[styles.clueChipText, collected && styles.clueChipTextOn]}>{index + 1}</Text>
              </View>
            );
          })}
        </View>
      </View>

      <PrimaryButton
        title={canContinue ? '整理线索' : `还需记录 ${Math.max(0, minCount - selectedIds.length)} 条`}
        onPress={onContinue}
        disabled={!canContinue}
        style={styles.continueButton}
      />

      {previewOption ? (
        <View style={styles.previewOverlay}>
          <Pressable style={styles.previewDim} onPress={() => setPreviewId(null)} />
          <View style={styles.previewCard}>
            <View style={styles.previewImageBox}>
              <Ionicons
                name={iconForKind(previewItem?.kind, previewOption.id)}
                size={46}
                color={OckiTheme.color.outlineStrong}
              />
            </View>
            <View style={styles.previewBody}>
              <Text style={styles.previewKicker}>新数据已发现</Text>
              <Text style={styles.previewTitle}>{titleFor(previewItem, previewOption)}</Text>
              <Text style={styles.previewText}>{bodyFor(previewItem, previewOption)}</Text>
              <PrimaryButton
                title={selectedSet.has(previewOption.id) ? '已收集' : '收集数据'}
                disabled={selectedSet.has(previewOption.id)}
                onPress={() => {
                  if (!selectedSet.has(previewOption.id)) onCollect(previewOption.id);
                  setPreviewId(null);
                }}
              />
            </View>
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'flex-end',
    gap: 7,
  },
  ockiTip: {
    width: '70%',
    minHeight: 42,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: 'rgba(255,248,222,0.95)',
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  ockiTipText: {
    ...OckiFontStyles.fontCartoon,
    flex: 1,
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  sceneHeader: {
    minHeight: 38,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  sceneArrow: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFF8DA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sceneTitleWrap: {
    flex: 1,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFF8DA',
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  sceneTitle: {
    ...OckiFontStyles.fontCartoon,
    fontSize: 12,
    lineHeight: 15,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  sceneHint: {
    ...OckiFontStyles.fontCartoon,
    fontSize: 10,
    lineHeight: 12,
    fontWeight: '800',
    color: '#6A4A22',
  },
  countText: {
    ...OckiFontStyles.fontCartoon,
    minWidth: 46,
    textAlign: 'right',
    fontSize: 12,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  map: {
    height: 310,
    overflow: 'hidden',
    borderRadius: 22,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#BFE9FF',
  },
  mapWash: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  hotspot: {
    position: 'absolute',
    width: 40,
    height: 40,
    marginLeft: -20,
    marginTop: -20,
    borderRadius: 20,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFEF76',
    alignItems: 'center',
    justifyContent: 'center',
    ...sketchCardShadow,
  },
  hotspotCollected: {
    backgroundColor: '#66C840',
  },
  sceneDots: {
    position: 'absolute',
    bottom: 8,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
  },
  sceneDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.72)',
    borderWidth: 1,
    borderColor: OckiTheme.color.outlineStrong,
  },
  sceneDotOn: {
    width: 18,
    backgroundColor: '#66C840',
  },
  clueBook: {
    borderRadius: 18,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#F4DCA6',
    padding: 9,
    gap: 7,
  },
  clueBookHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  clueBookTitle: {
    ...OckiFontStyles.fontCartoon,
    flex: 1,
    fontSize: 13,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  clueChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  clueChip: {
    width: 25,
    height: 25,
    borderRadius: 13,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFFDF7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  clueChipOn: {
    backgroundColor: '#70CF42',
  },
  clueChipText: {
    ...OckiFontStyles.fontCartoon,
    fontSize: 11,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  clueChipTextOn: {
    color: '#FFFFFF',
  },
  continueButton: {
    minHeight: 46,
  },
  previewOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewDim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(22,26,34,0.58)',
  },
  previewCard: {
    width: '92%',
    flexDirection: 'row',
    gap: 14,
    borderRadius: 24,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.45)',
    backgroundColor: 'rgba(14,28,32,0.92)',
    padding: 16,
  },
  previewImageBox: {
    width: 112,
    aspectRatio: 4 / 3,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.35)',
    backgroundColor: 'rgba(255,248,210,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewBody: {
    flex: 1,
    gap: 8,
    justifyContent: 'center',
  },
  previewKicker: {
    ...OckiFontStyles.fontCartoon,
    fontSize: 11,
    fontWeight: '900',
    color: '#DFFFE8',
  },
  previewTitle: {
    ...OckiFontStyles.fontCartoon,
    fontSize: 20,
    lineHeight: 25,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  previewText: {
    ...OckiFontStyles.fontCartoon,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '800',
    color: '#F8F2E6',
  },
});
