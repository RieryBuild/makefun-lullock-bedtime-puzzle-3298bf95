// The dim-and-quiet progression: each locked ring is one step down in light and in sound.
// Both ease toward their targets smoothly — the scene never jumps darker or quieter, it
// just slowly settles, like eyes adjusting to a dark room.
import { DIM } from './config.js';

export function createDim() {
  return {
    level: 0, // whole steps reached (0..3)
    smooth: 0, // eased 0..3, what the renderer and audio actually use
    brightness: 1,
    volume: 1,
  };
}

export function setDimLevel(dim, level) {
  dim.level = Math.max(0, Math.min(DIM.steps, level));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function stepDim(dim, dt, breathing) {
  const target = breathing ? DIM.steps : dim.level;
  dim.smooth += (target - dim.smooth) * Math.min(1, DIM.ease * dt);
  // Interpolate brightness/volume between the step table entries at the smooth level.
  const low = Math.floor(dim.smooth);
  const high = Math.min(DIM.steps, low + 1);
  const frac = dim.smooth - low;
  dim.brightness = lerp(DIM.brightness[low], DIM.brightness[high], frac);
  const baseVolume = lerp(DIM.volume[low], DIM.volume[high], frac);
  dim.volume = breathing ? Math.min(baseVolume, DIM.breathingVolume) : baseVolume;
}
