import Ionicons from '@expo/vector-icons/Ionicons';
import { Stack, useFocusEffect, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { NewsCoverArt } from '@/components/art/NewsCoverArt';
import { OckiCard } from '@/components/ui/OckiCard';
import { OckiInlineStateCard } from '@/components/ui/OckiInlineStateCard';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { ScreenScaffold } from '@/components/ui/ScreenScaffold';
import { SubPageHeader } from '@/components/ui/SubPageHeader';
import { OckiTheme } from '@/constants/OckiTheme';
import { playNewsFeedEvent } from '@/lib/audio/uiEvents';
import {
  listLatestNewsFeedItems,
  markAllNewsFeedItemsRead,
  type NewsFeedItem,
} from '@/lib/db/newsFeedRepository';
import { getLatestResultCardByTaskId } from '@/lib/db/resultCardRepository';
import {
  getNewsCategoryMeta,
  relativeNewsTime,
  summarizeNewsFeed,
} from '@/lib/news/newsFeedPresentation';
import { useTranslation } from 'react-i18next';

export default function TodayBriefingScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const db = useSQLiteContext();
  const [items, setItems] = useState<NewsFeedItem[]>([]);

  const refresh = useCallback(async () => {
    const rows = await listLatestNewsFeedItems(db, 10);
    setItems(rows);
    const unreadRows = rows.filter((item) => !item.read_at);
    if (unreadRows.length > 0) {
      const cue = unreadRows.find((item) => item.category === 'region_unlock') ?? unreadRows[0]!;
      void playNewsFeedEvent(cue.category);
    }
    if (rows.some((item) => !item.read_at)) {
      await markAllNewsFeedItemsRead(db);
      setItems((prev) =>
        prev.map((item) =>
          item.read_at ? item : { ...item, read_at: new Date().toISOString() }
        )
      );
    }
  }, [db]);

  useFocusEffect(
    useCallback(() => {
      void refresh();
    }, [refresh])
  );

  const summary = useMemo(() => summarizeNewsFeed(items), [items]);

  const openNewsItem = useCallback(
    async (item: NewsFeedItem) => {
      if (item.category === 'region_unlock') {
        router.push('/world-map');
        return;
      }
      if (item.category === 'task_feedback') {
        router.push('/(db)/(tabs)' as never);
        return;
      }
      if (item.category === 'achievement_unlock') {
        router.push('/achievements');
        return;
      }
      if (item.category === 'player_highlight' && item.task_id) {
        const result = await getLatestResultCardByTaskId(db, item.task_id);
        if (result) {
          router.push({
            pathname: '/result-detail/[cardId]' as never,
            params: { cardId: result.card_id },
          });
          return;
        }
      }
      router.push('/(db)/(tabs)' as never);
    },
    [db, router]
  );

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <ScreenScaffold scroll>
        <SubPageHeader title={t('todayBriefing.title')} />

        <OckiCard tone="yellow" style={styles.heroCard}>
          <Text style={styles.heroBadge}>{t('todayBriefing.hero_badge')}</Text>
          <Text style={styles.heroTitle}>{t('todayBriefing.hero_title')}</Text>
          <Text style={styles.heroBody}>{t('todayBriefing.hero_body')}</Text>
          <View style={styles.heroPillRow}>
            <View style={styles.heroPill}>
              <Text style={styles.heroPillText}>{t('todayBriefing.hero_unread', { count: summary.unread })}</Text>
            </View>
            <View style={styles.heroPill}>
              <Text style={styles.heroPillText}>{t('todayBriefing.hero_highlights', { count: summary.highlights })}</Text>
            </View>
            <View style={styles.heroPill}>
              <Text style={styles.heroPillText}>{t('todayBriefing.hero_feedback', { count: summary.feedback })}</Text>
            </View>
            <View style={styles.heroPill}>
              <Text style={styles.heroPillText}>{t('todayBriefing.hero_regions', { count: summary.regions })}</Text>
            </View>
            <View style={styles.heroPill}>
              <Text style={styles.heroPillText}>{t('todayBriefing.hero_achievements', { count: summary.achievements })}</Text>
            </View>
          </View>
        </OckiCard>

        {items.length === 0 ? (
          <OckiInlineStateCard
            tone="white"
            icon="newspaper-outline"
            title={t('todayBriefing.empty_title')}
            body={t('todayBriefing.empty_body')}
          />
        ) : (
          <View style={styles.list}>
            {items.map((item) => {
              const meta = getNewsCategoryMeta(item.category);
              return (
                <OckiCard key={item.news_id} tone={meta.tone} style={styles.feedCard}>
                  <View style={styles.feedHeader}>
                    <View style={styles.feedBadgeWrap}>
                      <View style={styles.feedBadge}>
                        <Ionicons
                          name={meta.icon as keyof typeof Ionicons.glyphMap}
                          size={14}
                          color={OckiTheme.color.outlineStrong}
                        />
                        <Text style={styles.feedBadgeText}>{meta.badge}</Text>
                      </View>
                      {!item.read_at ? <View style={styles.unreadDot} /> : null}
                    </View>
                    <Text style={styles.feedTime}>{relativeNewsTime(item.created_at)}</Text>
                  </View>
                  <NewsCoverArt category={item.category} regionId={item.region_id} />
                  <Text style={styles.feedTitle}>{item.title}</Text>
                  <Text style={styles.feedBody}>{item.body}</Text>
                  <PrimaryButton
                    title={meta.actionLabel}
                    onPress={() => void openNewsItem(item)}
                    style={styles.feedAction}
                  />
                </OckiCard>
              );
            })}
          </View>
        )}
      </ScreenScaffold>
    </>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    marginBottom: 16,
    gap: 10,
  },
  heroBadge: {
    fontSize: 12,
    fontWeight: '900',
    color: OckiTheme.color.moodAiAccent,
  },
  heroTitle: {
    fontSize: 30,
    lineHeight: 34,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  heroBody: {
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
  },
  heroPillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  heroPill: {
    borderRadius: 999,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  heroPillText: {
    fontSize: 12,
    fontWeight: '800',
    color: OckiTheme.color.outlineStrong,
  },
  list: {
    gap: 12,
    paddingBottom: 12,
  },
  feedCard: {
    gap: 10,
  },
  feedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  feedBadgeWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  feedBadge: {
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
  feedBadgeText: {
    fontSize: 12,
    fontWeight: '800',
    color: OckiTheme.color.outlineStrong,
  },
  unreadDot: {
    width: 10,
    height: 10,
    borderRadius: 999,
    backgroundColor: '#FF8A5B',
  },
  feedTime: {
    fontSize: 12,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
  },
  feedTitle: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  feedBody: {
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
  },
  feedAction: {
    marginTop: 2,
  },
});
