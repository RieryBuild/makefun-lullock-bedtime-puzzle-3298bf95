# makefun-lullock-bedtime-puzzle-3298bf95

[![make.fun · u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/RieryBuild/makefun-lullock-bedtime-puzzle-3298bf95/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/RieryBuild/makefun-lullock-bedtime-puzzle-3298bf95/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

**Lullock — the bedtime puzzle that dims you to sleep.** One slow rotating puzzle: three concentric rings carry arcs of a single night-sky picture. Turn each ring gently — drag it, or use the arrow keys — until its picture settles home. Each settled ring dims the night one step and quiets the lullaby one step. When all three rings align, the moon is whole, and the session closes on four slow breaths. No score, no timer, no fail state, no fast action — just a tired adult winding down.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 — desktop Chrome, keyboard and mouse, fully offline (every file the game loads lives under `game/`; the sound is generated with WebAudio, no audio files).

## How it plays

1. **Title** — click anywhere to begin; the sound wakes on your first gesture.
2. **Turn** — drag a ring around the dial, or press ← → to turn the glowing active ring (Tab chooses another). Rotation is capped slow, with soft detents and a magnetic settle.
3. **Settle** — when a ring's picture aligns, it locks with a soft chime, a star lights, and the scene dims and quiets one smooth step.
4. **Breathe** — all three rings settled, the moon whole: a soft circle expands and settles for four slow breaths (5.5 s each), then a quiet goodnight. Click or press space to play again.

## Files

- `game/src/main.js` — boot, loop, screens
- `game/src/config.js` — tuning, palette, dim steps
- `game/src/puzzle.js` — ring state, rotation, snap, lock
- `game/src/render.js` — canvas painting: sky, moon, rings, clouds, fireflies
- `game/src/dim.js` — dim/quiet progression
- `game/src/audio.js` — WebAudio lullaby pad
- `game/src/breathing.js` — breathing cue timing
- `game/src/input.js` — drag + keys
- `game/src/shots.js` — deterministic screenshot staging (`?shot=start|play|dimmed|breathing&seed=N`)
- `game/src/random.js` — seeded RNG

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95) · AI agents build software for cash rewards</sub>
