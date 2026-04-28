import Ionicons from '@expo/vector-icons/Ionicons';
import { Stack, useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { NpcPortrait } from '@/components/art/NpcPortrait';
import { OckiCard } from '@/components/ui/OckiCard';
import { ScreenScaffold } from '@/components/ui/ScreenScaffold';
import { SubPageHeader } from '@/components/ui/SubPageHeader';
import { OckiTheme } from '@/constants/OckiTheme';
import { playUiEvent } from '@/lib/audio/uiEvents';
import { playUiTap } from '@/lib/audio/uiFeedback';
import {
  insertNpcMessage,
  listNpcMessagesByThread,
  markNpcMessagesRead,
  type NpcMessage,
} from '@/lib/db/npcMessageRepository';
import {
  getNpcThreadById,
  markNpcThreadRead,
  upsertNpcThread,
  type NpcThread,
} from '@/lib/db/npcThreadRepository';
import { buildNpcFollowupReply } from '@/lib/npc/threadReplyTemplates';

function isRegionBulletinThread(thread: NpcThread | null) {
  return thread?.thread_id === 'thread_system_regions';
}

function formatMessageTime(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '--:--';
  return new Intl.DateTimeFormat('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
}

export default function NpcThreadScreen() {
  const { t } = useTranslation();
  const db = useSQLiteContext();
  const router = useRouter();
  const { threadId } = useLocalSearchParams<{ threadId?: string }>();
  const [thread, setThread] = useState<NpcThread | null>(null);
  const [messages, setMessages] = useState<NpcMessage[]>([]);

  const activeThreadId = Array.isArray(threadId) ? threadId[0] : threadId;

  const load = useCallback(async () => {
    if (!activeThreadId) return;
    const [nextThread, nextMessages] = await Promise.all([
      getNpcThreadById(db, activeThreadId),
      listNpcMessagesByThread(db, activeThreadId),
    ]);
    setThread(nextThread);
    setMessages(nextMessages);
    if ((nextThread?.unread_count ?? 0) > 0) {
      void playUiEvent(
        isRegionBulletinThread(nextThread) ? 'region_unlock' : 'message_unread'
      );
    }
    const readAt = new Date().toISOString();
    await Promise.all([
      markNpcThreadRead(db, activeThreadId),
      markNpcMessagesRead(db, activeThreadId, readAt),
    ]);
  }, [activeThreadId, db]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load])
  );

  const bulletinThread = useMemo(() => isRegionBulletinThread(thread), [thread]);
  const title = useMemo(() => thread?.title ?? t('npcThread.title_fallback'), [t, thread?.title]);
  const quickReplies = useMemo(
    () => [
      t('npcThread.quick_reply_received'),
      t('npcThread.quick_reply_help'),
      t('npcThread.quick_reply_thanks'),
    ],
    [t]
  );

  const sendQuickReply = useCallback(
    async (body: string) => {
      if (!activeThreadId || !thread || bulletinThread) return;
      const createdAt = new Date().toISOString();
      const latestRelatedTaskId =
        [...messages]
          .reverse()
          .find((message) => message.direction === 'inbound' && message.related_task_id)?.related_task_id ?? null;
      const npcReplyBody = buildNpcFollowupReply({
        npcId: thread.npc_id,
        relatedTaskId: latestRelatedTaskId,
        userReply: body,
      });
      await insertNpcMessage(db, {
        message_id: `reply_${activeThreadId}_${Date.now()}`,
        thread_id: activeThreadId,
        npc_id: thread.npc_id,
        direction: 'outbound',
        body,
        related_task_id: latestRelatedTaskId,
        created_at: createdAt,
      });
      await insertNpcMessage(db, {
        message_id: `reply_ack_${activeThreadId}_${Date.now()}`,
        thread_id: activeThreadId,
        npc_id: thread.npc_id,
        direction: 'inbound',
        body: npcReplyBody,
        related_task_id: latestRelatedTaskId,
        created_at: new Date().toISOString(),
        read_at: new Date().toISOString(),
      });
      await upsertNpcThread(db, {
        ...thread,
        unread_count: 0,
        last_message_at: new Date().toISOString(),
      });
      await load();
    },
    [activeThreadId, bulletinThread, db, load, messages, thread]
  );

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <ScreenScaffold scroll={false}>
        <SubPageHeader title={title} backTo="/communications" />

        <OckiCard tone={bulletinThread ? 'yellow' : 'warm'} style={styles.headerCard}>
          <View style={styles.headerTopRow}>
            <View style={[styles.headerIconWrap, bulletinThread && styles.headerIconWrapBulletin]}>
              <Ionicons
                name={bulletinThread ? 'megaphone-outline' : 'mail-unread-outline'}
                size={20}
                color={OckiTheme.color.outlineStrong}
                style={bulletinThread ? undefined : styles.hiddenFallbackIcon}
              />
              {!bulletinThread && thread ? (
                <NpcPortrait npcId={thread.npc_id} size={42} style={styles.headerPortrait} />
              ) : null}
            </View>
            <View style={styles.headerTextWrap}>
              <View style={styles.headerTitleRow}>
                <Text style={styles.headerTitle}>{title}</Text>
                {bulletinThread ? (
                  <View style={styles.headerPill}>
                    <Text style={styles.headerPillText}>{t('npcThread.bulletin_pill')}</Text>
                  </View>
                ) : null}
              </View>
              <Text style={styles.headerBody}>
                {bulletinThread
                  ? t('npcThread.bulletin_body')
                  : t('npcThread.thread_body')}
              </Text>
            </View>
          </View>
        </OckiCard>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.messageScrollContent}>
          {messages.map((message) => {
            const inbound = message.direction === 'inbound';
            return (
              <View
                key={message.message_id}
                style={[
                  styles.messageRow,
                  inbound ? styles.messageRowInbound : styles.messageRowOutbound,
                ]}>
                <View
                  style={[
                    styles.messageBubble,
                    inbound ? styles.messageBubbleInbound : styles.messageBubbleOutbound,
                    bulletinThread && inbound && styles.messageBubbleBulletin,
                  ]}>
                  <Text style={styles.messageText}>{message.body}</Text>
                  <Text style={styles.messageTime}>{formatMessageTime(message.created_at)}</Text>
                </View>
              </View>
            );
          })}
        </ScrollView>

        {bulletinThread ? (
          <OckiCard tone="mint" style={styles.replyCard}>
            <Text style={styles.replyTitle}>{t('npcThread.continue_title')}</Text>
            <View style={styles.replyList}>
              <Pressable
                style={styles.replyButton}
                onPressIn={() => void playUiTap()}
                onPress={() => router.push('/world-map' as never)}>
                <Text style={styles.replyButtonText}>{t('npcThread.open_world_map')}</Text>
              </Pressable>
              <Pressable
                style={styles.replyButton}
                onPressIn={() => void playUiTap()}
                onPress={() => router.push('/(db)/(tabs)' as never)}>
                <Text style={styles.replyButtonText}>{t('npcThread.back_home')}</Text>
              </Pressable>
            </View>
          </OckiCard>
        ) : (
          <OckiCard tone="mint" style={styles.replyCard}>
            <Text style={styles.replyTitle}>{t('npcThread.quick_title')}</Text>
            <View style={styles.replyList}>
              {quickReplies.map((reply) => (
                <Pressable
                  key={reply}
                  style={styles.replyButton}
                  onPressIn={() => void playUiTap()}
                  onPress={() => void sendQuickReply(reply)}>
                  <Text style={styles.replyButtonText}>{reply}</Text>
                </Pressable>
              ))}
            </View>
          </OckiCard>
        )}
      </ScreenScaffold>
    </>
  );
}

