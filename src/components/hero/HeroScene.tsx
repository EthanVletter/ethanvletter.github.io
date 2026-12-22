import { useReducedMotion } from "motion/react";
import { useEffect, useId, useMemo, useRef, useState, type CSSProperties } from "react";
import {
  COLOUR,
  edgeFades,
  HERO_H as H,
  HERO_W as W,
  jitter,
  placement,
  smooth,
  vars,
  type CarDrawing,
  type Fit,
  type Line,
} from "./drawing";
import { SeaMesh, SeaMeshAt } from "./SeaMesh";

/**
 * The source of the hero's car: an ink drawing of a car growing over the mesh sea from right to left. The home page no
 * longer draws it live; it plays a see-through video of it (HeroCar.tsx), recorded from this component through the dev
 * page /dev/hero-capture. The old hero designs in src/archive still draw it live.
 *
 * The hero background: the mesh sea (SeaMesh) with an ink drawing of a car growing over it from right to left. New
 * lines sprout from what is already drawn, then the coloured accents, hatching and dark areas follow in passes. Once
 * it is drawn, the lines near the mouse turn pink and glow. Nothing loops.
 *
 *   dim    draws the car at DIM brightness, so the hero text over it reads clearly (the hover glow stays full)
 *   glow   a few of the headlight's coloured lines glow softly once the drawing is done
 */

/* ======================================================================= TWEAK ME */

const START = 0.3; // seconds before the drawing starts
const GROW_TIME = 2.4; // seconds for the front to cross the car
// how far behind the front each pass follows (seconds): the lines, then the coloured accents, hatching, dark areas
const GROW_LAG = { lines: 0, accents: 0.35, hatch: 0.9, solids: 1.1 };
const GROW_SOFT = 260; // the soft edge the dark areas fade in over (hero units)
const GROW_SCATTER = 0.45; // each line starts up to this much after the front reaches it (seconds)
const GROW_LATE = 0.15; // share of lines that start a beat later still, so it never reads as a wipe
const DIM = 0.48;
const HOVER_RADIUS = 45;
// the headlight glow: the longest `count` coloured lines, at `line` strength with a soft halo (blur in hero units)
const GLOW = { count: 3, line: 0.7, halo: 0.4, blur: 2.5 };

/* ================================================================================== */

function inside([x, y]: [number, number], poly: Line) {
  let hit = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi)
      hit = !hit;
  }
  return hit;
}
const lengthOf = (pts: Line) =>
  pts.reduce(
    (a, p, i) =>
      i ? a + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0,
    0,
  );
const middle = (pts: Line): [number, number] => {
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  return [
    (Math.min(...xs) + Math.max(...xs)) / 2,
    (Math.min(...ys) + Math.max(...ys)) / 2,
  ];
};

interface Stroke {
  pts: Line;
  colour: keyof CarDrawing["lines"];
  /** start delay and duration (seconds) */
  d: number;
  t: number;
}
interface Plan {
  strokes: Stroke[];
  /** when the hatching over a shape starts and ends */
  spanOf: (pts: Line) => { from: number; to: number };
  /** the front: where it starts (hero x, the right), how fast it moves left (hero units a second), and when */
  front: { start: number; speed: number; at: number };
  /** the car's leftmost point in the hero (the dark areas' wake runs on to here) */
  left: number;
  pace: number;
}

/**
 * when everything appears: a front sweeps right to left across the car, and each line starts at its right-hand end as
 * the front reaches it (give or take a little), so new lines sprout from what is already drawn. The coloured accents
 * follow a beat behind, then the hatching, then the dark areas (WakeDefs).
 */
