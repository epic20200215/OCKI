import { Asset } from 'expo-asset';
import { Audio, type AVPlaybackSource } from 'expo-av';
import { Platform } from 'react-native';

import { ensureAudioMode } from '@/lib/audio/sfx';

const MUSIC_SOURCES = [
  require('../../assets/sounds/music/ocki01.mp3'),
  require('../../assets/sounds/music/ocki02.mp3'),
] as const satisfies readonly AVPlaybackSource[];

const TARGET_VOLUME = 0.32;
const FADE_DURATION_MS = 5000;
const REPLAY_DELAY_MS = 30000;
const FADE_TICK_MS = 100;

let shouldPlay = false;
let generation = 0;
let activeNativeSound: Audio.Sound | null = null;
let activeWebAudio: HTMLAudioElement | null = null;
let activeNativeVolume = 0;
let replayTimer: ReturnType<typeof setTimeout> | null = null;
let fadeTimer: ReturnType<typeof setInterval> | null = null;
let fadeOutTimer: ReturnType<typeof setTimeout> | null = null;
let webGestureRetryAttached = false;

function clearTimer(timer: ReturnType<typeof setTimeout> | null) {
  if (timer) clearTimeout(timer);
}

function clearTimers() {
  clearTimer(replayTimer);
  clearTimer(fadeOutTimer);
  replayTimer = null;
  fadeOutTimer = null;
  if (fadeTimer) {
    clearInterval(fadeTimer);
    fadeTimer = null;
  }
}

function pickMusicSource() {
  return MUSIC_SOURCES[Math.floor(Math.random() * MUSIC_SOURCES.length)];
}

function getWebMusicUri(source: AVPlaybackSource): string | null {
  const asset = Asset.fromModule(source as Parameters<typeof Asset.fromModule>[0]);
  return asset.localUri ?? asset.uri ?? null;
}

function fadeWebAudio(audio: HTMLAudioElement, toVolume: number, durationMs = FADE_DURATION_MS) {
  if (fadeTimer) clearInterval(fadeTimer);
  const fromVolume = audio.volume;
  const startedAt = Date.now();
  fadeTimer = setInterval(() => {
    const progress = Math.min(1, (Date.now() - startedAt) / durationMs);
    audio.volume = fromVolume + (toVolume - fromVolume) * progress;
    if (progress >= 1 && fadeTimer) {
      clearInterval(fadeTimer);
      fadeTimer = null;
    }
  }, FADE_TICK_MS);
}

function fadeNativeSound(sound: Audio.Sound, toVolume: number, durationMs = FADE_DURATION_MS) {
  if (fadeTimer) clearInterval(fadeTimer);
  const fromVolume = activeNativeVolume;
  let currentStep = 0;
  const steps = Math.max(1, Math.round(durationMs / FADE_TICK_MS));
  fadeTimer = setInterval(() => {
    currentStep += 1;
    const progress = Math.min(1, currentStep / steps);
    activeNativeVolume = fromVolume + (toVolume - fromVolume) * progress;
    void sound.setVolumeAsync(activeNativeVolume).catch(() => {});
    if (progress >= 1 && fadeTimer) {
      clearInterval(fadeTimer);
      fadeTimer = null;
    }
  }, FADE_TICK_MS);
}

function scheduleReplay(token: number) {
  if (!shouldPlay || token !== generation) return;
  clearTimer(replayTimer);
  replayTimer = setTimeout(() => {
    void playRandomTrack(token);
  }, REPLAY_DELAY_MS);
}

function scheduleWebFadeOut(audio: HTMLAudioElement) {
  const schedule = () => {
    if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;
    clearTimer(fadeOutTimer);
    fadeOutTimer = setTimeout(() => {
      if (activeWebAudio === audio && shouldPlay) {
        fadeWebAudio(audio, 0);
      }
    }, Math.max(0, audio.duration * 1000 - FADE_DURATION_MS));
  };

  if (Number.isFinite(audio.duration) && audio.duration > 0) {
    schedule();
  } else {
    audio.addEventListener('loadedmetadata', schedule, { once: true });
  }
}

