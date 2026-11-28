// The puzzle itself: three concentric rings that carry arcs of one night-sky picture.
// Each ring has a target angle of 0 (its picture aligned with the fixed sky); the player
// turns a ring slowly toward it. Within the snap window the ring is gently pulled home and
// locks with a soft chime. A locked ring never turns again. One ring is "active" at a time —
// the outermost unlocked one — so a sleepy player is never juggling three spinning plates;
// locking a ring hands the turn to the next one.
//
// Each ring's picture arcs are described as segments on the ring: an arc from `from` to `to`
// (radians, in the ring's own frame) carrying a kind — 'moon' (warm crescent arc), 'star'
// (a small star), 'cloud' (a soft puff), 'firefly' (a glowing dot). When all three rings sit
// at 0 together, the arcs join into one whole moonlit picture.
import { DIAL, SCRAMBLE, TURN } from './config.js';
import { angleDelta, wrapAngle } from './random.js';

export const RING_COUNT = 3;
export const EVENT_LOCK = 1;
export const EVENT_COMPLETE = 2;

/** The picture arcs each ring carries, in the ring's own frame (target = aligned at 0). */
const RING_ARCS = [
  // Outer ring: the wide crescent sweep of the moon + two stars.
  [
    { kind: 'moon', from: -0.62, to: 0.62 },
    { kind: 'star', at: 1.25 },
    { kind: 'star', at: -1.25 },
    { kind: 'cloud', at: 2.35 },
    { kind: 'cloud', at: -2.35 },
  ],
  // Middle ring: the crescent's inner curve + a star + fireflies.
  [
    { kind: 'moon', from: -0.45, to: 0.45 },
    { kind: 'star', at: 0.95 },
    { kind: 'firefly', at: -0.95 },
    { kind: 'firefly', at: 1.9 },
    { kind: 'cloud', at: -1.9 },
  ],
  // Inner ring: the moon's bright heart + stars.
  [
    { kind: 'moon', from: -0.3, to: 0.3 },
    { kind: 'star', at: 1.05 },
    { kind: 'star', at: -1.05 },
    { kind: 'firefly', at: 2.2 },
    { kind: 'firefly', at: -2.2 },
  ],
];

export function createPuzzle(random) {
  const rings = RING_ARCS.map((arcs, index) => ({
    index,
    radius: DIAL.radii[index],
    arcs,
    // Scrambled start, with a small seeded wobble so no two sessions look identical.
    angle: SCRAMBLE[index] + (random() - 0.5) * 0.22,
    target: 0,
    velocity: 0,
    locked: false,
    lockGlow: 0, // 0..1, fades in after a lock for the golden shimmer
  }));
  return {
    rings,
    active: 0, // index of the ring the keys turn; auto-advances on each lock
    lockedCount: 0,
    complete: false,
    dragRing: -1,
  };
}

export function resetPuzzle(puzzle, random) {
  const fresh = createPuzzle(random);
  puzzle.rings = fresh.rings;
  puzzle.active = 0;
  puzzle.lockedCount = 0;
  puzzle.complete = false;
  puzzle.dragRing = -1;
}

/** Which ring (if any) a point at `radius` from the dial centre belongs to. */
export function ringAtRadius(puzzle, radius) {
  let best = -1;
  let bestGap = Infinity;
  for (const ring of puzzle.rings) {
    const gap = Math.abs(radius - ring.radius);
    if (gap < bestGap) {
      bestGap = gap;
      best = ring.index;
    }
  }
  return bestGap <= DIAL.band ? best : -1;
}

/**
 * Turn a ring by a drag delta (radians of pointer movement around the dial). The speed is
 * capped — even a fast flick only ever turns the ring gently — and the motion eases.
 */
export function dragRing(puzzle, index, deltaAngle) {
  const ring = puzzle.rings[index];
  if (!ring || ring.locked) return;
  const capped = Math.max(-TURN.maxSpeed * (1 / 60), Math.min(TURN.maxSpeed * (1 / 60), deltaAngle));
  ring.angle = wrapAngle(ring.angle + capped);
  ring.velocity = capped * 60;
  puzzle.active = index;
}

/** Turn the active ring by keyboard, at the slow key speed. Returns false if none is free. */
export function keyTurn(puzzle, direction, dt) {
  const ring = puzzle.rings[puzzle.active];
  if (!ring || ring.locked) return false;
  ring.angle = wrapAngle(ring.angle + direction * TURN.keySpeed * dt);
  ring.velocity = direction * TURN.keySpeed;
  return true;
}

/** Move the keyboard's active ring to the next unlocked one (Tab / after a lock). */
export function advanceActive(puzzle) {
  for (let i = 0; i < RING_COUNT; i += 1) {
    if (!puzzle.rings[i].locked) {
      puzzle.active = i;
      return;
    }
  }
}

/**
 * One fixed step: ease each free ring toward rest, magnetically pull a ring that is close
 * to home, and lock it when it settles. Returns EVENT_LOCK when a ring locks, and
 * EVENT_COMPLETE when the last one does.
 */
export function stepPuzzle(puzzle, dt) {
  let events = 0;
  for (const ring of puzzle.rings) {
    if (ring.locked) {
      ring.lockGlow = Math.min(1, ring.lockGlow + dt * 0.6);
      continue;
    }
    // Friction: a released ring coasts to a gentle stop, never spins on.
    ring.velocity *= Math.max(0, 1 - TURN.ease * dt);
    ring.angle = wrapAngle(ring.angle + ring.velocity * dt);
    const distance = Math.abs(angleDelta(ring.angle, ring.target));
    if (distance < TURN.snapWindow) {
      // Magnetic ease: the ring wants to settle; guide it home slowly.
      const pull = angleDelta(ring.angle, ring.target);
      ring.angle = wrapAngle(ring.angle + pull * Math.min(1, TURN.settleSpeed * dt));
      ring.velocity *= 0.5;
      if (Math.abs(angleDelta(ring.angle, ring.target)) < 0.012) {
        ring.angle = ring.target;
        ring.velocity = 0;
        ring.locked = true;
        ring.lockGlow = 0.2;
        puzzle.lockedCount += 1;
        events |= EVENT_LOCK;
        advanceActive(puzzle);
        if (puzzle.lockedCount === RING_COUNT) {
          puzzle.complete = true;
          events |= EVENT_COMPLETE;
        }
      }
    }
  }
  return events;
}

/** Force a ring into its locked state (used by the deterministic screenshot staging). */
export function forceLock(puzzle, index) {
  const ring = puzzle.rings[index];
  if (!ring || ring.locked) return;
  ring.angle = ring.target;
  ring.velocity = 0;
  ring.locked = true;
  ring.lockGlow = 1;
  puzzle.lockedCount += 1;
  advanceActive(puzzle);
  if (puzzle.lockedCount === RING_COUNT) puzzle.complete = true;
}
