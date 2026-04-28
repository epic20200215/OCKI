import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { OckiTheme, sketchCardShadow } from '@/constants/OckiTheme';
import type { TaskInteractionPayload } from '@/lib/course/types';
import { getNpcProfile } from '@/lib/npc/npcProfiles';
import { ScenePanelEntrance, SceneStackItemEntrance } from '@/components/tasks/TaskSceneMotion';

export function TaskEvidenceInbox({
  payload,
  triggerKey = 0,
}: {
  payload: TaskInteractionPayload;
  triggerKey?: number;
}) {
  const { t } = useTranslation();
  const firstNpcId = payload.items.find((item) => item.npc_id)?.npc_id;
  const profile = firstNpcId ? getNpcProfile(firstNpcId) : null;

  return (
    <ScenePanelEntrance triggerKey={triggerKey}>
      <View style={styles.wrap}>
        <SceneStackItemEntrance triggerKey={triggerKey}>
          <View style={styles.headerRow}>
            <View style={styles.badge}>
              <Ionicons
                name={payload.mode === 'incoming_call' ? 'call-outline' : payload.mode === 'broadcast' ? 'megaphone-outline' : 'mail-open-outline'}
                size={15}
                color={OckiTheme.color.outlineStrong}
              />
              <Text style={styles.badgeText}>
                {payload.source_label ?? t(`taskWidgets.capture_mode_${payload.mode}`)}
              </Text>
            </View>
            {profile ? <Text style={styles.sourceName}>{profile.displayName}</Text> : null}
          </View>
        </SceneStackItemEntrance>

        {payload.title ? (
          <SceneStackItemEntrance delayMs={40} triggerKey={triggerKey}>
            <Text style={styles.title}>{payload.title}</Text>
          </SceneStackItemEntrance>
        ) : null}
        {payload.body ? (
          <SceneStackItemEntrance delayMs={70} triggerKey={triggerKey}>
            <Text style={styles.body}>{payload.body}</Text>
          </SceneStackItemEntrance>
        ) : null}

        <View style={styles.itemList}>
          {payload.items.map((item, index) => (
            <SceneStackItemEntrance
              key={item.id}
              delayMs={110 + Math.min(index * 60, 180)}
              triggerKey={triggerKey}>
              <View style={styles.itemCard}>
                <View style={styles.itemTopRow}>
                  <View style={styles.itemIconWrap}>
                    <Ionicons
                      name={
                        item.kind === 'call'
                          ? 'call'
                          : item.kind === 'photo'
                            ? 'image-outline'
                            : item.kind === 'broadcast'
                              ? 'radio-outline'
                              : 'mic-outline'
                      }
                      size={16}
                      color={OckiTheme.color.outlineStrong}
                    />
                  </View>
                  <Text style={styles.itemTitle}>{item.title}</Text>
                </View>
                {item.body ? <Text style={styles.itemBody}>{item.body}</Text> : null}
                {item.transcript?.length ? (
                  <View style={styles.transcriptBubble}>
                    {item.transcript.map((line, lineIndex) => (
                      <Text key={`${item.id}:${lineIndex}`} style={styles.transcriptLine}>
                        {line}
                      </Text>
                    ))}
                  </View>
                ) : null}
                {item.meta?.length ? (
                  <View style={styles.metaWrap}>
                    {item.meta.map((meta) => (
                      <View key={`${item.id}:${meta}`} style={styles.metaChip}>
                        <Text style={styles.metaChipText}>{meta}</Text>
                      </View>
                    ))}
                  </View>
                ) : null}
              </View>
            </SceneStackItemEntrance>
          ))}
        </View>
      </View>
    </ScenePanelEntrance>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#EAF5FF',
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  sourceName: {
    fontSize: 12,
    fontWeight: '900',
    color: OckiTheme.color.moodAiAccent,
  },
  title: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  body: {
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
  },
  itemList: {
    gap: 10,
  },
  itemCard: {
    borderRadius: 24,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFFDF8',
    padding: 14,
    gap: 10,
    ...sketchCardShadow,
  },
  itemTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  itemIconWrap: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemTitle: {
    flex: 1,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  itemBody: {
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
  },
  transcriptBubble: {
    borderRadius: 18,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#F3EEFF',
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 6,
  },
  transcriptLine: {
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '800',
    color: OckiTheme.color.outlineStrong,
  },
  metaWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  metaChip: {
    borderRadius: 999,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFF3C7',
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  metaChipText: {
    fontSize: 11,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
});
