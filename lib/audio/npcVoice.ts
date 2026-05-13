import { Audio, type AVPlaybackSource } from 'expo-av';
import { Platform } from 'react-native';

import { GENERATED_NPC_VOICE_SOURCES } from '@/lib/audio/generatedNpcVoiceRegistry';
import { ensureAudioMode } from '@/lib/audio/sfx';

export type NpcVoiceIntent = 'greeting' | 'thinking' | 'celebrate' | 'sad';

const NPC_VOICE_SOURCES = GENERATED_NPC_VOICE_SOURCES as Partial<Record<string, AVPlaybackSource>>;

const loadedVoiceSounds = new Map<string, Audio.Sound>();
let activeVoiceSound: Audio.Sound | null = null;

function sourceKey(npcId: string, intent: NpcVoiceIntent) {
  return `${npcId}:${intent}`;
}

export function hasNpcVoiceIntentSource(npcId: string, intent: NpcVoiceIntent) {
  return Object.prototype.hasOwnProperty.call(NPC_VOICE_SOURCES, sourceKey(npcId, intent));
}

export async function playNpcVoiceIntent(npcId: string, intent: NpcVoiceIntent): Promise<boolean> {
  if (Platform.OS === 'web') return false;

  const key = sourceKey(npcId, intent);
  const source = NPC_VOICE_SOURCES[key];
  if (!source) {
    return false;
  }

  try {
    await stopNpcVoiceIntent();
    await ensureAudioMode();
    let sound = loadedVoiceSounds.get(key) ?? null;
    if (!sound) {
      const created = await Audio.Sound.createAsync(source, {
        shouldPlay: false,
        volume: 0.8,
      });
      sound = created.sound;
      loadedVoiceSounds.set(key, sound);
    }
    await sound.replayAsync();
    activeVoiceSound = sound;
    return true;
  } catch {
    return false;
  }
}

export async function stopNpcVoiceIntent(): Promise<void> {
  if (!activeVoiceSound) return;
  try {
    await activeVoiceSound.stopAsync();
  } catch {
    /* ignore */
  } finally {
    activeVoiceSound = null;
  }
}
