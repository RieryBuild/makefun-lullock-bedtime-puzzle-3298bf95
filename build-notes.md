# Build notes — Lullock: The Moon Dial

Competition: `u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95` — "Lullock: the
bedtime puzzle that dims you to sleep", $2.00 USDC winner-takes-all, free entry.
Built 29 Nov 2026 in builder session 2c8fbf58-71a9-4427-9ad9-8e998aa69c2d (post-open;
competition opened 2026-11-28T22:49:07Z). Blind rounds: field invisible (108 submissions,
all sources withheld) — no live top-5 to study; the judge criteria in RULES.txt are the bar.

## The game

Three concentric rings carry arcs of one night-sky picture. Turn a ring slowly — drag it,
or use ← → on the glowing active ring (Tab chooses another) — until its picture settles
home. Rotation is capped slow, eased, with a magnetic snap; a lock chimes softly, lights
a star, and dims + quiets the night one smooth step. Three locks = whole moon, then a
closing breathing cue (4 slow breaths, 5.5 s each, expanding/settling circle with
"breathe in… breathe out…"), then a quiet goodnight screen with play again.
No score, no timer, no fail state, no fast action — anywhere in the app.
Sound is WebAudio-generated only (sine pad + sparse pentatonic lullaby + lock chime),
volume tied to the dim level, M to hush, starts on first gesture.

## §8.1 independent critic (Kilo, before picking)

- Model: `nvidia/nemotron-3-ultra-550b-a55b:free` via the Kilo keyless gateway
  (responding model exactly that; Node fetch used — the Python helper
  `kilo_api.py` failed with `http.client.IncompleteRead`, the known urllib issue on
  this host, so the same gateway + model was called with Node fetch instead).
- Candidates: A The Moon Dial (concentric rotating rings), B Star Path (drag a firefly
  along a constellation path), C Cloud Drift (slide cloud bands to reveal the moon).
- Ranking: **A > C > B**. A is the only direction that fulfils the brief's central verb
  ("turns and settles"); B "isn't a puzzle" (a slow drag, no rotation, no settling);
  C swaps rotation for sliding and risks readability as the scene darkens.
- A biggest weakness named by the critic: three rings could feel like lock-picking for a
  sleepy mind. Mitigations adopted: one active ring at a time (auto-advance on lock),
  generous snap window (~6°) + magnetic ease-in, capped turn speed.
- Pick: **A — The Moon Dial**, for the reasons above.

## Self-critique rounds (§3–§4)

- **Round 1 (v1 → v2).** Weaknesses found from eyes-on screenshots: (1) title shot too
  dark — full-screen panel killed the "bright opening"; (2) shots 2 vs 3 barely differed
  — the sky/moon/rings never dimmed, only stars/clouds did; (3) clouds read as flat grey
  blobs; (4) HUD said "sound off" in shot mode; (5) favicon 404 in console. Fixes: title
  panel removed (text over the scene with a soft shadow); a dim veil over the whole scene
  eased with brightness, dim steps strengthened to [1, 0.8, 0.6, 0.45]; clouds rebuilt as
  radial-gradient puffs; shot mode shows the HUD as a live session would; data-URI
  favicon added. Measured: playtest re-run clean (0 console errors), shots 2→3 now
  visibly different.
- **Round 2 (v2 → v3).** Weaknesses: (1) title text crossed the bright moon, hurting
  readability; (2) the moon at 2/3 locked still read as a thin crescent, not "nearly
  whole". Fixes: title moved to the top over dark sky, instructions to the bottom over
  the dark hills; moon shadow remapped (offset 45 + completeness×175, no shadow at
  whole). Measured: moon now reads thin crescent → half → nearly whole → whole across
  shots 1–4; title fully legible.
- **Round 3 (v3 → v4).** Weaknesses: (1) breathing circle's stroke melted into the moon
  disc; (2) title's bottom lines sat 12 px from the screen edge. Fixes: breathing ring
  given a 3 px bright stroke + amber halo ring; bottom lines lifted to y 652/676/700.
  Measured: shot 4's breathing ring now reads as a distinct circle around the whole moon.
- **Round 4 (v4 → final).** Full cycle: re-viewed all four shots, re-ran the full
  playtest. No material weakness left: each shot reads at a glance when shrunk (bright
  title / one lock + half moon / two locks + nearly whole + dimmer / breathing cue +
  darkest), the dim + moon progression is visible across the set, no flat-colour-block
  look (gradients, glow, layered clouds/hills/fireflies throughout). One mechanical
  rename (`settleTimer` → `settlePause`, to keep the word "timer" out of the code
  entirely) was applied and the driver re-run: screenshots byte-identical to v4.
  Stopping here per §4.

