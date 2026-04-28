import Ionicons from '@expo/vector-icons/Ionicons';
import {
  Image,
  StyleSheet,
  Text,
  View,
  type ImageStyle,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useTranslation } from 'react-i18next';

import { NpcPortrait } from '@/components/art/NpcPortrait';
import { OckiTheme } from '@/constants/OckiTheme';
import { getGeneratedArtSource } from '@/lib/assets/generatedArtRegistry';
import {
  hasGeneratedArtSource,
  resolveGeneratedTaskIllustrationId,
} from '@/lib/assets/generatedArtSelectors';
import { getRegionLabel } from '@/lib/regions/regionPresentation';

type Props = {
  taskId: string;
  title: string;
  regionId: string;
  npcId?: string | null;
  variantType?: string;
  compact?: boolean;
  showTitle?: boolean;
  style?: StyleProp<ViewStyle>;
};

const VARIANT_META = {
  onboarding: {
    labelKey: 'art.task_variant_onboarding',
    icon: 'sparkles-outline',
    accent: '#FFF1B8',
  },
  mainline: {
    labelKey: 'art.task_variant_mainline',
    icon: 'trail-sign-outline',
    accent: '#FFE3A6',
  },
  daily: {
    labelKey: 'art.task_variant_daily',
    icon: 'sunny-outline',
    accent: '#DDF6DA',
  },
  probe: {
    labelKey: 'art.task_variant_probe',
    icon: 'flash-outline',
    accent: '#E3E0FF',
  },
  fallback: {
    labelKey: 'art.task_variant_archive',
    icon: 'color-wand-outline',
    accent: '#D9E9FF',
  },
} as const;

function getVariantMeta(variantType?: string) {
  return VARIANT_META[variantType as keyof typeof VARIANT_META] ?? VARIANT_META.fallback;
}

export function TaskIllustration({
  taskId,
  title,
  regionId,
  npcId,
  variantType,
  compact = false,
  showTitle = true,
  style,
}: Props) {
  const { t } = useTranslation();
  const artId = resolveGeneratedTaskIllustrationId(taskId);
  if (artId && hasGeneratedArtSource(artId)) {
    return (
      <Image
        source={getGeneratedArtSource(artId)}
        style={[
          styles.generatedArt,
          compact ? styles.compactArt : styles.largeArt,
          style as StyleProp<ImageStyle>,
        ]}
        resizeMode="cover"
      />
    );
  }

  const meta = getVariantMeta(variantType);

  return (
    <View style={[styles.fallbackFrame, compact ? styles.compactArt : styles.largeArt, style]}>
      <View style={[styles.blob, styles.blobOne, { backgroundColor: meta.accent }]} />
      <View style={[styles.blob, styles.blobTwo]} />
      <View style={styles.headerRow}>
        <View style={[styles.variantPill, { backgroundColor: meta.accent }]}>
          <Ionicons
            name={meta.icon as keyof typeof Ionicons.glyphMap}
            size={13}
            color={OckiTheme.color.outlineStrong}
          />
          <Text style={styles.variantPillText}>{t(meta.labelKey as never)}</Text>
        </View>
      </View>
      {showTitle ? (
        <Text style={[styles.taskTitle, compact && styles.taskTitleCompact]} numberOfLines={2}>
          {title}
        </Text>
      ) : null}
      <View style={styles.footerRow}>
        <View style={styles.regionRow}>
          <Ionicons name="location-outline" size={13} color={OckiTheme.color.outlineStrong} />
          <Text style={styles.regionText}>{getRegionLabel(regionId)}</Text>
        </View>
        <View style={styles.portraitWrap}>
          <NpcPortrait npcId={npcId ?? 'npc_octi'} size={compact ? 42 : 52} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  generatedArt: {
    width: '100%',
    borderRadius: 24,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFFFFF',
  },
  compactArt: {
    minHeight: 112,
  },
  largeArt: {
    minHeight: 172,
  },
  fallbackFrame: {
    width: '100%',
    overflow: 'hidden',
    borderRadius: 24,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFF9EF',
    paddingHorizontal: 14,
    paddingVertical: 14,
    gap: 12,
  },
  blob: {
    position: 'absolute',
    borderRadius: 999,
    opacity: 0.85,
  },
  blobOne: {
    top: -18,
    right: -22,
    width: 110,
    height: 110,
  },
  blobTwo: {
    bottom: -34,
    left: -20,
    width: 132,
    height: 132,
    backgroundColor: '#E6F1FF',
  },
  headerRow: {
    flexDirection: 'row',
  },
  variantPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  variantPillText: {
    fontSize: 12,
    fontWeight: '800',
    color: OckiTheme.color.outlineStrong,
  },
  taskTitle: {
    maxWidth: '72%',
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  taskTitleCompact: {
    fontSize: 18,
    lineHeight: 23,
    maxWidth: '78%',
  },
  footerRow: {
    marginTop: 'auto',
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 12,
  },
  regionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  regionText: {
    fontSize: 12,
    fontWeight: '800',
    color: OckiTheme.color.outlineStrong,
  },
  portraitWrap: {
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
  },
});