function plan(drawing: CarDrawing, fit: Fit, pace: number): Plan {
  const sx = (x: number) => (fit.mirror ? fit.x + (drawing.frame.w - x) * fit.scale : fit.x + x * fit.scale);
  const xsOf = (pts: Line) => pts.map(([x]) => sx(x));
  const all = Object.values(drawing.lines).flat();
  const xs = all.flatMap(xsOf);
  const lo = Math.max(0, Math.min(...xs));
  const hi = Math.min(W, Math.max(...xs));
  const speed = Math.max(1, hi - lo) / (GROW_TIME * pace);
  const when = (x: number) => START * pace + (hi - Math.min(hi, Math.max(lo, x))) / speed;
  const strokes: Stroke[] = [];
  let n = 0;
  for (const [colour, ls] of Object.entries(drawing.lines) as [keyof CarDrawing["lines"], Line[]][]) {
    for (const line of ls) {
      // drawn from its right-hand end
      const pts = sx(line[0][0]) >= sx(line[line.length - 1][0]) ? line : [...line].reverse();
      const p = xsOf(pts);
      const lag = (colour === "ink" ? GROW_LAG.lines : GROW_LAG.accents) * pace;
      const [r1, r2, r3] = [jitter(n * 3 + 1), jitter(n * 3 + 2), jitter(n * 3 + 3)];
      n++;
      // started by the front, each line then draws at its own pace (longer lines take longer), scattered a little so
      // lines overlap loosely
      const d = when(Math.max(...p)) + lag + (r1 * GROW_SCATTER + (r3 < GROW_LATE ? 0.5 : 0)) * pace;
      const t = (0.9 + Math.min(1.2, (lengthOf(pts) * fit.scale) / 600)) * (0.75 + 0.5 * r2) * pace;
      strokes.push({ pts, colour, d, t });
    }
  }
  return {
    strokes,
    spanOf: (pts) => {
      const p = xsOf(pts);
      return { from: when(Math.max(...p)) + GROW_LAG.hatch * pace, to: when(Math.min(...p)) + GROW_LAG.hatch * pace };
    },
    front: { start: hi, speed, at: START * pace },
    pace,
    left: Math.min(...xs, ...drawing.solids.flatMap(xsOf)),
  };
}

/** fades for photo edges that land mid-screen (mask `${id}-edges`) */
function EdgeMask({ id, fades }: { id: string; fades: ReturnType<typeof edgeFades> }) {
  return (
    <>
      {fades.map((f) => (
        <linearGradient
          key={f.edge}
          id={`${id}-${f.edge}`}
          gradientUnits="userSpaceOnUse"
          x1={f.horizontal ? f.from : 0}
          x2={f.horizontal ? f.to : 0}
          y1={f.horizontal ? 0 : f.from}
          y2={f.horizontal ? 0 : f.to}
        >
          <stop offset="0" stopColor="#000" />
          <stop offset="1" stopColor="#fff" />
        </linearGradient>
      ))}
      <mask id={`${id}-edges`} maskUnits="userSpaceOnUse" x={-W} y={-H} width={W * 3} height={H * 3}>
        <rect x={-W} y={-H} width={W * 3} height={H * 3} fill="#fff" />
        {fades.map((f) => {
          const [a, b] = [Math.min(f.from, f.to), Math.max(f.from, f.to)];
          const [s0, s1] = f.edge === "left" || f.edge === "top" ? [-2000, a] : [b, 4000];
          return f.horizontal ? (
            <g key={f.edge}>
              <rect x={a} y={-H} width={b - a} height={H * 3} fill={`url(#${id}-${f.edge})`} />
              <rect x={s0} y={-H} width={s1 - s0} height={H * 3} fill="#000" />
            </g>
          ) : (
            <g key={f.edge}>
              <rect x={-W} y={a} width={W * 3} height={b - a} fill={`url(#${id}-${f.edge})`} />
              <rect x={-W} y={s0} width={W * 3} height={s1 - s0} fill="#000" />
            </g>
          );
        })}
      </mask>
    </>
  );
}