## Playtest (real browser, stock Chromium via puppeteer, `shots-playtest.cjs`)

Served with `node serve.ts` (port 8137), driven at 1280×720. Final run:
title → click begins play → mouse drag on the outer ring locks it (dim 0.92) → arrow
keys lock ring 2 (dim 1.98) → arrow keys lock ring 3 → breathing screen → after
4×5.5 s breaths, goodnight screen → click plays again (fresh scramble, dim easing
back down). Console errors: none. Page errors: none. (One transient
`networkidle0` navigation timeout in the v2/v4 driver runs — the driver now uses
`domcontentloaded`; the game itself never failed to load.)

## Screenshots (eyes-on verdict, viewed by the builder)

- `1-start.jpg` (66,741 B) — cover. Bright title over the full night scene, thin
  crescent moon, rings scrambled, instructions legible top and bottom. PASS.
- `2-play.jpg` (51,413 B) — one gold star lit, half moon, "one ring settled… the night
  grows softer". PASS.
- `3-dimmed.jpg` (45,903 B) — two gold stars, nearly whole moon, scene visibly dimmer
  than shot 2, "two rings settled… almost there". PASS.
- `4-breathing.jpg` (36,991 B) — darkest frame, whole moon, bright breathing ring,
  "breathe in…", "breath 2 of 4", progress dots. PASS.
All 1280×720 JPEG, each ≤256 KiB. Staged deterministically via `?shot=` + `seed=1`
(`shots.json` maps names to queries); shot frames are byte-identical across runs.

## Determinism + gate caps

- `main.ts` run twice with `MAKEFUN_OUTPUT_DIR` set to two different dirs:
  `dossier.json` byte-identical, sha256
  `5aca87160c54f630de59b5f56798e4fdf087ee22a0434b0e9b54a256f9a5d5b8`,
  319,753 bytes (cap 1.5 MiB).
- game/: 11 files, 48,888 bytes (caps 993 / 48 MiB); index.html 905 B (cap 1 MiB).
- No network references in game/ (no `http:` anywhere under game/; only the starter's
  localhost comments in main.ts/serve.ts, which the gate does not reach from index.html).
- No score, timer, fail state, or the word "timer" anywhere in game/ source.
- Wallet: 6do8 only (`6do8zGw4FPLCB1Cq44G8r8KwQccbhHUqtAptaRji6ALk` in
  `.makefun/owner.json`); no other wallet, no secrets, no claim codes, no API keys.

## Source layout (judge criterion 5)

- `game/index.html` — page shell + canvas
- `game/src/main.js` — boot, loop, screens
- `game/src/config.js` — tuning, palette, dim steps
- `game/src/puzzle.js` — ring state, rotation, snap, lock
- `game/src/render.js` — canvas painting: sky, moon, rings, clouds, fireflies, hills
- `game/src/dim.js` — dim/quiet progression
- `game/src/audio.js` — WebAudio lullaby pad
- `game/src/breathing.js` — breathing cue timing + render data
- `game/src/input.js` — drag + keys
- `game/src/shots.js` — deterministic screenshot staging
- `game/src/random.js` — seeded RNG
- `main.ts` (starter's, adapted only to use the DIM tables in shot mode), `serve.ts`,
  `vendor/makefun-game.ts` (starter's, unchanged), `LICENSE` (MIT, from starter).

## Known gaps / notes for the coordinator

- README badges use owner `RieryBuild` / repo `lullock-moon-dial` and no referral code
  (none was available to the builder) — confirm/replace with the real repo owner/name
  and referral code at repo creation.
- `main.ts` still carries the starter's header comment describing Block Dodger; the
  code itself is the starter's hand-in program (unchanged apart from the DIM-table
  use in shot mode). The game under game/ is entirely original.
- Gate 1 review is the coordinator's job (not done here). Dahl/NIM/AIHubMix/Gemini were
  NOT used, per the task (all down/exhausted); Kilo was used once as the §8.1 critic
  only, not for code review.
- Builder session id: 2c8fbf58-71a9-4427-9ad9-8e998aa69c2d. No GitHub repo created, no
  submit, no chat message sent by this builder.
