/**
 * Generates stylized mono WAV UI SFX in-repo, with no external licensing risk.
 * Run: node scripts/gen-ui-sounds.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(__dirname, '..', 'assets', 'sounds', 'task-flow');
const sr = 22050;

function writeWav(filepath, samples, sampleRate = sr) {
  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = sampleRate * numChannels * (bitsPerSample / 8);
  const blockAlign = numChannels * (bitsPerSample / 8);
  const dataSize = samples.length * 2;
  const buf = Buffer.alloc(44 + dataSize);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + dataSize, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(numChannels, 22);
  buf.writeUInt32LE(sampleRate, 24);
  buf.writeUInt32LE(byteRate, 28);
  buf.writeUInt16LE(blockAlign, 32);
  buf.writeUInt16LE(bitsPerSample, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(dataSize, 40);
  for (let i = 0; i < samples.length; i++) {
    buf.writeInt16LE(Math.max(-32768, Math.min(32767, samples[i] | 0)), 44 + i * 2);
  }
  fs.mkdirSync(path.dirname(filepath), { recursive: true });
  fs.writeFileSync(filepath, buf);
}

function midiToFreq(midi) {
  return 440 * 2 ** ((midi - 69) / 12);
}

function makeSamples(durationSec) {
  return new Array(Math.floor(sr * durationSec)).fill(0);
}

function normalize(samples, peak = 15000) {
  let max = 0;
  for (const sample of samples) max = Math.max(max, Math.abs(sample));
  const scale = max > 0 ? peak / max : 1;
  return samples.map((sample) => Math.floor(sample * scale));
}

function makeRand(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0xffffffff;
  };
}

function addTone(
  samples,
  startSec,
  durationSec,
  {
    freqStart,
    freqEnd = freqStart,
    amp,
    attackSec = 0.01,
    decay = 4,
    releaseSec = 0.06,
    harmonics = [1, 0.32, 0.14],
    vibratoHz = 0,
    vibratoDepth = 0,
  }
) {
  const start = Math.floor(startSec * sr);
  const length = Math.floor(durationSec * sr);
  for (let i = 0; i < length; i++) {
    const idx = start + i;
    if (idx >= samples.length) break;
    const t = i / sr;
    const progress = length > 1 ? i / (length - 1) : 1;
    const freq = freqStart + (freqEnd - freqStart) * progress;
    const attack = attackSec > 0 ? Math.min(1, t / attackSec) : 1;
    const release =
      releaseSec > 0 ? Math.max(0, 1 - Math.max(0, t - durationSec + releaseSec) / releaseSec) : 1;
    const env = attack * Math.exp(-t * decay) * release;
    const vibrato = vibratoHz > 0 ? 1 + vibratoDepth * Math.sin(2 * Math.PI * vibratoHz * t) : 1;
    const phase = 2 * Math.PI * freq * vibrato * t;
    let tone = 0;
    for (let h = 0; h < harmonics.length; h++) {
      tone += harmonics[h] * Math.sin(phase * (h + 1));
    }
    samples[idx] += amp * env * tone;
  }
}

function addPluck(samples, startSec, freq, durationSec, amp, brightness = 1) {
  addTone(samples, startSec, durationSec, {
    freqStart: freq,
    amp,
    attackSec: 0.006,
    decay: 7.2,
    releaseSec: 0.04,
    harmonics: [1, 0.24 * brightness, 0.1 * brightness],
  });
}

function addBell(samples, startSec, freq, durationSec, amp) {
  addTone(samples, startSec, durationSec, {
    freqStart: freq,
    amp,
    attackSec: 0.012,
    decay: 4.2,
    releaseSec: 0.14,
    harmonics: [1, 0.42, 0.18, 0.07],
    vibratoHz: 5.2,
    vibratoDepth: 0.0026,
  });
}

function addSweep(samples, startSec, durationSec, freqStart, freqEnd, amp, decay = 5.8) {
  addTone(samples, startSec, durationSec, {
    freqStart,
    freqEnd,
    amp,
    attackSec: 0.01,
    decay,
    releaseSec: 0.08,
    harmonics: [1, 0.2, 0.08],
  });
}

function addNoiseBurst(samples, startSec, durationSec, amp, seed, decay = 18) {
  const rand = makeRand(seed);
  const start = Math.floor(startSec * sr);
  const length = Math.floor(durationSec * sr);
  let previous = 0;
  for (let i = 0; i < length; i++) {
    const idx = start + i;
    if (idx >= samples.length) break;
    const t = i / sr;
    const env = Math.exp(-t * decay);
    const raw = rand() * 2 - 1;
    previous = previous * 0.72 + raw * 0.28;
    samples[idx] += previous * amp * env;
  }
}

function addWhoosh(samples, startSec, durationSec, amp, seed) {
  const rand = makeRand(seed);
  const start = Math.floor(startSec * sr);
  const length = Math.floor(durationSec * sr);
  let last = 0;
  for (let i = 0; i < length; i++) {
    const idx = start + i;
    if (idx >= samples.length) break;
    const t = i / sr;
    const progress = durationSec > 0 ? t / durationSec : 1;
    const attack = Math.min(1, progress / 0.22);
    const release = Math.max(0, 1 - Math.max(0, progress - 0.72) / 0.28);
    const env = attack * release;
    const raw = rand() * 2 - 1;
    last = last * (0.86 - progress * 0.18) + raw * (0.14 + progress * 0.18);
    samples[idx] += last * amp * env;
  }
}

function addBubblePop(samples, startSec, freq, amp) {
  addSweep(samples, startSec, 0.08, freq * 1.26, freq * 0.88, amp, 16);
  addNoiseBurst(samples, startSec, 0.03, amp * 0.06, Math.floor(freq * 10), 30);
}

function addConfetti(samples, startSec, durationSec, baseMidi, count, amp, seed) {
  const rand = makeRand(seed);
  for (let i = 0; i < count; i++) {
    const offset = rand() * durationSec;
    const midi = baseMidi + Math.floor(rand() * 17);
    const duration = 0.06 + rand() * 0.08;
    addBell(samples, startSec + offset, midiToFreq(midi), duration, amp * (0.7 + rand() * 0.6));
  }
}

function applyEcho(samples, delaySec, gain) {
  const delay = Math.floor(delaySec * sr);
  for (let i = delay; i < samples.length; i++) {
    samples[i] += samples[i - delay] * gain;
  }
}

/** Short tactile tap (~0.05s). */
const tap = makeSamples(0.05);
addPluck(tap, 0, midiToFreq(104), 0.035, 2100, 1.2);
addNoiseBurst(tap, 0, 0.018, 90, 101, 40);
const normalizedTap = normalize(tap, 11000);

