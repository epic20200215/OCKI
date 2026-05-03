import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ScenePanelEntrance, SceneStackItemEntrance } from '@/components/tasks/TaskSceneMotion';
import { OckiTheme } from '@/constants/OckiTheme';
import type { TaskInteractionPayload } from '@/lib/course/types';
import { getNpcProfile } from '@/lib/npc/npcProfiles';

export function TaskEvidenceInbox({
  payload,
  triggerKey = 0,
}: {
  payload: TaskInteractionPayload;
  triggerKey?: number;
}) {
  const { t } = useTranslation();
  const firstItem = payload.items[0];
  const firstNpcId = payload.items.find((item) => item.npc_id)?.npc_id;
  const profile = firstNpcId ? getNpcProfile(firstNpcId) : null;
  const iconName =
    payload.mode === 'incoming_call'
      ? 'call-outline'
      : payload.mode === 'broadcast'
        ? 'megaphone-outline'
        : 'mail-open-outline';

  return (
    <ScenePanelEntrance triggerKey={triggerKey}>
      <View style={styles.wrap}>
        <SceneStackItemEntrance triggerKey={triggerKey}>
          <View style={styles.callCard}>
            <View style={styles.iconWrap}>
              <Ionicons name={iconName} size={21} color={OckiTheme.color.outlineStrong} />
            </View>
            <View style={styles.textWrap}>
              <Text style={styles.sourceLine} numberOfLines={1}>
                {profile?.displayName ?? payload.source_label ?? t(`taskWidgets.capture_mode_${payload.mode}`)}
              </Text>
              <Text style={styles.title} numberOfLines={1}>
                {payload.title ?? firstItem?.title ?? t(`taskWidgets.capture_mode_${payload.mode}`)}
              </Text>
              {payload.body || firstItem?.body ? (
                <Text style={styles.body} numberOfLines={2}>
                  {payload.body ?? firstItem?.body}
                </Text>
              ) : null}
            </View>
          </View>
        </SceneStackItemEntrance>
        {payload.items.length > 1 ? (
          <Text style={styles.moreText}>另有 {payload.items.length - 1} 条线索已放入证据篮</Text>
        ) : null}
      </View>
    </ScenePanelEntrance>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 6,
  },
  callCard: {
    minHeight: 76,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 20,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFFDF8',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  iconWrap: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#EAF5FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  textWrap: {
    flex: 1,
    gap: 2,
  },
  sourceLine: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '900',
    color: OckiTheme.color.moodAiAccent,
  },
  title: {
    fontSize: 15,
    lineHeight: 19,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  body: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '800',
    color: OckiTheme.color.textSecondary,
  },
  moreText: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '800',
    color: OckiTheme.color.textSecondary,
  },
});
