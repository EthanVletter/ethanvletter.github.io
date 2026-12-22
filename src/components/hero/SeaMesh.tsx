import { useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";

/**
 * The hero's mesh sea, on a canvas: a jittered grid of lines that builds in from the left, a wave that crosses once,
 * and a ripple that pushes the lines away from the mouse and lights them up. A few vertices are pink.
 *
 * It builds in and the wave crosses once, then it stops for good: the swell is frozen where it ends, and nothing runs
 * until the mouse moves. The mouse ripple redraws only the patch round the mouse, and only while it is still easing.
 *
 * The side margins carry the same mesh on down the page (SiteSea.tsx, via seaLattice.ts), so the grid constants and
 * the order of the rand() calls here must stay in step with seaLattice.ts.
 */

/* ======================================================================= TWEAK ME */

const SPACING = 50;
const JITTER = 9;
const LINE_OPACITY = 0.14;
const CREST_OPACITY = 0.7;
const WAVE_AT = 1.6;
const WAVE_CROSS = 4.2;
const WAVE_ANGLE = -18;
const PUSH = 9;
const SWELL = 1.5;
const MOUSE_RADIUS = 150;
const MOUSE_PUSH = 9;
// how quickly the ripple catches up with the mouse: the share of the gap closed each frame (1 = sits on the mouse)
const FOLLOW = 0.75;
const ACCENT_SHARE = 0.03; // share of vertices that are pink
// the canvas is never drawn sharper than this many device pixels per CSS pixel: the faint 1px lines look the same, and
// on a 2x screen it paints about half the pixels each frame
const MAX_DPR = 1.5;

/* ================================================================================== */

const W = 1200;
const H = 700;

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const easeOut = (x: number) => 1 - (1 - x) ** 3;

const COLS = W / SPACING + 3;
const ROWS = H / SPACING + 3;
const BUILD = 1.4;
// when the build and the opening wave are over, and how often the still sea is redrawn after that
const SETTLED = Math.max(BUILD + 0.6, WAVE_AT + WAVE_CROSS) + 0.3;
interface Vertex {
  x: number;
  y: number;
  appear: number;
  phase: number;
}
const rand = mulberry32(41);
const VERTS: Vertex[] = [];
for (let r = 0; r < ROWS; r++) {
  for (let c = 0; c < COLS; c++) {
    const x = (c - 1) * SPACING + (rand() - 0.5) * 2 * JITTER;
    const y = (r - 1) * SPACING + (rand() - 0.5) * 2 * JITTER;
    VERTS.push({
      x,
      y,
      appear: 0.1 + (x / W) * BUILD + rand() * 0.2,
      phase: rand() * Math.PI * 2,
    });
  }
}
const idx = (r: number, c: number) => r * COLS + c;
const EDGES: [number, number][] = [];
for (let r = 0; r < ROWS; r++) {
  for (let c = 0; c < COLS; c++) {
    if (c < COLS - 1) EDGES.push([idx(r, c), idx(r, c + 1)]);
    if (r < ROWS - 1) EDGES.push([idx(r, c), idx(r + 1, c)]);
    if (r < ROWS - 1 && c < COLS - 1 && rand() < 0.75)
      EDGES.push(
        rand() < 0.5
          ? [idx(r, c), idx(r + 1, c + 1)]
          : [idx(r, c + 1), idx(r + 1, c)],
      );
  }
}
const PINK_V = new Set(
  VERTS.map((_, i) => i).filter(() => rand() < ACCENT_SHARE),
);

const DIR = {
  x: Math.cos((WAVE_ANGLE * Math.PI) / 180),
  y: Math.sin((WAVE_ANGLE * Math.PI) / 180),
};
const SPAN = Math.abs(W * DIR.x) + Math.abs(H * DIR.y);
const along = (x: number, y: number) =>
  x * DIR.x + y * DIR.y + (DIR.y < 0 ? Math.abs(H * DIR.y) : 0);
function front(a: number) {
  const from = -200;
  const to = SPAN + 260;
  const f = clamp01(a / WAVE_CROSS);
  return {
    pos: from + (to - from) * easeOut(f),
    strength: f < 1 ? 1 - clamp01((f - 0.85) / 0.15) : 0,
  };
}
interface Cursor {
  x: number;
  y: number;
  on: number;
}
function shapeAt(vx: Vertex, t: number, cursor: Cursor) {
  let dx = Math.sin(t * 0.9 + vx.phase) * SWELL * 0.6;
  let dy = Math.cos(t * 0.7 + vx.phase) * SWELL;
  let glow = 0;
  if (cursor.on > 0) {
    const [ox, oy] = [vx.x - cursor.x, vx.y - cursor.y];
    const d = Math.hypot(ox, oy);
    if (d < MOUSE_RADIUS && d > 0.001) {
      const f = (1 - d / MOUSE_RADIUS) ** 1.5 * cursor.on;
      dx += (ox / d) * MOUSE_PUSH * f;
      dy += (oy / d) * MOUSE_PUSH * f;
      glow = Math.min(1, f * 1.8);
    }
  }
  if (t > WAVE_AT) {
    const { pos, strength } = front(t - WAVE_AT);
    if (strength > 0) {
      const d = along(vx.x, vx.y) - pos;
      const push =
        d < 0 ? Math.exp(-((d / 150) ** 2)) : Math.exp(-((d / 30) ** 2));
      dx += DIR.x * PUSH * push * strength;
      dy += DIR.y * PUSH * push * strength;
      glow = Math.max(
        glow,
        Math.exp(-((d / (d < 0 ? 70 : 20)) ** 2)) * strength,
      );
    }
  }
  return { dx, dy, glow };
}

interface Colours {
  blue: string;
  violet: string;
  pink: string;
}
const readColours = (el: Element): Colours => {
  const css = getComputedStyle(el);
  const get = (n: string) => css.getPropertyValue(n).trim();
  return { blue: get("--accent"), violet: get("--violet"), pink: get("--pink") };
};

// lines are grouped into one path per colour and brightness: this many brightness steps, fine enough that the glow
// round the mouse fades smoothly (as on the side sea) instead of stepping
const LEVELS = 32;
/**
 * The text's shade, drawn into the mesh instead of laid over it (the hero used a dark gradient on top: 70% at the left
 * edge, 30% in the middle, none at the right). Built in, the glow round the mouse can rise out of it, so the mesh
 * answers the mouse as brightly behind the text as it does on the side sea. `x` is a share of the canvas width; the
 * result is how much of a line shows (0..1).
 */
const shadeAt = (x: number) => {
  const c = clamp01(x);
  return c < 0.5 ? 0.3 + 0.4 * (c / 0.5) : 0.7 + 0.3 * ((c - 0.5) / 0.5);
};
/** how a glowing line escapes the shade: at full glow it shows this much of its own strength, whatever the shade */
const GLOW_LIFT = 0.8;
/** an area of the hero (hero units): only what touches it is drawn */
type Area = { x0: number; y0: number; x1: number; y1: number };
function drawMesh(
  ctx: CanvasRenderingContext2D,
  t: number,
  col: Colours,
  px: number,
  cursor: Cursor,
  area?: Area,
  fade?: (x: number) => number, // the shade at a hero x (hero units), or none
) {
  const out = (x0: number, y0: number, x1: number, y1: number) =>
    !!area && (x1 < area.x0 || x0 > area.x1 || y1 < area.y0 || y0 > area.y1);
  const n = VERTS.length;
  const sx = new Float32Array(n);
  const sy = new Float32Array(n);
  const glow = new Float32Array(n);
  const on = new Float32Array(n);
  const shade = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const s = shapeAt(VERTS[i], t, cursor);
    sx[i] = VERTS[i].x + s.dx;
    sy[i] = VERTS[i].y + s.dy;
    glow[i] = s.glow;
    on[i] = clamp01((t - VERTS[i].appear) / 0.3);
    shade[i] = fade ? fade(VERTS[i].x) : 1;
  }
  // how much of something with this glow shows under this shade: the glow lifts it out of the shade
  const lift = (sh: number, g: number) => sh + (Math.max(sh, GLOW_LIFT) - sh) * g;
  // one path per colour and brightness step
  const paths = new Map<number, Path2D>();
  const tints = [col.blue, col.violet, col.pink];
  for (const [a, b] of EDGES) {
    const f = Math.min(on[a], on[b]);
    if (f <= 0) continue;
    if (out(Math.min(sx[a], sx[b]), Math.min(sy[a], sy[b]), Math.max(sx[a], sx[b]), Math.max(sy[a], sy[b]))) continue;
    const g = (glow[a] + glow[b]) / 2;
    const alpha = (LINE_OPACITY + (CREST_OPACITY - LINE_OPACITY) * g) * lift((shade[a] + shade[b]) / 2, g);
    const key = (g > 0.75 ? 2 : g > 0.35 ? 1 : 0) * 1000 + Math.round(alpha * LEVELS);
    let p = paths.get(key);
    if (!p) paths.set(key, (p = new Path2D()));
    p.moveTo(sx[a], sy[a]);
    p.lineTo(sx[a] + (sx[b] - sx[a]) * f, sy[a] + (sy[b] - sy[a]) * f);
  }
  ctx.lineWidth = 1 * px;
  paths.forEach((p, key) => {
    ctx.globalAlpha = (key % 1000) / LEVELS;
    ctx.strokeStyle = tints[Math.floor(key / 1000)];
    ctx.stroke(p);
  });
  for (let i = 0; i < n; i++) {
    if (on[i] <= 0 || out(sx[i] - 4, sy[i] - 4, sx[i] + 4, sy[i] + 4)) continue;
    const flicker = on[i] < 1 ? (Math.floor(t * 30 + i) % 2 ? 1 : 0.3) : 1;
    const accent = PINK_V.has(i);
    ctx.globalAlpha = (accent ? 0.75 : 0.35 + 0.6 * glow[i]) * flicker * lift(shade[i], glow[i]);
    ctx.fillStyle =
      accent || glow[i] > 0.7
        ? col.pink
        : glow[i] > 0.3
          ? col.violet
          : col.blue;
    const r = (accent ? 2 : 1.3 + glow[i] * 1.2) * px;
    ctx.fillRect(sx[i] - r, sy[i] - r, r * 2, r * 2);
  }
  ctx.globalAlpha = 1;
}