function armWebGestureRetry() {
  if (webGestureRetryAttached || typeof window === 'undefined') return;
  webGestureRetryAttached = true;
  const retry = () => {
    webGestureRetryAttached = false;
    window.removeEventListener('pointerdown', retry);
    window.removeEventListener('keydown', retry);
    if (shouldPlay && !activeWebAudio) {
      void playRandomTrack(generation);
    }
  };
  window.addEventListener('pointerdown', retry, { once: true });
  window.addEventListener('keydown', retry, { once: true });
}

async function playWebTrack(token: number) {
  const uri = getWebMusicUri(pickMusicSource());
  if (!uri || typeof window === 'undefined') return;

  const audio = new window.Audio(uri);
  audio.preload = 'auto';
  audio.loop = false;
  audio.volume = 0;
  activeWebAudio = audio;

  audio.addEventListener(
    'ended',
    () => {
      if (activeWebAudio === audio) {
        activeWebAudio = null;
      }
      scheduleReplay(token);
    },
    { once: true }
  );
  scheduleWebFadeOut(audio);

  try {
    await audio.play();
    fadeWebAudio(audio, TARGET_VOLUME);
  } catch {
    activeWebAudio = null;
    armWebGestureRetry();
    scheduleReplay(token);
  }
}

async function playNativeTrack(token: number) {
  await ensureAudioMode();
  const { sound, status } = await Audio.Sound.createAsync(pickMusicSource(), {
    shouldPlay: false,
    volume: 0,
  });
  activeNativeSound = sound;
  activeNativeVolume = 0;

  sound.setOnPlaybackStatusUpdate((playbackStatus) => {
    if (!playbackStatus.isLoaded || !playbackStatus.didJustFinish) return;
    if (activeNativeSound === sound) {
      activeNativeSound = null;
    }
    void sound.unloadAsync().catch(() => {});
    scheduleReplay(token);
  });

  if (status.isLoaded && status.durationMillis) {
    fadeOutTimer = setTimeout(() => {
      if (activeNativeSound === sound && shouldPlay) {
        fadeNativeSound(sound, 0);
      }
    }, Math.max(0, status.durationMillis - FADE_DURATION_MS));
  }

  await sound.playAsync();
  fadeNativeSound(sound, TARGET_VOLUME);
}

async function playRandomTrack(token: number) {
  if (!shouldPlay || token !== generation) return;
  clearTimers();

  try {
    if (Platform.OS === 'web') {
      await playWebTrack(token);
      return;
    }
    await playNativeTrack(token);
  } catch {
    scheduleReplay(token);
  }
}

export function startMainBackgroundMusic() {
  if (shouldPlay) return;
  shouldPlay = true;
  generation += 1;
  void playRandomTrack(generation);
}

export function stopMainBackgroundMusic() {
  if (!shouldPlay && !activeNativeSound && !activeWebAudio) return;
  shouldPlay = false;
  generation += 1;
  clearTimer(replayTimer);
  clearTimer(fadeOutTimer);
  replayTimer = null;
  fadeOutTimer = null;

  const webAudio = activeWebAudio;
  if (webAudio) {
    fadeWebAudio(webAudio, 0);
    setTimeout(() => {
      if (activeWebAudio !== webAudio) return;
      try {
        webAudio.pause();
        webAudio.currentTime = 0;
      } catch {
        /* ignore */
      }
      activeWebAudio = null;
    }, FADE_DURATION_MS);
  }

  const nativeSound = activeNativeSound;
  if (nativeSound) {
    fadeNativeSound(nativeSound, 0);
    setTimeout(() => {
      if (activeNativeSound !== nativeSound) return;
      void nativeSound
        .stopAsync()
        .catch(() => {})
        .finally(() => {
          void nativeSound.unloadAsync().catch(() => {});
          if (activeNativeSound === nativeSound) {
            activeNativeSound = null;
          }
        });
    }, FADE_DURATION_MS);
  }
}