/** the wake of the growing front (mask `${id}-wake`): the dark areas fade in softly a little behind the lines */
function WakeDefs({ id, plan }: { id: string; plan: Plan }) {
  const { start, speed, at } = plan.front;
  const BEYOND = 4000;
  const [from, to] = [start + GROW_SOFT, plan.left - 40];
  // timed so the wake's edge keeps the front's pace, GROW_LAG.solids behind it
  const style = {
    ...vars({ d: at + GROW_LAG.solids * plan.pace - GROW_SOFT / speed, t: (from - to) / speed }),
    "--w0": `${from}px`,
    "--w1": `${to}px`,
    animationTimingFunction: "linear",
  } as CSSProperties;
  return (
    <>
      <linearGradient id={`${id}-wake-fade`}>
        {[0, 0.2, 0.4, 0.6, 0.8, 1].map((f) => (
          <stop key={f} offset={(f * GROW_SOFT) / (GROW_SOFT + BEYOND)} stopColor="#fff" stopOpacity={f * f * (3 - 2 * f)} />
        ))}
      </linearGradient>
      <mask id={`${id}-wake`} maskUnits="userSpaceOnUse" x={-3 * W} y={-3 * H} width={7 * W} height={7 * H}>
        <g className="bg-wave" style={style}>
          <rect x={0} y={-3 * H} width={GROW_SOFT + BEYOND} height={7 * H} fill={`url(#${id}-wake-fade)`} />
        </g>
      </mask>
    </>
  );
}

/** the car: its dark areas (drawn in by the wake), hatching and lines, placed in the hero and timed by its plan */
function Car({ drawing, fit, plan, id, edges }: { drawing: CarDrawing; fit: Fit; plan: Plan; id: string; edges?: string }) {
  const px = (n: number) => n / fit.scale;
  const place = placement(drawing, fit);
  return (
    <g mask={edges ? `url(#${edges})` : undefined}>
      <g mask={`url(#${id}-wake)`}>
        <g transform={place}>
          {drawing.solids.map((pts, i) => (
            <path key={i} d={smooth(pts)} fill="#05060c" fillOpacity={0.55} />
          ))}
        </g>
      </g>
      <g transform={place}>
        {/* hatching sweeps in diagonally once the lines around it are mostly down */}
        <g stroke="var(--violet)" strokeOpacity={0.32} strokeWidth={px(0.8)}>
          {drawing.hatch.map((pts, i) => {
            const span = plan.spanOf(pts);
            const along = (pts[0][0] - pts[0][1] + drawing.frame.h) / (drawing.frame.w + drawing.frame.h);
            return (
              <path
                key={i}
                d={`M${pts[0][0]} ${pts[0][1]}L${pts[1][0]} ${pts[1][1]}`}
                pathLength={1}
                className="bg-draw"
                style={vars({ d: span.from + (span.to - span.from) * 0.55 + along * 0.35 * plan.pace, t: 0.12 })}
              />
            );
          })}
        </g>
        {plan.strokes.map((k, i) => (
          <path
            key={i}
            d={smooth(k.pts)}
            stroke={COLOUR[k.colour]}
            strokeOpacity={k.colour === "ink" ? 0.9 : 0.95}
            strokeWidth={px(k.colour === "ink" ? 1.3 : 1.5)}
            pathLength={1}
            className="bg-draw"
            style={vars({ d: k.d, t: k.t })}
          />
        ))}
      </g>
    </g>
  );
}

/** the headlight's longest coloured lines (orange stays a tiny glint, so it's left out) */
function glowLines(drawing: CarDrawing) {
  const light = drawing.light;
  if (!light) return [];
  const [cx, cy] = drawing.center;
  const grown = light.map(([x, y]) => [cx + (x - cx) * 1.12, cy + (y - cy) * 1.12] as [number, number]);
  const { pink, violet, blue } = drawing.lines;
  return [
    ...pink.map((pts) => ({ pts, colour: COLOUR.pink })),
    ...violet.map((pts) => ({ pts, colour: COLOUR.violet })),
    ...blue.map((pts) => ({ pts, colour: COLOUR.blue })),
  ]
    .filter((l) => inside(middle(l.pts), grown))
    .sort((a, b) => lengthOf(b.pts) - lengthOf(a.pts))
    .slice(0, GLOW.count);
}

