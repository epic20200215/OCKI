import { Asset } from 'expo-asset';
import { Audio as ExpoAudio } from 'expo-av';
import { Platform } from 'react-native';

export type UiSoundName =
  | 'tap'
  | 'reveal'
  | 'dialogue_next'
  | 'success'
  | 'call_incoming'
  | 'photo_board_open'
  | 'broadcast_open'
  | 'voice_inbox_open'
  | 'ai_start'
  | 'ai_tick'
  | 'ai_done'
  | 'quality_pass'
  | 'quality_retry'
  | 'world_feedback';

const SOUND_ASSETS: Record<UiSoundName, number> = {
  tap: require('../../assets/sounds/task-flow/ui_tap.wav'),
  reveal: require('../../assets/sounds/task-flow/ui_reveal.wav'),
  dialogue_next: require('../../assets/sounds/task-flow/ui_dialogue_next.wav'),
  success: require('../../assets/sounds/task-flow/ui_success.wav'),
  call_incoming: require('../../assets/sounds/task-flow/ui_call_incoming.wav'),
  photo_board_open: require('../../assets/sounds/task-flow/ui_photo_board_open.wav'),
  broadcast_open: require('../../assets/sounds/task-flow/ui_broadcast_open.wav'),
  voice_inbox_open: require('../../assets/sounds/task-flow/ui_voice_inbox_open.wav'),
  ai_start: require('../../assets/sounds/task-flow/ui_ai_start.wav'),
  ai_tick: require('../../assets/sounds/task-flow/ui_ai_tick.wav'),
  ai_done: require('../../assets/sounds/task-flow/ui_ai_done.wav'),
  quality_pass: require('../../assets/sounds/task-flow/ui_quality_pass.wav'),
  quality_retry: require('../../assets/sounds/task-flow/ui_quality_retry.wav'),
  world_feedback: require('../../assets/sounds/task-flow/ui_world_feedback.wav'),
};

const SOUND_VOLUMES: Record<UiSoundName, number> = {
  tap: 0.55,
  reveal: 0.46,
  dialogue_next: 0.36,
  success: 0.72,
  call_incoming: 0.62,
  photo_board_open: 0.58,
  broadcast_open: 0.58,
  voice_inbox_open: 0.54,
  ai_start: 0.56,
  ai_tick: 0.4,
  ai_done: 0.62,
  quality_pass: 0.58,
  quality_retry: 0.54,
  world_feedback: 0.58,
};

const loadedSounds: Partial<Record<UiSoundName, ExpoAudio.Sound>> = {};
const webSounds: Partial<Record<UiSoundName, HTMLAudioElement>> = {};
const loopingSounds: Partial<Record<UiSoundName, ExpoAudio.Sound>> = {};
let audioModeSet = false;

function getWebSoundUri(soundName: UiSoundName): string | null {
  const asset = Asset.fromModule(SOUND_ASSETS[soundName]);
  return asset.localUri ?? asset.uri ?? null;
}

export async function ensureAudioMode(): Promise<void> {
  if (Platform.OS === 'web') return;
  if (!audioModeSet) {
    try {
      await ExpoAudio.setAudioModeAsync({
        playsInSilentModeIOS: true,
        allowsRecordingIOS: false,
        staysActiveInBackground: false,
        shouldDuckAndroid: true,
        playThroughEarpieceAndroid: false,
      });
    } catch {
      /* ignore */
    }
    audioModeSet = true;
  }
}

export async function preloadUiSounds(): Promise<void> {
  if (Platform.OS === 'web') {
    if (typeof window === 'undefined') return;
    for (const soundName of Object.keys(SOUND_ASSETS) as UiSoundName[]) {
      if (!webSounds[soundName]) {
        const uri = getWebSoundUri(soundName);
        if (!uri) continue;
        const audio = new window.Audio(uri);
        audio.preload = 'auto';
        audio.volume = SOUND_VOLUMES[soundName];
        webSounds[soundName] = audio;
      }
    }
    return;
  }
  await ensureAudioMode();
  try {
    for (const soundName of Object.keys(SOUND_ASSETS) as UiSoundName[]) {
      if (!loadedSounds[soundName]) {
        const { sound } = await ExpoAudio.Sound.createAsync(SOUND_ASSETS[soundName], {
          shouldPlay: false,
          volume: SOUND_VOLUMES[soundName],
        });
        loadedSounds[soundName] = sound;
      }
    }
  } catch {
    /* simulator / missing codec */
  }
}

export async function playUiSound(soundName: UiSoundName): Promise<void> {
  if (Platform.OS === 'web') {
    if (typeof window === 'undefined') return;
    let audio = webSounds[soundName];
    if (!audio) {
      const uri = getWebSoundUri(soundName);
      if (!uri) return;
      audio = new window.Audio(uri);
      audio.preload = 'auto';
      audio.volume = SOUND_VOLUMES[soundName];
      webSounds[soundName] = audio;
    }
    try {
      audio.currentTime = 0;
      await audio.play();
    } catch {
      /* browser may require a user gesture */
    }
    return;
  }
  const sound = loadedSounds[soundName];
  if (!sound) return;
  try {
    await sound.replayAsync();
  } catch {
    /* */
  }
}

export async function startLoopingUiSound(soundName: UiSoundName): Promise<void> {
  if (Platform.OS === 'web') {
    if (typeof window === 'undefined') return;
    let audio = webSounds[soundName];
    if (!audio) {
      const uri = getWebSoundUri(soundName);
      if (!uri) return;
      audio = new window.Audio(uri);
      audio.preload = 'auto';
      audio.volume = SOUND_VOLUMES[soundName];
      webSounds[soundName] = audio;
    }
    try {
      audio.loop = true;
      audio.currentTime = 0;
      await audio.play();
    } catch {
      /* browser may require a user gesture */
    }
    return;
  }

  await ensureAudioMode();
  try {
    let sound = loopingSounds[soundName] ?? loadedSounds[soundName];
    if (!sound) {
      const created = await ExpoAudio.Sound.createAsync(SOUND_ASSETS[soundName], {
        shouldPlay: false,
        volume: SOUND_VOLUMES[soundName],
        isLooping: true,
      });
      sound = created.sound;
    }
    loopingSounds[soundName] = sound;
    await sound.setIsLoopingAsync(true);
    await sound.replayAsync();
  } catch {
    /* simulator / missing codec */
  }
}

export async function stopUiSound(soundName: UiSoundName): Promise<void> {
  if (Platform.OS === 'web') {
    const audio = webSounds[soundName];
    if (!audio) return;
    audio.pause();
    audio.loop = false;
    audio.currentTime = 0;
    return;
  }

  const sound = loopingSounds[soundName] ?? loadedSounds[soundName];
  if (!sound) return;
  try {
    await sound.setIsLoopingAsync(false);
    await sound.stopAsync();
  } catch {
    /* simulator / missing codec */
  }
}

export async function playTapSound(): Promise<void> {
  await playUiSound('tap');
}

export async function playUiSuccessSound(): Promise<void> {
  await playUiSound('success');
}