/** Lightweight reveal sparkle for cards/news (~0.22s). */
const reveal = makeSamples(0.22);
addBubblePop(reveal, 0, midiToFreq(88), 1200);
addBell(reveal, 0.03, midiToFreq(91), 0.11, 1700);
addBell(reveal, 0.09, midiToFreq(98), 0.12, 1400);
const normalizedReveal = normalize(reveal, 12000);

/** Dialogue next: tiny page/chat advance blip (~0.12s). */
const dialogueNext = makeSamples(0.12);
addPluck(dialogueNext, 0, midiToFreq(91), 0.055, 1150, 1.05);
addPluck(dialogueNext, 0.045, midiToFreq(96), 0.055, 920, 1.1);
const normalizedDialogueNext = normalize(dialogueNext, 9800);

/** Toy incoming call with playful urgency (~1.24s). */
const callIncoming = makeSamples(1.24);
for (const [start, midi, amp] of [
  [0.0, 83, 2800],
  [0.12, 88, 3200],
  [0.44, 83, 2600],
  [0.56, 88, 3000],
]) {
  addBell(callIncoming, start, midiToFreq(midi), 0.22, amp);
}
addPluck(callIncoming, 0.15, midiToFreq(71), 0.12, 800, 0.9);
addPluck(callIncoming, 0.59, midiToFreq(71), 0.12, 700, 0.9);
addWhoosh(callIncoming, 0, 0.18, 45, 2026);
const normalizedCallIncoming = normalize(callIncoming, 13200);

