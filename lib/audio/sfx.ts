import { Audio } from 'expo-av';
import { Platform } from 'react-native';

export type UiSoundName =
  | 'tap'
  | 'reveal'
  | 'success'
  | 'call_incoming'
  | 'photo_board_open'
  | 'broadcast_open'
  | 'voice_inbox_open'
  | 'ai_start'
  | 'ai_tick'
  | 'ai_done'
  | 'quality_pass'
  | 'quality_retry';

const SOUND_ASSETS: Record<UiSoundName, number> = {
  tap: require('@/assets/sounds/ui_tap.wav'),
  reveal: require('@/assets/sounds/ui_reveal.wav'),
  success: require('@/assets/sounds/ui_success.wav'),
  call_incoming: require('@/assets/sounds/ui_call_incoming.wav'),
  photo_board_open: require('@/assets/sounds/ui_photo_board_open.wav'),
  broadcast_open: require('@/assets/sounds/ui_broadcast_open.wav'),
  voice_inbox_open: require('@/assets/sounds/ui_voice_inbox_open.wav'),
  ai_start: require('@/assets/sounds/ui_ai_start.wav'),
  ai_tick: require('@/assets/sounds/ui_ai_tick.wav'),
  ai_done: require('@/assets/sounds/ui_ai_done.wav'),
  quality_pass: require('@/assets/sounds/ui_quality_pass.wav'),
  quality_retry: require('@/assets/sounds/ui_quality_retry.wav'),
};

const SOUND_VOLUMES: Record<UiSoundName, number> = {
  tap: 0.55,
  reveal: 0.46,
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
};

const loadedSounds: Partial<Record<UiSoundName, Audio.Sound>> = {};
let audioModeSet = false;

export async function ensureAudioMode(): Promise<void> {
  if (Platform.OS === 'web') return;
  if (!audioModeSet) {
    try {
      await Audio.setAudioModeAsync({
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
  if (Platform.OS === 'web') return;
  await ensureAudioMode();
  try {
    for (const soundName of Object.keys(SOUND_ASSETS) as UiSoundName[]) {
      if (!loadedSounds[soundName]) {
        const { sound } = await Audio.Sound.createAsync(SOUND_ASSETS[soundName], {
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
  if (Platform.OS === 'web') return;
  const sound = loadedSounds[soundName];
  if (!sound) return;
  try {
    await sound.replayAsync();
  } catch {
    /* */
  }
}

export async function playTapSound(): Promise<void> {
  await playUiSound('tap');
}

export async function playUiSuccessSound(): Promise<void> {
  await playUiSound('success');
}
