// The closing breathing cue: after the moon is whole, the session ends on four slow
// breaths. A soft circle expands as you breathe in and settles as you breathe out, with the
// words to match. No timer shown, no counting down — just the circle, the words, and the
// breath. 5.5 seconds per breath, in and out evenly.
import { BREATH } from './config.js';

export function createBreathing() {
  return {
    active: false,
    elapsed: 0, // seconds since the cue began
    done: false,
  };
}

export function startBreathing(breathing) {
  breathing.active = true;
  breathing.elapsed = 0;
  breathing.done = false;
}

export function resetBreathing(breathing) {
  breathing.active = false;
  breathing.elapsed = 0;
  breathing.done = false;
}

export function stepBreathing(breathing, dt) {
  if (!breathing.active || breathing.done) return;
  breathing.elapsed += dt;
  if (breathing.elapsed >= BREATH.count * BREATH.secondsPerBreath) {
    breathing.done = true;
  }
}

/** Which breath (1-based) and where inside it (0..1) the cue is right now. */
export function breathPhase(breathing) {
  const total = BREATH.count * BREATH.secondsPerBreath;
  const clamped = Math.min(breathing.elapsed, total);
  const breath = Math.min(BREATH.count, Math.floor(clamped / BREATH.secondsPerBreath) + 1);
  const within = (clamped % BREATH.secondsPerBreath) / BREATH.secondsPerBreath;
  return { breath, within, done: breathing.done };
}

/**
 * The circle's radius factor (0..1) for a breath phase: rises gently through the inhale,
 * falls gently through the exhale — a smooth sine, never a snap.
 */
export function breathRadius(within) {
  // Inhale through the first half (circle grows), exhale through the second (it settles).
  return 0.45 + 0.55 * (0.5 - 0.5 * Math.cos(within * Math.PI * 2));
}

/** The word the cue shows right now: inhale for the first half of a breath, exhale after. */
export function breathWord(within) {
  return within < 0.5 ? 'breathe in…' : 'breathe out…';
}