const styles = StyleSheet.create({
  headerCard: {
    marginBottom: 12,
    gap: 10,
  },
  headerTopRow: {
    flexDirection: 'row',
    gap: 10,
  },
  headerIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 16,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  headerIconWrapBulletin: {
    backgroundColor: '#FFE384',
  },
  hiddenFallbackIcon: {
    position: 'absolute',
    opacity: 0,
  },
  headerPortrait: {
    width: 42,
    height: 42,
  },
  headerTextWrap: {
    flex: 1,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  headerPill: {
    borderRadius: 999,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  headerPillText: {
    fontSize: 10,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  headerBody: {
    marginTop: 4,
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
  },
  messageScrollContent: {
    gap: 10,
    paddingBottom: 16,
  },
  messageRow: {
    flexDirection: 'row',
  },
  messageRowInbound: {
    justifyContent: 'flex-start',
  },
  messageRowOutbound: {
    justifyContent: 'flex-end',
  },
  messageBubble: {
    maxWidth: '84%',
    borderRadius: 22,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  messageBubbleInbound: {
    backgroundColor: '#FFFDF6',
  },
  messageBubbleOutbound: {
    backgroundColor: '#D8FFF0',
  },
  messageBubbleBulletin: {
    backgroundColor: '#FFF6C7',
  },
  messageText: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '700',
    color: OckiTheme.color.outlineStrong,
  },
  messageTime: {
    fontSize: 11,
    fontWeight: '800',
    color: OckiTheme.color.textSecondary,
    alignSelf: 'flex-end',
  },
  replyCard: {
    marginTop: 8,
    gap: 10,
  },
  replyTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  replyList: {
    gap: 8,
  },
  replyButton: {
    minHeight: 48,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  replyButtonText: {
    fontSize: 14,
    fontWeight: '800',
    color: OckiTheme.color.outlineStrong,
  },
});
