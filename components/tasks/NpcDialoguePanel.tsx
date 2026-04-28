import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { NpcDialoguePortrait } from '@/components/art/NpcDialoguePortrait';
import {
  DialogueBubbleEntrance,
  DialoguePortraitEntrance,
  SceneAttention,
  ScenePanelEntrance,
  SceneStackItemEntrance,
} from '@/components/tasks/TaskSceneMotion';
import { OckiCard } from '@/components/ui/OckiCard';
import { OckiTheme } from '@/constants/OckiTheme';
import { playNpcVoiceIntent } from '@/lib/audio/npcVoice';
import { consumeNpcGreetingOnce, type NpcDialogueScene } from '@/lib/npc/dialogueScene';

export function NpcDialoguePanel({ scene }: { scene: NpcDialogueScene | null }) {
  const [revealedCount, setRevealedCount] = useState(() => (scene?.turns.length ? 1 : 0));
  const playedTurnIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    playedTurnIdsRef.current.clear();
    setRevealedCount(scene?.turns.length ? 1 : 0);
  }, [scene?.sceneId, scene?.turns.length]);

  useEffect(() => {
    if (!scene || revealedCount >= scene.turns.length) return;
    const timeout = setTimeout(() => {
      setRevealedCount((current) => Math.min(scene.turns.length, current + 1));
    }, 480);
    return () => clearTimeout(timeout);
  }, [revealedCount, scene]);

  const visibleTurns = useMemo(
    () => scene?.turns.slice(0, revealedCount) ?? [],
    [revealedCount, scene?.turns]
  );
  const currentTurn = visibleTurns[visibleTurns.length - 1] ?? null;

  useEffect(() => {
    if (!scene || !currentTurn?.voiceCue || currentTurn.speaker !== 'npc' || !currentTurn.npcId) return;
    const playbackKey = `${scene.sceneId}:${currentTurn.id}`;
    if (playedTurnIdsRef.current.has(playbackKey)) {
      return;
    }
    playedTurnIdsRef.current.add(playbackKey);

    if (
      currentTurn.voiceCue.oncePerTask &&
      !consumeNpcGreetingOnce(scene.attemptId, currentTurn.npcId)
    ) {
      return;
    }

    void playNpcVoiceIntent(currentTurn.npcId, currentTurn.voiceCue.intent);
  }, [currentTurn, scene]);

  if (!scene || !scene.turns.length) return null;

  return (
    <Pressable
      disabled={revealedCount >= scene.turns.length}
      onPress={() => setRevealedCount(scene.turns.length)}>
      <ScenePanelEntrance>
        <OckiCard tone="mint" style={styles.card}>
          <SceneStackItemEntrance>
            <Text style={styles.title}>{scene.title}</Text>
          </SceneStackItemEntrance>
          <View style={styles.dialogueList}>
          {visibleTurns.map((turn, index) => {
            const isLatestTurn = index === visibleTurns.length - 1;
            const previous = scene.turns[index - 1];
            const showPortrait =
              turn.speaker === 'npc' &&
              turn.npcId &&
              (!previous || previous.speaker !== 'npc' || previous.npcId !== turn.npcId);
            return (
              <SceneStackItemEntrance
                key={turn.id}
                delayMs={Math.min(index * 80, 180)}
                triggerKey={index}>
                <View
                  style={[
                    styles.turnRow,
                    turn.speaker === 'player' ? styles.playerRow : styles.npcRow,
                    !isLatestTurn ? styles.pastTurnRow : null,
                  ]}>
                  {turn.speaker === 'npc' && turn.npcId ? (
                    <View style={styles.portraitWrap}>
                      {showPortrait ? (
                        <DialoguePortraitEntrance triggerKey={index}>
                          <NpcDialoguePortrait
                            npcId={turn.npcId}
                            expression={turn.expression ?? 'default'}
                          />
                        </DialoguePortraitEntrance>
                      ) : (
                        <View style={styles.portraitSpacer} />
                      )}
                    </View>
                  ) : null}
                  <View
                    style={[
                      styles.bubbleColumn,
                      turn.speaker === 'player' ? styles.playerBubbleColumn : null,
                    ]}>
                    {turn.speaker === 'npc' && turn.displayName ? (
                      <DialogueBubbleEntrance delayMs={20} triggerKey={index}>
                        <View style={styles.nameChip}>
                          <Text style={styles.nameChipText}>{turn.displayName}</Text>
                        </View>
                      </DialogueBubbleEntrance>
                    ) : null}
                    <DialogueBubbleEntrance delayMs={showPortrait ? 90 : 30} triggerKey={index}>
                      <SceneAttention active={isLatestTurn}>
                        <View
                          style={[
                            styles.bubble,
                            turn.speaker === 'player' ? styles.playerBubble : styles.npcBubble,
                            isLatestTurn ? styles.activeBubble : null,
                          ]}>
                          <Text style={styles.line}>{turn.text}</Text>
                        </View>
                      </SceneAttention>
                    </DialogueBubbleEntrance>
                  </View>
                </View>
              </SceneStackItemEntrance>
            );
          })}
          </View>
        </OckiCard>
      </ScenePanelEntrance>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 10,
  },
  title: {
    fontSize: 14,
    fontWeight: '900',
    color: OckiTheme.color.moodAiAccent,
  },
  dialogueList: {
    gap: 10,
  },
  turnRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
  },
  pastTurnRow: {
    opacity: 0.88,
  },
  npcRow: {
    alignSelf: 'stretch',
  },
  playerRow: {
    alignSelf: 'stretch',
    justifyContent: 'flex-end',
  },
  portraitWrap: {
    width: 148,
    minHeight: 212,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  portraitSpacer: {
    width: 148,
    height: 0,
  },
  bubbleColumn: {
    flex: 1,
    gap: 8,
  },
  playerBubbleColumn: {
    alignItems: 'flex-end',
    marginLeft: 42,
  },
  nameChip: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFF7CC',
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  nameChipText: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  bubble: {
    borderRadius: 18,
    borderWidth: 2,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  activeBubble: {
    transform: [{ translateY: -1 }],
  },
  npcBubble: {
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: OckiTheme.color.surfaceCard,
  },
  playerBubble: {
    alignSelf: 'flex-end',
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#F4EDFF',
  },
  line: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '700',
    color: OckiTheme.color.outlineStrong,
  },
});
