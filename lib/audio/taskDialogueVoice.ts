import { Asset } from 'expo-asset';
import { Audio, type AVPlaybackSource } from 'expo-av';
import { Platform } from 'react-native';

import { ensureAudioMode } from '@/lib/audio/sfx';

type TaskDialogueVoiceKey = `${string}:${string}`;

const LOST_PET_VOICE_SOURCES = {
  'task_main_lost_pet_basic:B01:npc:0': require('../../assets/sounds/task-dialogue-voice/mainline/task_main_lost_pet_basic/01.mp3'),
} as const satisfies Partial<Record<TaskDialogueVoiceKey, AVPlaybackSource>>;

const TASK_DIALOGUE_VOICE_SOURCES: Partial<Record<TaskDialogueVoiceKey, AVPlaybackSource>> = {
  ...LOST_PET_VOICE_SOURCES,
};

const loadedNativeVoices = new Map<TaskDialogueVoiceKey, Audio.Sound>();
const loadedWebVoices = new Map<TaskDialogueVoiceKey, HTMLAudioElement>();
let activeNativeVoice: Audio.Sound | null = null;
let activeWebVoice: HTMLAudioElement | null = null;
let activeVoiceKey: TaskDialogueVoiceKey | null = null;

function voiceKey(taskId: string, turnId: string): TaskDialogueVoiceKey {
  return `${taskId}:${turnId}`;
}

function getWebVoiceUri(source: AVPlaybackSource): string | null {
  const asset = Asset.fromModule(source as Parameters<typeof Asset.fromModule>[0]);
  return asset.localUri ?? asset.uri ?? null;
}

export async function playTaskDialogueVoice(taskId: string, turnId: string): Promise<boolean> {
  const key = voiceKey(taskId, turnId);
  const source = TASK_DIALOGUE_VOICE_SOURCES[key];
  if (!source) return false;
  if (activeVoiceKey === key && (activeWebVoice || activeNativeVoice)) return true;
  await stopTaskDialogueVoice();

  if (Platform.OS === 'web') {
    if (typeof window === 'undefined') return false;
    let audio = loadedWebVoices.get(key) ?? null;
    if (!audio) {
      const uri = getWebVoiceUri(source);
      if (!uri) return false;
      audio = new window.Audio(uri);
      audio.preload = 'auto';
      audio.volume = 0.84;
      loadedWebVoices.set(key, audio);
    }
    try {
      audio.currentTime = 0;
      await audio.play();
      activeWebVoice = audio;
      activeVoiceKey = key;
      return true;
    } catch {
      return false;
    }
  }

  try {
    await ensureAudioMode();
    let sound = loadedNativeVoices.get(key) ?? null;
    if (!sound) {
      const created = await Audio.Sound.createAsync(source, {
        shouldPlay: false,
        volume: 0.84,
      });
      sound = created.sound;
      loadedNativeVoices.set(key, sound);
    }
    await sound.replayAsync();
    activeNativeVoice = sound;
    activeVoiceKey = key;
    return true;
  } catch {
    return false;
  }
}

export async function stopTaskDialogueVoice(): Promise<void> {
  if (Platform.OS === 'web') {
    if (!activeWebVoice) return;
    try {
      activeWebVoice.pause();
      activeWebVoice.currentTime = 0;
    } catch {
      /* ignore */
    } finally {
      activeWebVoice = null;
      activeVoiceKey = null;
    }
    return;
  }

  if (!activeNativeVoice) return;
  try {
    await activeNativeVoice.stopAsync();
  } catch {
    /* ignore */
  } finally {
    activeNativeVoice = null;
    activeVoiceKey = null;
  }
}
