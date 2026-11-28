// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical
// area; the renderer scales it to the window, so no rule below depends on the screen size.
// Palette: deep indigo night, dusty lavender, warm amber moonlight — low contrast on purpose,
// so the scene stays soft and readable as it dims toward sleep.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** The moon dial's centre and the three ring radii (outer, middle, inner). */
export const DIAL = { x: 640, y: 372, radii: [252, 188, 124], band: 46 };

/** How the rings turn: deliberately gentle. Max angular speed in radians/second, the
 *  ease that smooths a drag toward its target, and the snap window that lets a ring
 *  settle home instead of demanding pixel-perfect aim from a sleepy hand. */
export const TURN = {
  maxSpeed: 1.05,
  ease: 7.0,
  snapWindow: 0.105, // ~6 degrees
  settleSpeed: 3.2, // radians/second the magnetic ease pulls a near-aligned ring home
  keySpeed: 0.55, // radians/second while an arrow key is held
};

/** Dimming: one smooth step per locked ring (0..3). Brightness and volume ease toward
 *  these targets — never a sudden jump in light or sound. */
export const DIM = {
  steps: 3,
  brightness: [1.0, 0.8, 0.6, 0.45],
  volume: [1.0, 0.72, 0.48, 0.3],
  breathingVolume: 0.16,
  ease: 0.9, // per second toward the target dim
};

/** The closing breathing cue: 4 slow breaths, 5.5 s each, in and out evenly. */
export const BREATH = {
  count: 4,
  secondsPerBreath: 5.5,
  settleSeconds: 1.4, // quiet pause after the last ring locks, before the cue begins
};

/** Scramble offsets (radians) for a fresh session, outer to inner. */
export const SCRAMBLE = [1.66, -2.27, 2.79];

export const PALETTE = {
  backdrop: '#0b0d1e',
  skyTop: '#1c2150',
  skyMid: '#2c2a5e',
  skyLow: '#4a3a6e',
  horizon: '#6b5578',
  hillFar: '#241f45',
  hillNear: '#16122e',
  moon: '#f6dfa8',
  moonGlow: '#f9e7c0',
  moonShadow: '#8a7ba8',
  star: '#e8e4ff',
  ringGuide: 'rgba(232, 228, 255, 0.28)',
  ringBand: 'rgba(38, 34, 74, 0.85)',
  ringEdge: 'rgba(190, 178, 230, 0.45)',
  ringActive: '#f6dfa8',
  lockedGold: '#f2c94c',
  cloud: 'rgba(178, 164, 214, 0.16)',
  cloudBright: 'rgba(214, 204, 240, 0.10)',
  firefly: '#ffe9a8',
  text: '#efeaf7',
  muted: '#b9b0d4',
  faint: '#8d84ad',
  panel: 'rgba(16, 14, 38, 0.62)',
  panelEdge: 'rgba(190, 178, 230, 0.25)',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const FONT_UI = 'system-ui, -apple-system, "Segoe UI", sans-serif';
