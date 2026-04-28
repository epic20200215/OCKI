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

import { OckiFullMascot } from '@/components/art/OckiMascot';
import { OckiTheme } from '@/constants/OckiTheme';
import { getGeneratedArtSource } from '@/lib/assets/generatedArtRegistry';
import {
  hasGeneratedArtSource,
  resolveGeneratedNewsCoverId,
} from '@/lib/assets/generatedArtSelectors';
import { getNewsCategoryMeta } from '@/lib/news/newsFeedPresentation';
import { getRegionLabel } from '@/lib/regions/regionPresentation';

type Props = {
  category: string;
  regionId?: string | null;
  style?: StyleProp<ViewStyle>;
};

const CATEGORY_BG: Record<string, string> = {
  player_highlight: '#FFF0BB',
  task_feedback: '#FFE1D5',
  region_unlock: '#DFF1FF',
  achievement_unlock: '#E9DFFF',
};

export function NewsCoverArt({ category, regionId, style }: Props) {
  const { t } = useTranslation();
  const artId = resolveGeneratedNewsCoverId(category);
  if (artId && hasGeneratedArtSource(artId)) {
    return (
      <Image
        source={getGeneratedArtSource(artId)}
        style={[styles.generatedArt, style as StyleProp<ImageStyle>]}
        resizeMode="cover"
      />
    );
  }

  const meta = getNewsCategoryMeta(category);
  const backgroundColor = CATEGORY_BG[category] ?? '#EDE7F7';

  return (
    <View style={[styles.frame, { backgroundColor }, style]}>
      <View style={styles.cloud} />
      <View style={styles.badge}>
        <Ionicons
          name={meta.icon as keyof typeof Ionicons.glyphMap}
          size={14}
          color={OckiTheme.color.outlineStrong}
        />
        <Text style={styles.badgeText}>{meta.badge}</Text>
      </View>
      <View style={styles.artRow}>
        <View style={styles.copyCol}>
          <Text style={styles.coverTitle}>
            {category === 'region_unlock'
              ? t('art.news_region_unlock')
              : category === 'task_feedback'
                ? t('art.news_task_feedback')
                : category === 'achievement_unlock'
                  ? t('art.news_achievement_unlock')
                  : t('art.news_player_highlight')}
          </Text>
          <Text style={styles.coverSub}>
            {regionId ? getRegionLabel(regionId) : t('art.news_world_fallback')}
          </Text>
        </View>
        <View style={styles.artWrap}>
          {category === 'region_unlock' ? (
            <Image
              source={require('../../assets/images/ocki-map-mini.png')}
              style={styles.mapArt}
              resizeMode="contain"
            />
          ) : (
            <OckiFullMascot size={88} />
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  generatedArt: {
    width: '100%',
    height: 126,
    borderRadius: 22,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFFFFF',
  },
  frame: {
    width: '100%',
    height: 126,
    overflow: 'hidden',
    borderRadius: 22,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  cloud: {
    position: 'absolute',
    right: -16,
    top: -18,
    width: 104,
    height: 104,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    opacity: 0.4,
  },
  badge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '800',
    color: OckiTheme.color.outlineStrong,
  },
  artRow: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  copyCol: {
    flex: 1,
    gap: 6,
  },
  coverTitle: {
    fontSize: 18,
    lineHeight: 22,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  coverSub: {
    fontSize: 12,
    fontWeight: '800',
    color: OckiTheme.color.textSecondary,
  },
  artWrap: {
    width: 92,
    height: 72,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mapArt: {
    width: 92,
    height: 72,
  },
});
