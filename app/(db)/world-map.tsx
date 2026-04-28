import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSQLiteContext } from 'expo-sqlite';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { OckiCard } from '@/components/ui/OckiCard';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { ScreenScaffold } from '@/components/ui/ScreenScaffold';
import { OckiTheme } from '@/constants/OckiTheme';
import { playUiEvent } from '@/lib/audio/uiEvents';
import { playUiTap } from '@/lib/audio/uiFeedback';
import { ConfigManager } from '@/lib/config/configManager';
import {
  listLatestNewsFeedItems,
  type NewsFeedItem,
} from '@/lib/db/newsFeedRepository';
import { buildWorldMapRows } from '@/lib/world/worldMapRows';

import { useUserStore } from '@/lib/stores/userStore';

export default function WorldMapScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const db = useSQLiteContext();
  const lifetimeTaskCompletes = useUserStore((s) => s.lifetimeTaskCompletes);
  const taskRailSlots = useUserStore((s) => s.taskRailSlots);
  const regions = ConfigManager.regions.REGIONS;
  const [latestNews, setLatestNews] = useState<NewsFeedItem[]>([]);
  const [newlyUnlockedRegionIds, setNewlyUnlockedRegionIds] = useState<string[]>([]);
  const lastPlayedUnlockSignature = useRef('');

  useEffect(() => {
    let active = true;
    void listLatestNewsFeedItems(db, 16)
      .then((items) => {
        if (!active) return;
        setLatestNews(items);
        const ids = items
          .filter((item) => item.category === 'region_unlock' && item.region_id)
          .map((item) => item.region_id as string);
        setNewlyUnlockedRegionIds(Array.from(new Set(ids)));
      })
      .catch(() => {
        if (!active) return;
        setLatestNews([]);
        setNewlyUnlockedRegionIds([]);
      });
    return () => {
      active = false;
    };
  }, [db, lifetimeTaskCompletes]);

  useEffect(() => {
    if (newlyUnlockedRegionIds.length === 0) return;
    const signature = newlyUnlockedRegionIds.slice().sort().join('|');
    if (signature === lastPlayedUnlockSignature.current) return;
    lastPlayedUnlockSignature.current = signature;
    void playUiEvent('region_unlock');
  }, [newlyUnlockedRegionIds]);

  const rows = useMemo(
    () =>
      buildWorldMapRows({
        regions,
        lifetimeTaskCompletes,
        taskRailSlots,
        latestNews,
        newlyUnlockedRegionIds,
      }),
    [latestNews, lifetimeTaskCompletes, newlyUnlockedRegionIds, regions, taskRailSlots]
  );

  const unlockedCount = rows.filter((item) => item.unlocked).length;
  const activeTaskCount = rows.reduce((sum, item) => sum + item.activeTaskCount, 0);
  const freshUnlockCount = rows.filter((item) => item.isFreshUnlock).length;

  return (
    <ScreenScaffold scroll>
      <View style={styles.headerRow}>
        <Pressable
          style={styles.backBtn}
          onPressIn={() => void playUiTap()}
          onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={20} color={OckiTheme.color.outlineStrong} />
          <Text style={styles.backText}>{t('worldMap.back')}</Text>
        </Pressable>
      </View>

      <OckiCard tone="yellow" style={styles.heroCard}>
        <Text style={styles.heroBadge}>{t('worldMap.hero_badge')}</Text>
        <Text style={styles.title}>{t('worldMap.title')}</Text>
        <Text style={styles.hint}>{t('worldMap.hero_body')}</Text>
        <View style={styles.heroPillRow}>
          <View style={styles.heroPill}>
            <Text style={styles.heroPillText}>{t('worldMap.hero_unlocked', { count: unlockedCount })}</Text>
          </View>
          <View style={styles.heroPill}>
            <Text style={styles.heroPillText}>{t('worldMap.hero_tasks', { count: activeTaskCount })}</Text>
          </View>
          <View style={styles.heroPill}>
            <Text style={styles.heroPillText}>
              {freshUnlockCount > 0
                ? t('worldMap.hero_fresh', { count: freshUnlockCount })
                : t('worldMap.hero_stable')}
            </Text>
          </View>
        </View>
      </OckiCard>

      <View style={styles.stack}>
        {rows.map((item, index) => {
          const tiltStyle =
            index % 3 === 0
              ? styles.regionTiltA
              : index % 3 === 1
                ? styles.regionTiltB
                : styles.regionTiltC;

          let action: (() => void) | null = null;
          if (item.action?.kind === 'task') {
            const { taskId, role } = item.action;
            action = () =>
              router.push({
                pathname: '/demo-task',
                params: { taskId, role },
              });
          } else if (item.action?.kind === 'route') {
            const { pathname } = item.action;
            action = () => router.push(pathname as never);
          }

          const body = item.unlocked
            ? item.spotlightTaskTitle
              ? t('worldMap.body_unlocked_task', {
                  count: item.activeTaskCount,
                  title: item.spotlightTaskTitle,
                })
              : item.latestNewsBody ?? t('worldMap.body_unlocked_fallback')
            : item.isCurrentUnlock
              ? t('worldMap.body_unlocking', { required: item.required })
              : t('worldMap.body_locked', { required: item.required });

          return (
            <OckiCard
              key={item.regionId}
              tone={item.unlocked ? 'mint' : item.isCurrentUnlock ? 'yellow' : 'lavender'}
              style={[
                styles.regionCard,
                tiltStyle,
                item.unlocked && styles.regionCardUnlocked,
                item.isCurrentUnlock && styles.regionCardCurrent,
                !item.unlocked && !item.isCurrentUnlock && styles.regionCardLocked,
              ]}>
              <View style={styles.regionTopRow}>
                <Text style={styles.regionName}>{item.regionName}</Text>
                {item.unlocked ? (
                  item.isFreshUnlock ? (
                    <View style={styles.statePillFresh}>
                      <Ionicons name="sparkles" size={14} color={OckiTheme.color.outlineStrong} />
                      <Text style={styles.statePillText}>{t('worldMap.just_unlocked')}</Text>
                    </View>
                  ) : (
                    <View style={styles.statePillUnlocked}>
                      <Ionicons
                        name="checkmark-circle"
                        size={14}
                        color={OckiTheme.color.outlineStrong}
                      />
                      <Text style={styles.statePillText}>{t('worldMap.unlocked')}</Text>
                    </View>
                  )
                ) : (
                  <View style={styles.statePillLocked}>
                    <Ionicons
                      name="lock-closed"
                      size={12}
                      color={OckiTheme.color.outlineStrong}
                    />
                    <Text style={styles.statePillText}>
                      {item.isCurrentUnlock ? t('worldMap.unlocking') : t('worldMap.locked')}
                    </Text>
                  </View>
                )}
              </View>

              <View style={styles.metaRow}>
                <View style={styles.metaPill}>
                  <Ionicons name="navigate-outline" size={12} color={OckiTheme.color.outlineStrong} />
                  <Text style={styles.metaPillText}>{t('worldMap.hero_tasks', { count: item.activeTaskCount })}</Text>
                </View>
                {item.latestNewsTitle ? (
                  <View style={styles.metaPill}>
                    <Ionicons
                      name="newspaper-outline"
                      size={12}
                      color={OckiTheme.color.outlineStrong}
                    />
                    <Text style={styles.metaPillText}>{t('worldMap.meta_news')}</Text>
                  </View>
                ) : null}
              </View>

              {item.isCurrentUnlock ? (
                <>
                  <Text style={styles.unlockHint}>
                    {t('worldMap.progress_hint', { n: item.required })}
                  </Text>
                  <View style={styles.track}>
                    <View style={[styles.fill, { width: `${Math.round(item.progress * 100)}%` }]} />
                  </View>
                  <Text style={styles.progressText}>
                    {t('worldMap.progress_value', {
                      current: item.progressCurrent,
                      total: item.progressTotal,
                    })}
                  </Text>
                </>
              ) : null}

              <Text style={styles.unlockText}>{body}</Text>

              {action && item.action ? (
                <PrimaryButton
                  title={item.action.label}
                  onPress={action}
                  tone={item.unlocked ? 'primary' : 'outline'}
                />
              ) : null}
            </OckiCard>
          );
        })}
      </View>
    </ScreenScaffold>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    marginBottom: 8,
  },
  backBtn: {
    alignSelf: 'flex-start',
    minHeight: 42,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  backText: {
    fontSize: 15,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  heroCard: {
    marginBottom: 14,
    gap: 10,
  },
  heroBadge: {
    fontSize: 12,
    fontWeight: '900',
    color: OckiTheme.color.moodAiAccent,
  },
  title: {
    fontSize: 34,
    lineHeight: 38,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  hint: {
    fontSize: 14,
    lineHeight: 21,
    color: OckiTheme.color.textSecondary,
    fontWeight: '700',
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
  stack: {
    gap: 12,
    paddingBottom: 12,
  },
  regionCard: {
    width: '100%',
    borderWidth: 4,
    borderColor: OckiTheme.color.outlineStrong,
    borderRadius: 22,
    paddingHorizontal: 12,
    paddingVertical: 12,
    gap: 8,
  },
  regionTiltA: { transform: [{ rotate: '-0.45deg' }] },
  regionTiltB: { transform: [{ rotate: '0.4deg' }] },
  regionTiltC: { transform: [{ rotate: '-0.2deg' }] },
  regionCardUnlocked: {
    backgroundColor: '#E8FFD8',
  },
  regionCardCurrent: {
    backgroundColor: '#FFF6CF',
  },
  regionCardLocked: {
    backgroundColor: '#EEEAF8',
    opacity: 0.92,
  },
  regionTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  regionName: {
    flex: 1,
    fontSize: 25,
    lineHeight: 28,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  metaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  metaPillText: {
    fontSize: 11,
    fontWeight: '800',
    color: OckiTheme.color.outlineStrong,
  },
  statePillUnlocked: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#C6F5AE',
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  statePillFresh: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFE68B',
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  statePillLocked: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#E2DEEC',
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  statePillText: {
    fontSize: 11,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  unlockText: {
    fontSize: 13,
    lineHeight: 19,
    color: OckiTheme.color.textSecondary,
    fontWeight: '700',
  },
  unlockHint: {
    fontSize: 13,
    lineHeight: 18,
    color: OckiTheme.color.textSecondary,
    fontWeight: '700',
  },
  track: {
    height: 14,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    backgroundColor: '#53D96B',
    borderRightWidth: 2,
    borderRightColor: OckiTheme.color.outlineStrong,
  },
  progressText: {
    fontSize: 12,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
});
