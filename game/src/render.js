// Drawing only: the night sky and the moon dial in, pixels out. The 1280x720 playfield is
// scaled to fit the window and centred. Nothing here is a flat colour block: the sky is a
// three-stop gradient with a moon glow, the stars twinkle, the clouds are layered soft
// ellipses, the hills are two hazy silhouettes, and the moon itself is a glowing disc whose
// crescent fills in as the rings lock — the whole picture is the puzzle's reward.
import { DIAL, FIELD, FONT, FONT_UI, PALETTE, BREATH } from './config.js';
import { breathPhase, breathRadius, breathWord } from './breathing.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_BREATHING = 'breathing';
export const SCREEN_GOODNIGHT = 'goodnight';

/** Build the seeded sky: stars, clouds and fireflies placed once, then drifted by time. */
export function createSky(random) {
  const stars = [];
  for (let i = 0; i < 110; i += 1) {
    stars.push({
      x: 30 + random() * (FIELD.width - 60),
      y: 20 + random() * 460,
      r: 0.6 + random() * 1.7,
      base: 0.25 + random() * 0.55,
      speed: 0.25 + random() * 0.7,
      phase: random() * Math.PI * 2,
    });
  }
  const clouds = [];
  for (let i = 0; i < 6; i += 1) {
    clouds.push({
      x: random() * FIELD.width,
      y: 70 + random() * 260,
      w: 150 + random() * 190,
      h: 26 + random() * 26,
      drift: 2.5 + random() * 4,
      alpha: 0.5 + random() * 0.5,
    });
  }
  const fireflies = [];
  for (let i = 0; i < 14; i += 1) {
    fireflies.push({
      x: 90 + random() * (FIELD.width - 180),
      y: 420 + random() * 220,
      r: 1.6 + random() * 1.8,
      speed: 0.4 + random() * 0.8,
      phase: random() * Math.PI * 2,
      wander: 14 + random() * 26,
    });
  }
  return { stars, clouds, fireflies };
}