/** Photo board open: page flip + clue sparkle (~0.42s). */
const photoBoardOpen = makeSamples(0.42);
addWhoosh(photoBoardOpen, 0, 0.16, 85, 3201);
addPluck(photoBoardOpen, 0.08, midiToFreq(84), 0.1, 1200, 1.05);
addBell(photoBoardOpen, 0.12, midiToFreq(91), 0.14, 1700);
addBubblePop(photoBoardOpen, 0.18, midiToFreq(95), 1150);
const normalizedPhotoBoardOpen = normalize(photoBoardOpen, 11800);

/** Broadcast open: radio chirp + friendly confirm (~0.5s). */
const broadcastOpen = makeSamples(0.5);
addNoiseBurst(broadcastOpen, 0, 0.05, 130, 4201, 26);
addSweep(broadcastOpen, 0.015, 0.1, 520, 980, 1800, 10);
addSweep(broadcastOpen, 0.12, 0.08, 680, 540, 900, 12);
addBell(broadcastOpen, 0.22, midiToFreq(86), 0.16, 1500);
addPluck(broadcastOpen, 0.28, midiToFreq(79), 0.11, 900, 0.8);
const normalizedBroadcastOpen = normalize(broadcastOpen, 11800);

/** Voice inbox open: soft voicemail ping (~0.46s). */
const voiceInboxOpen = makeSamples(0.46);
addPluck(voiceInboxOpen, 0.0, midiToFreq(76), 0.1, 1200, 0.85);
addBell(voiceInboxOpen, 0.08, midiToFreq(83), 0.14, 1500);
addBell(voiceInboxOpen, 0.18, midiToFreq(88), 0.18, 1700);
addNoiseBurst(voiceInboxOpen, 0, 0.03, 50, 5101, 38);
const normalizedVoiceInboxOpen = normalize(voiceInboxOpen, 11600);

/** AI start: curious magical spin-up (~0.54s). */
const aiStart = makeSamples(0.54);
addSweep(aiStart, 0.0, 0.22, 320, 1040, 2400, 5.6);
addBell(aiStart, 0.13, midiToFreq(81), 0.16, 1200);
addBell(aiStart, 0.22, midiToFreq(88), 0.16, 1350);
addBubblePop(aiStart, 0.29, midiToFreq(95), 800);
const normalizedAiStart = normalize(aiStart, 12200);

/** AI tick: tiny glass pulse (~0.14s). */
const aiTick = makeSamples(0.14);
addPluck(aiTick, 0, midiToFreq(93), 0.07, 1300, 1.1);
addBell(aiTick, 0.04, midiToFreq(100), 0.06, 700);
const normalizedAiTick = normalize(aiTick, 10400);

/** AI done: clean resolved sparkle (~0.74s). */
const aiDone = makeSamples(0.74);
addSweep(aiDone, 0, 0.16, 780, 1240, 1500, 7.2);
addBell(aiDone, 0.08, midiToFreq(86), 0.18, 1500);
addBell(aiDone, 0.19, midiToFreq(91), 0.2, 1800);
addBell(aiDone, 0.31, midiToFreq(98), 0.28, 2050);
applyEcho(aiDone, 0.11, 0.14);
const normalizedAiDone = normalize(aiDone, 12600);

/** Quality pass: approved, bright, slightly stamp-like (~0.68s). */
const qualityPass = makeSamples(0.68);
addPluck(qualityPass, 0.0, midiToFreq(72), 0.08, 1200, 0.75);
addBell(qualityPass, 0.06, midiToFreq(81), 0.18, 1500);
addBell(qualityPass, 0.18, midiToFreq(88), 0.22, 1800);
addBell(qualityPass, 0.31, midiToFreq(93), 0.22, 1650);
const normalizedQualityPass = normalize(qualityPass, 12200);

