// Input only: pointer drags and keys, turned into puzzle turns and screen actions.
// Dragging a ring: the pointer's angle around the dial centre is tracked, and the ring
// follows it — but the puzzle caps the speed, so even a hurried flick turns gently.
// Clicking a ring selects it for the arrow keys; Tab steps to the next free ring.
// Nothing here knows about screens or sound; it only reports what the player did.
import { DIAL, FIELD } from './config.js';
import { ringAtRadius } from './puzzle.js';

export const ACTION_CONFIRM = 1;
export const ACTION_MUTE = 2;
export const ACTION_TAB = 4;

export function createInput(canvas, puzzle) {
  const state = {
    keys: new Set(),
    actions: 0,
    dragging: -1,
    lastPointerAngle: 0,
    pointerDownAt: 0,
    pointerMoved: false,
  };

  function toField(event) {
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * FIELD.width;
    const y = ((event.clientY - rect.top) / rect.height) * FIELD.height;
    return { x, y };
  }

  function pointerAngle(point) {
    return Math.atan2(point.y - DIAL.y, point.x - DIAL.x);
  }

  canvas.addEventListener('pointerdown', (event) => {
    const point = toField(event);
    const dx = point.x - DIAL.x;
    const dy = point.y - DIAL.y;
    const radius = Math.hypot(dx, dy);
    const ring = ringAtRadius(puzzle, radius);
    state.pointerDownAt = performance.now();
    state.pointerMoved = false;
    if (ring >= 0 && !puzzle.rings[ring].locked) {
      state.dragging = ring;
      state.lastPointerAngle = pointerAngle(point);
      puzzle.dragRing = ring;
      canvas.setPointerCapture(event.pointerId);
    } else {
      state.dragging = -1;
    }
    event.preventDefault();
  });

  canvas.addEventListener('pointermove', (event) => {
    if (state.dragging < 0) return;
    const point = toField(event);
    const angle = pointerAngle(point);
    let delta = angle - state.lastPointerAngle;
    while (delta > Math.PI) delta -= Math.PI * 2;
    while (delta <= -Math.PI) delta += Math.PI * 2;
    if (Math.abs(delta) > 0.001) state.pointerMoved = true;
    state.lastPointerAngle = angle;
    state.pendingDrag = { ring: state.dragging, delta };
  });

  function endPointer(event) {
    const wasDrag = state.dragging >= 0 && state.pointerMoved;
    const quick = performance.now() - state.pointerDownAt < 400;
    state.dragging = -1;
    puzzle.dragRing = -1;
    // A quick tap that was not a drag is a "confirm": begin, or play again.
    if (!wasDrag && quick) state.actions |= ACTION_CONFIRM;
  }
  canvas.addEventListener('pointerup', endPointer);
  canvas.addEventListener('pointercancel', endPointer);

  window.addEventListener('keydown', (event) => {
    if (event.repeat) {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') state.keys.add(event.key);
      return;
    }
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight' || event.key === 'a' || event.key === 'A' || event.key === 'd' || event.key === 'D') {
      state.keys.add(event.key);
      event.preventDefault();
    } else if (event.key === ' ' || event.key === 'Enter') {
      state.actions |= ACTION_CONFIRM;
      event.preventDefault();
    } else if (event.key === 'm' || event.key === 'M') {
      state.actions |= ACTION_MUTE;
    } else if (event.key === 'Tab') {
      state.actions |= ACTION_TAB;
      event.preventDefault();
    }
  });
  window.addEventListener('keyup', (event) => {
    state.keys.delete(event.key);
  });

  /** The drag delta waiting to be applied this frame (or null). */
  function takeDrag() {
    const drag = state.pendingDrag || null;
    state.pendingDrag = null;
    return drag;
  }

  /** -1 / 0 / +1 from the held arrow keys. */
  function direction() {
    const left = state.keys.has('ArrowLeft') || state.keys.has('a') || state.keys.has('A');
    const right = state.keys.has('ArrowRight') || state.keys.has('d') || state.keys.has('D');
    if (left && !right) return -1;
    if (right && !left) return 1;
    return 0;
  }

  function takeActions() {
    const actions = state.actions;
    state.actions = 0;
    return actions;
  }

  return { takeDrag, direction, takeActions };
}
