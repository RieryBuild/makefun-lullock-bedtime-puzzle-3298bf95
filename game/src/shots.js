// The screenshot scenes behind ?shot=start|play|dimmed|breathing. Each one sets the real
// puzzle state directly (rings locked or scrambled, dim level, breathing phase) and freezes
// time at a fixed moment, so the same seed always gives the same frame — and the frame is
// what a real session looks like at that point, not a mock-up.
import { SCREEN_BREATHING, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { forceLock } from './puzzle.js';
import { setDimLevel } from './dim.js';
import { startBreathing } from './breathing.js';

/** Fixed scene time (seconds) so twinkles, clouds and fireflies never wobble between runs. */
export const SHOT_TIME = 8.0;

export function stageShot(name, puzzle, dim, breathing) {
  if (name === 'play') {
    // One ring settled, the night one step dimmer.
    forceLock(puzzle, 0);
    setDimLevel(dim, 1);
    dim.smooth = 1;
    return { screen: SCREEN_PLAY, time: SHOT_TIME };
  }
  if (name === 'dimmed') {
    // Two rings settled, the moon nearly whole, the night much dimmer.
    forceLock(puzzle, 0);
    forceLock(puzzle, 1);
    setDimLevel(dim, 2);
    dim.smooth = 2;
    return { screen: SCREEN_PLAY, time: SHOT_TIME };
  }
  if (name === 'breathing') {
    // All three rings settled, moon whole, mid-inhale of the second breath.
    forceLock(puzzle, 0);
    forceLock(puzzle, 1);
    forceLock(puzzle, 2);
    setDimLevel(dim, 3);
    dim.smooth = 3;
    startBreathing(breathing);
    breathing.elapsed = 5.5 + 5.5 * 0.42;
    return { screen: SCREEN_BREATHING, time: SHOT_TIME };
  }
  // Default: start — title over the bright, scrambled dial.
  setDimLevel(dim, 0);
  dim.smooth = 0;
  return { screen: SCREEN_TITLE, time: SHOT_TIME };
}
