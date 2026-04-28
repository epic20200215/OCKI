import Ionicons from '@expo/vector-icons/Ionicons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { NpcPortrait } from '@/components/art/NpcPortrait';
import { OckiCard } from '@/components/ui/OckiCard';
import { OckiInlineStateCard } from '@/components/ui/OckiInlineStateCard';
import { TabScreenScaffold } from '@/components/ui/TabScreenScaffold';
import { OckiTheme } from '@/constants/OckiTheme';
import { playUiEvent } from '@/lib/audio/uiEvents';
import { playUiTap } from '@/lib/audio/uiFeedback';
import { listLatestNpcMessagesByThread, type NpcMessage } from '@/lib/db/npcMessageRepository';
import { listNpcThreads, type NpcThread } from '@/lib/db/npcThreadRepository';

type ThreadRow = {
  thread: NpcThread;
  latestMessage: NpcMessage | null;
};

function isRegionBulletinThread(thread: NpcThread) {
  return thread.thread_id === 'thread_system_regions';
}

function formatThreadTime(iso: string | null | undefined) {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
}

export default function CommunicationsTab() {
  const { t } = useTranslation();
  const router = useRouter();
  const db = useSQLiteContext();
  const [rows, setRows] = useState<ThreadRow[]>([]);
  const lastUnreadSignature = useRef('');

  const load = useCallback(async () => {
    const [threads, latestMessages] = await Promise.all([
      listNpcThreads(db),
      listLatestNpcMessagesByThread(db),
    ]);
    const latestMap = new Map(latestMessages.map((message) => [message.thread_id, message]));
    const orderedThreads = [...threads].sort((left, right) => {
      const leftBulletin = isRegionBulletinThread(left);
      const rightBulletin = isRegionBulletinThread(right);
      if (leftBulletin !== rightBulletin) {
        return leftBulletin ? -1 : 1;
      }
      return 0;
    });
    setRows(
      orderedThreads.map((thread) => ({
        thread,
        latestMessage: latestMap.get(thread.thread_id) ?? null,
      }))
    );
  }, [db]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load])
  );

  const unreadCount = useMemo(
    () => rows.reduce((sum, row) => sum + row.thread.unread_count, 0),
    [rows]
  );

  const bulletinCount = useMemo(
    () => rows.filter((row) => isRegionBulletinThread(row.thread)).length,
    [rows]
  );

  const unreadRows = useMemo(
    () => rows.filter((row) => row.thread.unread_count > 0),
    [rows]
  );

  const unreadBulletinCount = useMemo(
    () => unreadRows.filter((row) => isRegionBulletinThread(row.thread)).length,
    [unreadRows]
  );

  const unreadSignature = useMemo(
    () =>
      unreadRows
        .map((row) => `${row.thread.thread_id}:${row.thread.unread_count}`)
        .sort()
        .join('|'),
    [unreadRows]
  );

  useFocusEffect(
    useCallback(() => {
      if (!unreadSignature) {
        lastUnreadSignature.current = '';
        return;
      }
      if (lastUnreadSignature.current === unreadSignature) return;
      lastUnreadSignature.current = unreadSignature;
      void playUiEvent(
        unreadBulletinCount > 0 && unreadRows.length === unreadBulletinCount
          ? 'region_unlock'
          : 'message_unread'
      );
    }, [unreadBulletinCount, unreadRows.length, unreadSignature])
  );

  return (
    <TabScreenScaffold>
      <OckiCard tone="warm" style={styles.heroCard}>
        <View style={styles.heroTopRow}>
          <View style={styles.heroIconWrap}>
            <Ionicons name="mail-open-outline" size={24} color={OckiTheme.color.outlineStrong} />
          </View>
          <View style={styles.heroTextWrap}>
            <Text style={styles.heroBadge}>{t('communications.hero_badge')}</Text>
            <Text style={styles.heroTitle}>{t('communications.hero_title')}</Text>
            <Text style={styles.heroBody}>{t('communications.hero_body')}</Text>
          </View>
        </View>
        <View style={styles.heroStatsRow}>
          <View style={styles.heroPill}>
            <Text style={styles.heroPillText}>
              {t('communications.hero_contacts', { count: rows.length })}
            </Text>
          </View>
          <View style={styles.heroPill}>
            <Text style={styles.heroPillText}>
              {t('communications.hero_unread', { count: unreadCount })}
            </Text>
          </View>
          {bulletinCount > 0 ? (
            <View style={styles.heroPill}>
              <Text style={styles.heroPillText}>
                {t('communications.hero_bulletins', { count: bulletinCount })}
              </Text>
            </View>
          ) : null}
        </View>
      </OckiCard>

      {rows.length === 0 ? (
        <OckiInlineStateCard
          tone="white"
          icon="mail-unread-outline"
          title={t('communications.empty_title')}
          body={t('communications.empty_body')}
        />
      ) : (
        <View style={styles.listWrap}>
          {rows.map(({ thread, latestMessage }) => {
            const regionBulletin = isRegionBulletinThread(thread);
            return (
              <Pressable
                key={thread.thread_id}
                style={[styles.threadCard, regionBulletin && styles.threadCardBulletin]}
                onPressIn={() => void playUiTap()}
                onPress={() =>
                  router.push({
                    pathname: '/npc-thread/[threadId]' as never,
                    params: { threadId: thread.thread_id },
                  })
                }>
                <View style={[styles.threadAvatar, regionBulletin && styles.threadAvatarBulletin]}>
                  {regionBulletin ? (
                    <Ionicons
                      name="megaphone-outline"
                      size={20}
                      color={OckiTheme.color.outlineStrong}
                    />
                  ) : (
                    <NpcPortrait npcId={thread.npc_id} size={46} />
                  )}
                </View>
                <View style={styles.threadTextWrap}>
                  <View style={styles.threadTopRow}>
                    <View style={styles.threadTitleWrap}>
                      <Text numberOfLines={1} style={styles.threadTitle}>
                        {thread.title}
                      </Text>
                      {regionBulletin ? (
                        <View style={styles.threadTypePill}>
                          <Text style={styles.threadTypePillText}>{t('communications.thread_bulletin')}</Text>
                        </View>
                      ) : null}
                    </View>
                    <Text style={styles.threadTime}>
                      {formatThreadTime(thread.last_message_at ?? thread.unlocked_at) ??
                        t('communications.just_now')}
                    </Text>
                  </View>
                  <Text numberOfLines={2} style={styles.threadPreview}>
                    {latestMessage?.body ?? t('communications.preview_fallback')}
                  </Text>
                </View>
                {thread.unread_count > 0 ? (
                  <View style={[styles.unreadBadge, regionBulletin && styles.unreadBadgeBulletin]}>
                    <Text style={styles.unreadBadgeText}>
                      {regionBulletin ? t('communications.unread_bulletin') : thread.unread_count}
                    </Text>
                  </View>
                ) : null}
              </Pressable>
            );
          })}
        </View>
      )}
    </TabScreenScaffold>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    marginBottom: 16,
    gap: 14,
  },
  heroTopRow: {
    flexDirection: 'row',
    gap: 12,
  },
  heroIconWrap: {
    width: 52,
    height: 52,
    borderRadius: 18,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroTextWrap: {
    flex: 1,
  },
  heroBadge: {
    fontSize: 12,
    fontWeight: '900',
    color: OckiTheme.color.moodAiAccent,
  },
  heroTitle: {
    marginTop: 4,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  heroBody: {
    marginTop: 6,
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
  },
  heroStatsRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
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
  listWrap: {
    gap: 12,
    paddingBottom: 12,
  },
  threadCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 24,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 12,
    shadowColor: '#1A2442',
    shadowOpacity: 0.18,
    shadowRadius: 0,
    shadowOffset: { width: 3, height: 4 },
    elevation: 5,
  },
  threadCardBulletin: {
    backgroundColor: '#FFF6C7',
  },
  threadAvatar: {
    width: 52,
    height: 52,
    borderRadius: 18,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFF3A7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  threadAvatarBulletin: {
    backgroundColor: '#FFE384',
  },
  threadAvatarText: {
    fontSize: 20,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  threadTextWrap: {
    flex: 1,
    gap: 6,
  },
  threadTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  threadTitleWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  threadTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  threadTime: {
    fontSize: 11,
    fontWeight: '800',
    color: OckiTheme.color.textSecondary,
  },
  threadPreview: {
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
  },
  threadTypePill: {
    borderRadius: 999,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  threadTypePillText: {
    fontSize: 10,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  unreadBadge: {
    minWidth: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FF8C7A',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  unreadBadgeBulletin: {
    backgroundColor: '#FFB257',
  },
  unreadBadgeText: {
    fontSize: 11,
    fontWeight: '900',
    color: '#FFFFFF',
  },
});