function HeadlightGlow({ id, drawing, fit }: { id: string; drawing: CarDrawing; fit: Fit }) {
  const lines = glowLines(drawing);
  const w = 1.5 / fit.scale;
  return (
    <g transform={placement(drawing, fit)}>
      <g filter={`url(#${id}-lamp)`} strokeOpacity={GLOW.halo} strokeWidth={w * 2.5}>
        {lines.map((l, i) => (
          <path key={i} d={smooth(l.pts)} stroke={l.colour} />
        ))}
      </g>
      <g strokeOpacity={GLOW.line} strokeWidth={w}>
        {lines.map((l, i) => (
          <path key={i} d={smooth(l.pts)} stroke={l.colour} />
        ))}
      </g>
    </g>
  );
}

/**
 * the hover glow: the car's lines in pink with a soft glow, painted once into a canvas the size of the hero. A soft
 * circle (a masked box) follows the mouse and shows that canvas inside it; the canvas inside is moved the opposite way,
 * so it stays put on the page. Both moves are GPU transforms, so following the mouse redraws nothing. Added once the
 * drawing is done (`at` seconds), only on a screen with a mouse.
 */
function HoverGlow({ drawing, fit, at }: { drawing: CarDrawing; fit: Fit; at: number }) {
  const reduce = useReducedMotion();
  const spotRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<HTMLCanvasElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (reduce || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const timer = setTimeout(() => setOn(true), at * 1000);
    return () => clearTimeout(timer);
  }, [at, reduce]);

  useEffect(() => {
    const spot = spotRef.current;
    const layer = layerRef.current;
    const box = spot?.parentElement;
    const ctx = layer?.getContext("2d");
    if (!on || !spot || !layer || !box || !ctx) return;
    const paths = Object.values(drawing.lines)
      .flat()
      .map((pts) => new Path2D(smooth(pts)));
    const fades = edgeFades(drawing, fit);
    let w = 0;
    let h = 0;
    let R = 0; // the circle's radius, CSS pixels
    let page = { left: 0, top: 0 };

    // paint the pink copy: crisp lines into a spare canvas, then twice blurred and once crisp, as the SVG glow did
    const bake = () => {
      w = box.clientWidth;
      h = box.clientHeight;
      const dpr = Math.min(1.5, window.devicePixelRatio || 1);
      const s = Math.max(w / W, h / H);
      const [ox, oy] = [(w - W * s) / 2, (h - H * s) / 2];
      R = HOVER_RADIUS * s;
      spot.style.width = spot.style.height = `${2 * R}px`;
      layer.style.width = `${w}px`;
      layer.style.height = `${h}px`;
      layer.width = Math.round(w * dpr);
      layer.height = Math.round(h * dpr);
      const lines = document.createElement("canvas");
      [lines.width, lines.height] = [layer.width, layer.height];
      const l = lines.getContext("2d")!;
      const toHero = (c: CanvasRenderingContext2D) => c.setTransform(dpr * s, 0, 0, dpr * s, dpr * ox, dpr * oy);
      toHero(l);
      const k = fit.scale;
      if (fit.mirror) l.transform(-k, 0, 0, k, fit.x + drawing.frame.w * k, fit.y);
      else l.transform(k, 0, 0, k, fit.x, fit.y);
      l.strokeStyle = getComputedStyle(layer).getPropertyValue("--pink").trim();
      l.globalAlpha = 0.85;
      l.lineWidth = 1.8 / k;
      l.lineCap = l.lineJoin = "round";
      for (const p of paths) l.stroke(p);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, layer.width, layer.height);
      ctx.filter = `blur(${2.4 * s * dpr}px)`;
      ctx.drawImage(lines, 0, 0);
      ctx.drawImage(lines, 0, 0);
      ctx.filter = "none";
      ctx.drawImage(lines, 0, 0);
      // the photo's edges that land mid-screen fade out, as the car's lines do
      toHero(ctx);
      ctx.globalCompositeOperation = "destination-in";
      for (const f of fades) {
        const g = f.horizontal ? ctx.createLinearGradient(f.from, 0, f.to, 0) : ctx.createLinearGradient(0, f.from, 0, f.to);
        g.addColorStop(0, "rgba(0,0,0,0)");
        g.addColorStop(1, "#000");
        ctx.fillStyle = g;
        ctx.fillRect(-W, -H, 3 * W, 3 * H);
      }
      ctx.globalCompositeOperation = "source-over";
      measure();
    };
    const measure = () => {
      const r = box.getBoundingClientRect();
      page = { left: r.left + window.scrollX, top: r.top + window.scrollY };
    };

    const target = { x: 0, y: 0, on: 0 };
    let k = 0; // the circle's size, 0..1, eased
    let raf = 0;
    const place = () => {
      if (k < 0.02) {
        spot.style.visibility = "hidden";
        return;
      }
      spot.style.visibility = "visible";
      spot.style.transform = `translate3d(${target.x - R}px, ${target.y - R}px, 0) scale(${k})`;
      layer.style.transform = `translate3d(${R - target.x / k}px, ${R - target.y / k}px, 0) scale(${1 / k})`;
    };
    const step = () => {
      k += (target.on - k) * 0.12;
      if (Math.abs(target.on - k) < 0.003) k = target.on;
      place();
      raf = k === target.on ? 0 : requestAnimationFrame(step);
    };
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(step);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const x = e.pageX - page.left;
      const y = e.pageY - page.top;
      const inside = x >= 0 && x <= w && y >= 0 && y <= h;
      if (!inside && k === 0) return;
      [target.x, target.y, target.on] = [x, y, inside ? 1 : 0];
      wake();
    };
    const onLeave = () => {
      target.on = 0;
      wake();
    };
    bake();
    const ro = new ResizeObserver(bake);
    ro.observe(box);
    const mo = new MutationObserver(bake);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      mo.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, [on, drawing, fit]);

  if (!on) return null;
  return (
    <div
      ref={spotRef}
      className="absolute left-0 top-0 overflow-hidden"
      style={{
        visibility: "hidden",
        willChange: "transform",
        WebkitMaskImage: "radial-gradient(closest-side, #000 75%, transparent)",
        maskImage: "radial-gradient(closest-side, #000 75%, transparent)",
      }}
    >
      <canvas ref={layerRef} className="absolute left-0 top-0 origin-top-left" style={{ willChange: "transform" }} />
    </div>
  );
}