/** Quality retry: soft corrective nudge, never harsh (~0.56s). */
const qualityRetry = makeSamples(0.56);
addPluck(qualityRetry, 0.0, midiToFreq(79), 0.09, 1100, 0.7);
addPluck(qualityRetry, 0.11, midiToFreq(74), 0.12, 1400, 0.72);
addBell(qualityRetry, 0.2, midiToFreq(76), 0.18, 850);
addNoiseBurst(qualityRetry, 0.0, 0.04, 40, 6101, 45);
const normalizedQualityRetry = normalize(qualityRetry, 11200);

/** World feedback: warm message arrived flourish (~0.82s). */
const worldFeedback = makeSamples(0.82);
addWhoosh(worldFeedback, 0, 0.18, 36, 6901);
addBell(worldFeedback, 0.06, midiToFreq(79), 0.18, 1200);
addBell(worldFeedback, 0.18, midiToFreq(86), 0.2, 1500);
addBell(worldFeedback, 0.34, midiToFreq(91), 0.22, 1600);
addConfetti(worldFeedback, 0.24, 0.34, 88, 4, 160, 6902);
applyEcho(worldFeedback, 0.12, 0.08);
const normalizedWorldFeedback = normalize(worldFeedback, 11800);

/** Task success: punchy cartoon celebration with a clearer hook (~2.46s). */
const success = makeSamples(2.46);
addWhoosh(success, 0, 0.16, 40, 7201);
addSweep(success, 0.0, 0.16, 520, 980, 560, 8.4);

const successMelody = [
  [0.03, 79, 0.15, 1.0],
  [0.14, 83, 0.15, 1.0],
  [0.26, 88, 0.18, 1.08],
  [0.46, 91, 0.24, 1.16],
  [0.78, 88, 0.16, 0.92],
  [0.92, 91, 0.18, 0.98],
  [1.08, 95, 0.2, 1.04],
  [1.36, 91, 0.26, 0.94],
  [1.36, 95, 0.3, 1.0],
  [1.36, 98, 0.34, 1.08],
  [1.88, 103, 0.22, 0.96],
  [2.02, 107, 0.3, 1.06],
];

const successBass = [
  [0.0, 60, 0.14, 0.24],
  [0.46, 64, 0.18, 0.22],
  [1.08, 67, 0.16, 0.2],
  [1.36, 72, 0.22, 0.22],
  [2.02, 79, 0.24, 0.18],
];

for (const [startSec, midi, durationSec, amp] of successMelody) {
  addBell(success, startSec, midiToFreq(midi), durationSec, 2800 * amp);
}

for (const [startSec, midi, durationSec, amp] of successBass) {
  addPluck(success, startSec, midiToFreq(midi), durationSec, 2100 * amp, 0.74);
}

for (const start of [0.11, 0.56, 1.14, 1.54, 2.08]) {
  addBubblePop(success, start, midiToFreq(96), 620);
}

addConfetti(success, 0.22, 1.68, 91, 12, 300, 8801);
addConfetti(success, 1.78, 0.34, 98, 5, 220, 8802);
applyEcho(success, 0.12, 0.14);
applyEcho(success, 0.24, 0.05);
const normalizedSuccess = normalize(success, 13800);

const outputs = [
  ['ui_tap.wav', normalizedTap],
  ['ui_reveal.wav', normalizedReveal],
  ['ui_dialogue_next.wav', normalizedDialogueNext],
  ['ui_call_incoming.wav', normalizedCallIncoming],
  ['ui_photo_board_open.wav', normalizedPhotoBoardOpen],
  ['ui_broadcast_open.wav', normalizedBroadcastOpen],
  ['ui_voice_inbox_open.wav', normalizedVoiceInboxOpen],
  ['ui_ai_start.wav', normalizedAiStart],
  ['ui_ai_tick.wav', normalizedAiTick],
  ['ui_ai_done.wav', normalizedAiDone],
  ['ui_quality_pass.wav', normalizedQualityPass],
  ['ui_quality_retry.wav', normalizedQualityRetry],
  ['ui_world_feedback.wav', normalizedWorldFeedback],
  ['ui_success.wav', normalizedSuccess],
];

for (const [filename, samples] of outputs) {
  writeWav(path.join(outDir, filename), samples, sr);
}

console.log(
  'Wrote',
  ...outputs.map(([filename]) => path.join(outDir, filename))
);