/** `shade`: draw the text's shade into the mesh (see shadeAt), in place of a gradient laid over it */
export function SeaMesh({ shade = false }: { shade?: boolean }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    let colours = readColours(canvas);
    let raf = 0;
    let start = 0;
    let visible = true;
    // the mesh's clock: it runs through the build and the wave, then stays at SETTLED (the swell freezes there)
    let t = reduce ? SETTLED : 0;
    const target = { x: 0, y: 0, inside: false };
    const cursor: Cursor = { x: 0, y: 0, on: 0 };
    let w = canvas.clientWidth;
    let h = canvas.clientHeight;
    let dpr = 1;
    let s = 1; // hero units to CSS pixels
    let ox = 0;
    let oy = 0;
    const fade = shade ? (x: number) => shadeAt((ox + x * s) / w) : undefined;
    const toHero = () => ctx.setTransform(dpr * s, 0, 0, dpr * s, dpr * ox, dpr * oy);
    const paint = () => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      toHero();
      drawMesh(ctx, t, colours, 1 / s, cursor, undefined, fade);
    };
    // redraw one area (hero units), snapped out to whole device pixels so the seam never shows
    const patch = (a: Area) => {
      const X0 = Math.max(0, Math.floor(dpr * (ox + a.x0 * s)));
      const Y0 = Math.max(0, Math.floor(dpr * (oy + a.y0 * s)));
      const X1 = Math.min(canvas.width, Math.ceil(dpr * (ox + a.x1 * s)));
      const Y1 = Math.min(canvas.height, Math.ceil(dpr * (oy + a.y1 * s)));
      if (X1 <= X0 || Y1 <= Y0) return;
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.beginPath();
      ctx.rect(X0, Y0, X1 - X0, Y1 - Y0);
      ctx.clip();
      ctx.clearRect(X0, Y0, X1 - X0, Y1 - Y0);
      toHero();
      const pad = 8; // a line's width and the dots' size, so nothing at the edge of the area is cut
      drawMesh(ctx, t, colours, 1 / s, cursor, {
        x0: (X0 / dpr - ox) / s - pad,
        y0: (Y0 / dpr - oy) / s - pad,
        x1: (X1 / dpr - ox) / s + pad,
        y1: (Y1 / dpr - oy) / s + pad,
      }, fade);
      ctx.restore();
    };
    // the canvas box, kept here so the mouse handler never asks the page for it (that forces a layout)
    let box = { left: 0, top: 0 };
    const measure = () => {
      const r = canvas.getBoundingClientRect();
      box = { left: r.left + window.scrollX, top: r.top + window.scrollY };
    };
    const resize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      dpr = Math.min(MAX_DPR, window.devicePixelRatio || 1);
      s = Math.max(w / W, h / H);
      ox = (w - W * s) / 2;
      oy = (h - H * s) / 2;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      measure();
      paint();
    };

    const settled = () => t >= SETTLED;
    const frame = (now: number) => {
      raf = 0;
      if (!settled()) {
        // building: the whole mesh moves, so draw it all
        if (!start) start = now;
        t = Math.min(SETTLED, (now - start) / 1000);
        ease();
        if (visible) paint();
        raf = requestAnimationFrame(frame);
        return;
      }
      // settled: only the mouse moves the mesh, so redraw only round where it was and where it is now
      const before = { ...cursor };
      ease();
      const reach = MOUSE_RADIUS + MOUSE_PUSH + 4;
      if (visible && (before.x !== cursor.x || before.y !== cursor.y || before.on !== cursor.on))
        patch({
          x0: Math.min(before.x, cursor.x) - reach,
          y0: Math.min(before.y, cursor.y) - reach,
          x1: Math.max(before.x, cursor.x) + reach,
          y1: Math.max(before.y, cursor.y) + reach,
        });
      const goal = target.inside ? 1 : 0;
      const resting = cursor.on === goal && cursor.x === target.x && cursor.y === target.y;
      if (!resting) raf = requestAnimationFrame(frame);
    };
    // the ripple follows the mouse a little behind, and comes and goes slowly; it snaps to rest once close
    const ease = () => {
      cursor.x += (target.x - cursor.x) * FOLLOW;
      cursor.y += (target.y - cursor.y) * FOLLOW;
      if (Math.abs(target.x - cursor.x) < 0.2 && Math.abs(target.y - cursor.y) < 0.2)
        [cursor.x, cursor.y] = [target.x, target.y];
      const goal = target.inside ? 1 : 0;
      cursor.on += (goal - cursor.on) * 0.08;
      if (Math.abs(goal - cursor.on) < 0.002) cursor.on = goal;
    };
    const wake = () => {
      if (!raf && !reduce) raf = requestAnimationFrame(frame);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const cx = e.pageX - box.left;
      const cy = e.pageY - box.top;
      target.x = (cx - ox) / s;
      target.y = (cy - oy) / s;
      target.inside = cx >= 0 && cx <= w && cy >= 0 && cy <= h;
      if (cursor.on === 0) [cursor.x, cursor.y] = [target.x, target.y];
      if (target.inside || cursor.on > 0) wake();
    };
    const onLeave = () => {
      target.inside = false;
      wake();
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) {
        measure();
        paint(); // catch up on anything skipped while out of view
      } else target.inside = false;
    });
    io.observe(canvas);
    const mo = new MutationObserver(() => {
      colours = readColours(canvas);
      paint();
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    wake();
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [reduce, shade]);
  return <canvas ref={ref} className="absolute inset-0 h-full w-full" />;
}

/**
 * DEV ONLY (video capture, src/dev/HeroCapture.tsx): a canvas that shows the mesh at any moment `t` (seconds) on demand,
 * through window.__seekMesh(t), with no clock and no mouse.
 */
export function SeaMeshAt() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const seek = (t: number) => {
      const [w, h] = [canvas.clientWidth, canvas.clientHeight];
      const dpr = window.devicePixelRatio || 1;
      const s = Math.max(w / W, h / H);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr * s, 0, 0, dpr * s, dpr * ((w - W * s) / 2), dpr * ((h - H * s) / 2));
      drawMesh(ctx, Math.min(t, SETTLED), readColours(canvas), 1 / s, { x: 0, y: 0, on: 0 });
    };
    (window as unknown as { __seekMesh: (t: number) => void }).__seekMesh = seek;
    seek(0);
  }, []);
  return <canvas ref={ref} className="absolute inset-0 h-full w-full" />;
}