export function HeroScene({
  drawing,
  fit,
  dim,
  glow,
  pace = 1,
  capture,
  carOnly,
}: {
  drawing: CarDrawing;
  fit: Fit;
  dim?: boolean;
  glow?: boolean;
  pace?: number;
  /** dev only: for recording a video, the mesh is drawn on demand and there is no hover */
  capture?: boolean;
  /** dev only, with capture: just the car, on a clear background (no mesh, no shade), for a see-through car video */
  carOnly?: boolean;
}) {
  const id = useId().replace(/:/g, "");
  const { fades, p, done } = useMemo(() => {
    const p = plan(drawing, fit, pace);
    return { fades: edgeFades(drawing, fit), p, done: Math.max(...p.strokes.map((k) => k.d + k.t)) };
  }, [drawing, fit, pace]);
  const edges = fades.length ? `${id}-edges` : undefined;
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {carOnly ? null : capture ? <SeaMeshAt /> : <SeaMesh shade />}
      {/* the recording's mesh has no shade of its own: shade the left of it so the hero text stays readable */}
      {capture && !carOnly && <div className="absolute inset-0 bg-gradient-to-r from-[var(--bg)]/70 via-[var(--bg)]/30 to-transparent" />}
      <svg
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full"
        fill="none"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <defs>
          {fades.length > 0 && <EdgeMask id={id} fades={fades} />}
          <WakeDefs id={id} plan={p} />
          {glow && (
            <filter id={`${id}-lamp`} x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation={GLOW.blur / fit.scale} />
            </filter>
          )}
        </defs>
        <g style={dim ? { opacity: DIM } : undefined}>
          <Car drawing={drawing} fit={fit} plan={p} id={id} edges={edges} />
        </g>
        {glow && drawing.light && (
          <g className="bg-glow" style={vars({ d: done - 0.8 })} mask={edges ? `url(#${edges})` : undefined}>
            <HeadlightGlow id={id} drawing={drawing} fit={fit} />
          </g>
        )}
      </svg>
      {!capture && <HoverGlow drawing={drawing} fit={fit} at={done} />}
    </div>
  );
}
