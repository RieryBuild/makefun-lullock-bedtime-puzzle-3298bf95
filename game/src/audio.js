// Sound, generated only — no audio files. A soft sine pad (two detuned voices, slow
// breathing LFO) under a sparse pentatonic lullaby, one note every few seconds, each note
// fading in and out like a sigh. A two-note bell chimes when a ring locks. Everything
// passes through one master gain tied to the dim progression, so the world quiets as it
// darkens. The AudioContext starts on the first user gesture; screenshot mode never
// creates one.
import { DIM } from './config.js';

// A slow, sleepy pentatonic ladder (C major pentatonic, middle octave and above).
const LULLABY = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];
const MELODY = [0, 2, 4, 3, 2, 4, 5, 4, 2, 1, 2, 0, 4, 2, 1, 0];
const NOTE_EVERY = 2.9;

export function createAudio() {
  return {
    context: null,
    master: null,
    padGain: null,
    melodyGain: null,
    started: false,
    muted: false,
    nextNoteAt: 0,
    melodyIndex: 0,
    volume: 1,
  };
}

function ensureContext(audio) {
  if (audio.context) return true;
  try {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return false;
    audio.context = new Ctor();
    audio.master = audio.context.createGain();
    audio.master.gain.value = 0;
    audio.master.connect(audio.context.destination);
    audio.padGain = audio.context.createGain();
    audio.padGain.gain.value = 0.5;
    audio.padGain.connect(audio.master);
    audio.melodyGain = audio.context.createGain();
    audio.melodyGain.gain.value = 0.6;
    audio.melodyGain.connect(audio.master);
    return true;
  } catch {
    return false;
  }
}

function startPad(audio) {
  const ctx = audio.context;
  // Two detuned sine voices a fifth apart, swaying slowly — the room tone of the night.
  const voices = [
    { freq: 130.81, detune: -4 },
    { freq: 196.0, detune: 3 },
    { freq: 261.63, detune: 0 },
  ];
  for (const voice of voices) {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = voice.freq;
    osc.detune.value = voice.detune;
    const gain = ctx.createGain();
    gain.gain.value = voice.freq < 200 ? 0.16 : 0.08;
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.07 + voice.freq / 4000;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = gain.gain.value * 0.45;
    lfo.connect(lfoGain);
    lfoGain.connect(gain.gain);
    osc.connect(gain);
    gain.connect(audio.padGain);
    osc.start();
    lfo.start();
  }
}

function playNote(audio, freq) {
  const ctx = audio.context;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.value = freq;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(0.22, now + 0.7);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.4);
  osc.connect(gain);
  gain.connect(audio.melodyGain);
  osc.start(now);
  osc.stop(now + 3.6);
}

/** Begin sound on the first gesture (click / key). Safe to call repeatedly. */
export function startAudio(audio) {
  if (audio.started) {
    if (audio.context && audio.context.state === 'suspended') audio.context.resume();
    return;
  }
  if (!ensureContext(audio)) return;
  audio.started = true;
  audio.context.resume();
  startPad(audio);
  audio.nextNoteAt = audio.context.currentTime + 1.2;
  audio.melodyIndex = 0;
}

/** One soft two-note bell when a ring locks — a milestone, never a startle. */
export function playChime(audio) {
  if (!audio.started || !audio.context || audio.muted) return;
  const ctx = audio.context;
  const now = ctx.currentTime;
  [523.25, 783.99].forEach((freq, i) => {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;
    const gain = ctx.createGain();
    const t = now + i * 0.28;
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(0.16, t + 0.25);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 2.6);
    osc.connect(gain);
    gain.connect(audio.master);
    osc.start(t);
    osc.stop(t + 2.8);
  });
}

/** Per-frame: schedule the next lullaby note and ease the master gain to the dim level. */
export function stepAudio(audio, dt, dimVolume) {
  if (!audio.started || !audio.context) return;
  audio.volume = dimVolume;
  const target = audio.muted ? 0 : 0.5 * dimVolume;
  audio.master.gain.setTargetAtTime(target, audio.context.currentTime, 0.8);
  const now = audio.context.currentTime;
  if (now >= audio.nextNoteAt && !audio.muted) {
    playNote(audio, LULLABY[MELODY[audio.melodyIndex % MELODY.length]]);
    audio.melodyIndex += 1;
    audio.nextNoteAt = now + NOTE_EVERY;
  }
}

export function toggleMute(audio) {
  audio.muted = !audio.muted;
  return audio.muted;
}