function star4(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fill();
}

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }
  window.addEventListener('resize', resize);
  resize();

  const fonts = new Map();
  function text(value, x, y, size, color, align, font) {
    const key = `${size}|${font || FONT}`;
    if (!fonts.has(key)) fonts.set(key, `${size}px ${font || FONT}`);
    context.font = fonts.get(key);
    context.fillStyle = color;
    context.textAlign = align || 'center';
    context.textBaseline = 'alphabetic';
    context.fillText(value, x, y);
  }

  function drawSky(sky, time, bright) {
    const g = context.createLinearGradient(0, 0, 0, FIELD.height);
    g.addColorStop(0, PALETTE.skyTop);
    g.addColorStop(0.55, PALETTE.skyMid);
    g.addColorStop(1, PALETTE.skyLow);
    context.fillStyle = g;
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    // Warm halo behind the moon, so the dial always has a heart of light.
    const halo = context.createRadialGradient(DIAL.x, DIAL.y, 20, DIAL.x, DIAL.y, 420);
    halo.addColorStop(0, `rgba(246, 223, 168, ${0.22 * bright})`);
    halo.addColorStop(1, 'rgba(246, 223, 168, 0)');
    context.fillStyle = halo;
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    // Stars, twinkling slowly — never blinking, never flashing.
    for (const s of sky.stars) {
      const tw = s.base + 0.22 * Math.sin(time * s.speed + s.phase);
      context.globalAlpha = Math.max(0.05, tw) * bright;
      context.fillStyle = PALETTE.star;
      context.beginPath();
      context.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      context.fill();
    }
    context.globalAlpha = 1;
  }

  function drawClouds(sky, time, bright) {
    for (const c of sky.clouds) {
      const x = (((c.x + time * c.drift) % (FIELD.width + 320)) + FIELD.width + 320) % (FIELD.width + 320) - 160;
      // Each puff is a radial gradient that fades to nothing at its edge — no hard ovals.
      for (const [ox, oy, s] of [[-0.5, 0.12, 0.62], [0, -0.1, 0.8], [0.5, 0.1, 0.66], [0.22, 0.2, 0.5]]) {
        const px = x + ox * c.w;
        const py = c.y + oy * c.h * 3;
        const pr = c.w * s * 0.42;
        const g = context.createRadialGradient(px, py, 0, px, py, pr);
        g.addColorStop(0, `rgba(196, 184, 232, ${0.10 * c.alpha * bright})`);
        g.addColorStop(1, 'rgba(196, 184, 232, 0)');
        context.fillStyle = g;
        context.beginPath();
        context.ellipse(px, py, pr, pr * 0.32, 0, 0, Math.PI * 2);
        context.fill();
      }
    }
  }

  function drawHills(bright) {
    context.fillStyle = PALETTE.hillFar;
    context.beginPath();
    context.moveTo(0, 640);
    context.bezierCurveTo(220, 590, 420, 620, 640, 596);
    context.bezierCurveTo(860, 572, 1060, 622, 1280, 592);
    context.lineTo(1280, 720);
    context.lineTo(0, 720);
    context.closePath();
    context.fill();
    context.fillStyle = PALETTE.hillNear;
    context.beginPath();
    context.moveTo(0, 686);
    context.bezierCurveTo(260, 646, 520, 676, 780, 656);
    context.bezierCurveTo(980, 642, 1140, 672, 1280, 656);
    context.lineTo(1280, 720);
    context.lineTo(0, 720);
    context.closePath();
    context.fill();
    // One small house, one warm window — its light goes out as the night deepens.
    context.fillStyle = '#1d1836';
    context.fillRect(96, 636, 54, 40);
    context.beginPath();
    context.moveTo(90, 638);
    context.lineTo(123, 616);
    context.lineTo(156, 638);
    context.closePath();
    context.fill();
    context.globalAlpha = 0.85 * bright;
    context.fillStyle = PALETTE.moon;
    context.fillRect(116, 648, 12, 12);
    context.globalAlpha = 1;
  }

  function drawFireflies(sky, time, bright) {
    for (const f of sky.fireflies) {
      const x = f.x + Math.sin(time * f.speed + f.phase) * f.wander;
      const y = f.y + Math.cos(time * f.speed * 0.7 + f.phase) * f.wander * 0.4;
      const glow = 0.35 + 0.3 * Math.sin(time * 1.3 + f.phase * 2);
      context.globalAlpha = Math.max(0.05, glow) * bright;
      context.shadowColor = PALETTE.firefly;
      context.shadowBlur = 12;
      context.fillStyle = PALETTE.firefly;
      context.beginPath();
      context.arc(x, y, f.r, 0, Math.PI * 2);
      context.fill();
      context.shadowBlur = 0;
    }
    context.globalAlpha = 1;
  }

  /** The moon: a glowing disc whose crescent fills in as rings lock (0 locked = thin
   *  crescent, 3 locked = whole moon). The shadow circle slides away with each lock. */
  function drawMoon(lockedCount, bright) {
    const r = 96;
    context.save();
    context.shadowColor = PALETTE.moonGlow;
    context.shadowBlur = 60;
    const g = context.createRadialGradient(DIAL.x - 22, DIAL.y - 26, 8, DIAL.x, DIAL.y, r);
    g.addColorStop(0, '#fdf3d4');
    g.addColorStop(0.7, PALETTE.moon);
    g.addColorStop(1, '#e8c98a');
    context.fillStyle = g;
    context.beginPath();
    context.arc(DIAL.x, DIAL.y, r, 0, Math.PI * 2);
    context.fill();
    context.restore();
    // Shadow that makes the crescent: offset shrinks to nothing as rings lock.
    const completeness = lockedCount / 3;
    // The shadow slides away as rings lock: thin crescent at 0, half at 1/3,
    // nearly whole at 2/3, and no shadow at all once the moon is whole.
    const shadowOffset = 45 + completeness * 175;
    if (completeness < 1 && shadowOffset > 2) {
      context.fillStyle = PALETTE.skyMid;
      context.globalAlpha = 0.92;
      context.beginPath();
      context.arc(DIAL.x + shadowOffset * 0.62, DIAL.y - shadowOffset * 0.3, r * 1.02, 0, Math.PI * 2);
      context.fill();
      context.globalAlpha = 1;
    }
    // Soft craters, faint, so the disc is never a flat circle.
    context.globalAlpha = 0.10 * bright;
    context.fillStyle = '#b89a68';
    for (const [ox, oy, cr] of [[-30, -18, 12], [24, 22, 15], [8, -38, 8], [-8, 34, 9]]) {
      context.beginPath();
      context.arc(DIAL.x + ox, DIAL.y + oy, cr, 0, Math.PI * 2);
      context.fill();
    }
    context.globalAlpha = 1;
  }

  function drawRingArcs(ring, bright, time) {
    const cx = DIAL.x;
    const cy = DIAL.y;
    for (const arc of ring.arcs) {
      if (arc.kind === 'moon') {
        context.strokeStyle = PALETTE.moon;
        context.globalAlpha = (ring.locked ? 0.95 : 0.75) * bright;
        context.lineWidth = 13;
        context.lineCap = 'round';
        context.shadowColor = PALETTE.moonGlow;
        context.shadowBlur = ring.locked ? 16 : 8;
        context.beginPath();
        context.arc(cx, cy, ring.radius, ring.angle + arc.from - Math.PI / 2, ring.angle + arc.to - Math.PI / 2);
        context.stroke();
        context.shadowBlur = 0;
      } else if (arc.kind === 'star') {
        const a = ring.angle + arc.at - Math.PI / 2;
        const x = cx + Math.cos(a) * ring.radius;
        const y = cy + Math.sin(a) * ring.radius;
        context.globalAlpha = (ring.locked ? 1 : 0.8) * bright;
        star4(context, x, y, ring.locked ? 11 : 8, ring.locked ? PALETTE.lockedGold : PALETTE.star);
      } else if (arc.kind === 'cloud') {
        const a = ring.angle + arc.at - Math.PI / 2;
        const x = cx + Math.cos(a) * ring.radius;
        const y = cy + Math.sin(a) * ring.radius;
        context.globalAlpha = 0.5 * bright;
        context.fillStyle = PALETTE.cloudBright;
        context.beginPath();
        context.ellipse(x, y, 26, 11, 0, 0, Math.PI * 2);
        context.fill();
        context.beginPath();
        context.ellipse(x - 12, y + 3, 16, 8, 0, 0, Math.PI * 2);
        context.fill();
      } else if (arc.kind === 'firefly') {
        const a = ring.angle + arc.at - Math.PI / 2;
        const x = cx + Math.cos(a) * ring.radius;
        const y = cy + Math.sin(a) * ring.radius;
        context.globalAlpha = (0.55 + 0.35 * Math.sin(time * 1.4 + arc.at)) * bright;
        context.shadowColor = PALETTE.firefly;
        context.shadowBlur = 10;
        context.fillStyle = PALETTE.firefly;
        context.beginPath();
        context.arc(x, y, 5, 0, Math.PI * 2);
        context.fill();
        context.shadowBlur = 0;
      }
    }
    context.globalAlpha = 1;
  }

  function drawRings(puzzle, active, bright, time) {
    const cx = DIAL.x;
    const cy = DIAL.y;
    // Faint guide circle + a small diamond at the top of each ring: where "home" is.
    for (const ring of puzzle.rings) {
      context.strokeStyle = PALETTE.ringGuide;
      context.setLineDash([2, 9]);
      context.lineWidth = 1;
      context.beginPath();
      context.arc(cx, cy, ring.radius, 0, Math.PI * 2);
      context.stroke();
      context.setLineDash([]);
    }
    for (const ring of puzzle.rings) {
      // The band itself: a soft dark track the picture rides on.
      context.strokeStyle = PALETTE.ringBand;
      context.lineWidth = DIAL.band;
      context.beginPath();
      context.arc(cx, cy, ring.radius, 0, Math.PI * 2);
      context.stroke();
      // Edge lines, so the band reads as a ring, not a smear.
      context.strokeStyle = PALETTE.ringEdge;
      context.lineWidth = 1.5;
      context.beginPath();
      context.arc(cx, cy, ring.radius - DIAL.band / 2, 0, Math.PI * 2);
      context.stroke();
      context.beginPath();
      context.arc(cx, cy, ring.radius + DIAL.band / 2, 0, Math.PI * 2);
      context.stroke();
      // Golden shimmer while a locked ring settles into place.
      if (ring.locked) {
        context.strokeStyle = `rgba(242, 201, 76, ${0.35 * ring.lockGlow})`;
        context.lineWidth = 2.5;
        context.beginPath();
        context.arc(cx, cy, ring.radius + DIAL.band / 2 + 3, 0, Math.PI * 2);
        context.stroke();
      }
      // The active ring gets a warm rim, so the player always knows which ring turns.
      if (ring.index === active && !ring.locked) {
        context.strokeStyle = `rgba(246, 223, 168, 0.5)`;
        context.lineWidth = 2;
        context.beginPath();
        context.arc(cx, cy, ring.radius + DIAL.band / 2 + 3, 0, Math.PI * 2);
        context.stroke();
      }
      // Home marker: a tiny diamond at the top of the ring.
      context.fillStyle = ring.locked ? PALETTE.lockedGold : PALETTE.ringGuide;
      const mx = cx;
      const my = cy - ring.radius;
      context.beginPath();
      context.moveTo(mx, my - 7);
      context.lineTo(mx + 5, my);
      context.lineTo(mx, my + 7);
      context.lineTo(mx - 5, my);
      context.closePath();
      context.fill();
      drawRingArcs(ring, bright, time);
    }
  }

  function drawHud(puzzle, muted, bright) {
    text('Lullock', 34, 44, 26, PALETTE.text, 'left');
    text('the bedtime puzzle', 34, 68, 14, PALETTE.muted, 'left', FONT_UI);
    // Three small stars, top right: one lights per settled ring.
    for (let i = 0; i < 3; i += 1) {
      const x = FIELD.width - 116 + i * 34;
      const lit = i < puzzle.lockedCount;
      star4(context, x, 36, lit ? 12 : 9, lit ? PALETTE.lockedGold : 'rgba(185, 176, 212, 0.4)');
    }
    text(muted ? 'sound off  ♪' : 'sound on  ♪', FIELD.width - 34, 66, 13, PALETTE.faint, 'right', FONT_UI);
    text('M to hush  ·  Tab to choose a ring', FIELD.width - 34, 88, 12, PALETTE.faint, 'right', FONT_UI);
  }

  function drawHint(message, bright) {
    context.globalAlpha = 0.95 * bright;
    text(message, FIELD.width / 2, 692, 19, PALETTE.text, 'center');
    context.globalAlpha = 1;
  }

  function drawTitle(bright) {
    // No panel: the bright night stays visible behind the words. The title sits at the
    // top over dark sky and the instructions at the bottom over the dark hills, so no
    // line ever crosses the bright moon in the middle.
    context.shadowColor = 'rgba(8, 8, 24, 0.85)';
    context.shadowBlur = 16;
    text('Lullock', FIELD.width / 2, 132, 88, PALETTE.text, 'center');
    text('the bedtime puzzle that dims you to sleep', FIELD.width / 2, 174, 24, PALETTE.muted, 'center');
    context.shadowBlur = 0;
    text('Turn the rings, slowly, until the moon is whole.', FIELD.width / 2, 652, 20, PALETTE.text, 'center');
    text('Each settled ring dims the night a little more — and quiets it, too.', FIELD.width / 2, 676, 17, PALETTE.faint, 'center', FONT_UI);
    text('Drag a ring, or use ← →  ·  Tab chooses a ring  ·  click anywhere to begin', FIELD.width / 2, 700, 17, PALETTE.moon, 'center', FONT_UI);
  }

  function drawBreathing(breathing, bright) {
    context.fillStyle = 'rgba(11, 13, 30, 0.55)';
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    const { breath, within, done } = breathPhase(breathing);
    const radius = 62 + breathRadius(within) * 118;
    const glow = context.createRadialGradient(DIAL.x, DIAL.y, 10, DIAL.x, DIAL.y, radius + 60);
    glow.addColorStop(0, `rgba(246, 223, 168, ${0.20 * bright})`);
    glow.addColorStop(1, 'rgba(246, 223, 168, 0)');
    context.fillStyle = glow;
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    // The breathing ring: a bright, clearly visible circle that grows and settles
    // around the whole moon, with a soft outer halo so it never melts into the disc.
    context.strokeStyle = `rgba(246, 223, 168, ${0.35 * bright})`;
    context.lineWidth = 8;
    context.beginPath();
    context.arc(DIAL.x, DIAL.y, radius + 5, 0, Math.PI * 2);
    context.stroke();
    context.strokeStyle = `rgba(239, 234, 247, ${0.95 * bright})`;
    context.lineWidth = 3;
    context.beginPath();
    context.arc(DIAL.x, DIAL.y, radius, 0, Math.PI * 2);
    context.stroke();
    context.fillStyle = `rgba(246, 223, 168, ${0.12 * bright})`;
    context.beginPath();
    context.arc(DIAL.x, DIAL.y, radius, 0, Math.PI * 2);
    context.fill();
    text(done ? 'and rest…' : breathWord(within), DIAL.x, DIAL.y + 8, 34, PALETTE.text, 'center');
    text(`breath ${Math.min(breath, BREATH.count)} of ${BREATH.count}`, DIAL.x, DIAL.y + 158, 17, PALETTE.muted, 'center', FONT_UI);
    // Four small dots, one filling per breath.
    for (let i = 0; i < BREATH.count; i += 1) {
      const x = DIAL.x - 45 + i * 30;
      context.fillStyle = i < breath - 1 || done ? PALETTE.lockedGold : 'rgba(185, 176, 212, 0.45)';
      context.beginPath();
      context.arc(x, DIAL.y + 190, 5, 0, Math.PI * 2);
      context.fill();
    }
    text('the moon is whole now — breathe with it', FIELD.width / 2, 116, 20, PALETTE.muted, 'center');
  }

  function drawGoodnight(bright) {
    context.fillStyle = 'rgba(11, 13, 30, 0.62)';
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    text('goodnight.', FIELD.width / 2, 300, 64, PALETTE.text, 'center');
    text('the moon is whole. sleep well.', FIELD.width / 2, 352, 22, PALETTE.muted, 'center');
    text('click or press space to play again', FIELD.width / 2, 420, 18, PALETTE.moon, 'center');
  }

  /** Paint one frame. `view` carries puzzle, dim, screen, sky, time, breathing and mute. */
  function draw(viewState) {
    const { puzzle, dim, screen, sky, time, breathing, muted } = viewState;
    const bright = dim.brightness;
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    drawSky(sky, time, bright);
    drawClouds(sky, time, bright);
    drawMoon(puzzle.lockedCount, bright);
    drawRings(puzzle, puzzle.active, bright, time);
    drawHills(bright);
    drawFireflies(sky, time, bright);
    // The night itself darkens: a veil over the whole scene, eased with the dim level.
    if (bright < 0.999) {
      context.fillStyle = `rgba(4, 5, 16, ${(1 - bright) * 0.8})`;
      context.fillRect(0, 0, FIELD.width, FIELD.height);
    }
    if (screen === SCREEN_TITLE) {
      drawTitle(bright);
      return;
    }
    drawHud(puzzle, muted, bright);
    if (screen === SCREEN_PLAY) {
      const remaining = 3 - puzzle.lockedCount;
      if (puzzle.lockedCount === 0) drawHint('drag a ring, slowly — or use ← →', bright);
      else if (remaining === 2) drawHint('one ring settled… the night grows softer', bright);
      else if (remaining === 1) drawHint('two rings settled… almost there', bright);
      else drawHint('the moon is whole…', bright);
    } else if (screen === SCREEN_BREATHING) {
      drawBreathing(breathing, bright);
    } else if (screen === SCREEN_GOODNIGHT) {
      drawGoodnight(bright);
    }
  }

  return { draw, resize };
}
