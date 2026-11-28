// Boot and the one loop: input is read every frame, the puzzle advances in fixed 1/60 s
// steps, the dim eases toward its level, and the renderer paints what is there. The session
// moves between four screens: title, play, breathing, goodnight. There is no score, no
// timer and no fail state anywhere — only the dial, the dimming night, and the breath.
//
// ?seed=N fixes the sky and the scramble. ?shot=start|play|dimmed|breathing (with &seed=N)
// stages that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot. Sound stays off in shot mode.
import { BREATH, DIM, STEP } from './config.js';
import { createRandom } from './random.js';
import { createPuzzle, dragRing, keyTurn, resetPuzzle, stepPuzzle, EVENT_COMPLETE, EVENT_LOCK, advanceActive } from './puzzle.js';
import { createDim, setDimLevel, stepDim } from './dim.js';
import { createAudio, playChime, startAudio, stepAudio, toggleMute } from './audio.js';
import { createBreathing, resetBreathing, startBreathing, stepBreathing } from './breathing.js';
import { ACTION_CONFIRM, ACTION_MUTE, ACTION_TAB, createInput } from './input.js';
import { createRenderer, createSky, SCREEN_BREATHING, SCREEN_GOODNIGHT, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const random = createRandom(seed);
const sky = createSky(random);
const puzzle = createPuzzle(random);
const dim = createDim();
const audio = createAudio();
const breathing = createBreathing();
const renderer = createRenderer(canvas);

function runShot(name) {
  const scene = stageShot(name, puzzle, dim, breathing);
  dim.brightness = DIM.brightness[dim.level];
  dim.volume = DIM.volume[dim.level];
  let painted = 0;
  function paint() {
    renderer.draw({ puzzle, dim, screen: scene.screen, sky, time: scene.time, breathing, muted: false });
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, puzzle);
  let screen = SCREEN_TITLE;
  let time = 0;
  let settlePause = 0;
  let accumulator = 0;
  let last = performance.now();

  function announce(message) {
    status.textContent = message;
  }

  function beginSession() {
    resetPuzzle(puzzle, random);
    setDimLevel(dim, 0);
    resetBreathing(breathing);
    settlePause = 0;
    screen = SCREEN_PLAY;
    announce('Playing. Drag a ring, slowly — or use the arrow keys.');
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_MUTE) {
      const muted = toggleMute(audio);
      announce(muted ? 'Sound off.' : 'Sound on.');
    }
    if (actions & ACTION_TAB && screen === SCREEN_PLAY) advanceActive(puzzle);
    if (actions & ACTION_CONFIRM) {
      startAudio(audio);
      if (screen === SCREEN_TITLE) beginSession();
      else if (screen === SCREEN_GOODNIGHT) beginSession();
    }
  }

  function step() {
    time += STEP;
    if (screen === SCREEN_TITLE) return;
    if (screen === SCREEN_GOODNIGHT) return;
    if (screen === SCREEN_BREATHING) {
      stepBreathing(breathing, STEP);
      if (breathing.done) {
        screen = SCREEN_GOODNIGHT;
        announce('Goodnight. The moon is whole. Click or press space to play again.');
      }
      stepDim(dim, STEP, true);
      stepAudio(audio, STEP, dim.volume);
      return;
    }
    // Play: drags, keys, then the puzzle's own easing and locks.
    const drag = input.takeDrag();
    if (drag) dragRing(puzzle, drag.ring, drag.delta);
    const dir = input.direction();
    if (dir !== 0) {
      startAudio(audio);
      keyTurn(puzzle, dir, STEP);
    }
    const events = stepPuzzle(puzzle, STEP);
    if (events & EVENT_LOCK) {
      setDimLevel(dim, puzzle.lockedCount);
      playChime(audio);
      announce(
        puzzle.lockedCount === 1
          ? 'One ring settled. The night grows softer.'
          : puzzle.lockedCount === 2
            ? 'Two rings settled. Almost there.'
            : 'The moon is whole.',
      );
    }
    if (events & EVENT_COMPLETE) settlePause = BREATH.settleSeconds;
    if (puzzle.complete && settlePause > 0) {
      settlePause -= STEP;
      if (settlePause <= 0) {
        startBreathing(breathing);
        screen = SCREEN_BREATHING;
        announce('Breathe in… breathe out…');
      }
    }
    stepDim(dim, STEP, false);
    stepAudio(audio, STEP, dim.volume);
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    while (accumulator >= STEP) {
      step();
      accumulator -= STEP;
    }
    renderer.draw({ puzzle, dim, screen, sky, time, breathing, muted: audio.muted });
  }

  // A first click anywhere also wakes the sound (the AudioContext needs a gesture).
  canvas.addEventListener('pointerdown', () => startAudio(audio), { once: false });

  // Read-only handle for automated playtests (no network, no gameplay effect).
  window.__lullock = {
    puzzle,
    dim,
    breathing,
    audio,
    get screen() {
      return screen;
    },
  };

  announce('Lullock. A bedtime puzzle. Click anywhere to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
