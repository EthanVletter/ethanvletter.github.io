import { useEffect, useRef } from "react";
import {
  SEA_COLS,
  SEA_H,
  SEA_ROWS,
  SEA_SPACING,
  SEA_W,
  seaLattice,
} from "./hero/seaLattice";

/**
 * The hero's mesh sea, carried on down both side margins of the page, very faint.
 *
 * It is the hero's own mesh (seaLattice.ts), starting just below the line that ends the hero and fading out toward
 * the content. One column of it, the thread, is a little stronger and runs down the left through each section's pink
 * dot (`data-sea-node`): the dot is a point of the mesh, so the thread goes from the point above, through the dot, to
 * the point below. The thread fades out after the last dot.
 *
 * `hover`: lines near the mouse push aside and glow, as in the hero, only where the sea is (never in toward the text).
 *
 * Performance: drawn once as a still picture. It only redraws the patch round the mouse while the mouse moves near it,
 * and round a dot while that dot slides in; nothing runs when nothing changes. Phones have no margins, so they never
 * draw it.
 */

const HERO_LINE = 0.14; // the hero's line strength, for scale
const SIDE_LINE = 0.04; // the sea's strength: barely there
const THREAD_LINE = 0.09; // the thread's strength
const FADE_IN = 160; // px below the hero's line over which the sea fades in
const THREAD_IN = 30; // the thread comes out of the hero's line more quickly
const GLOW = 0.7 / 0.14; // under the mouse a line brightens by the same share as the hero's (0.14 to 0.7)
const REACH = 200; // how far past the margin each canvas runs: the sea fades out a little way in past the thread
const FADE_FROM = 0.5; // the sea starts fading at this share of the margin...
const FADE_TO = 180; // ...and is gone this far past the margin, in toward the middle
const MIN_MARGIN = 56; // narrower margins get no sea
const FOLLOW_MS = 1600; // how long to follow a dot after it comes into view (it slides in)

type Pt = { x: number; y: number };
type Colours = { blue: string; violet: string; pink: string };
interface Vert extends Pt {
  pink: boolean;
  base: number; // line strength here
  vis: number; // 0..1, how much of the sea is here
  dot?: Node; // a section dot sits on this point
}
interface Side {
  ctx: CanvasRenderingContext2D;
  w: number;
  h: number;
  left: number; // canvas x in the page container
  verts: Vert[]; // canvas coordinates
  edges: [number, number, number][]; // two vertices and the line's strength
  around: Map<number, number[]>; // the neighbours of each dot's point
}
interface Node {
  el: HTMLElement;
  pos: Pt; // left canvas coordinates
  opacity: number;
  vi: number; // the point it sits on
}

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

export function SiteSea({ hover = false }: { hover?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const leftRef = useRef<HTMLCanvasElement>(null);
  const rightRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const container = box.current;
    const cl = leftRef.current;
    const cr = rightRef.current;
    if (!container || !cl || !cr) return;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const still = !hover || reduced;

    let sides: Side[] = [];
    let nodes: Node[] = [];
    let colours: Colours = { blue: "", violet: "", pink: "" };
    let top = 0; // the canvases' top, in page coordinates
    let radius = 180;
    let push = 22;
    const cursor = { x: 0, y: 0, on: 0 }; // page coordinates
    const target = { x: 0, y: 0, on: 0 };
    let raf = 0;
    let followUntil = 0;
    let shown = false;

    const readColours = () => {
      const css = getComputedStyle(document.documentElement);
      const get = (n: string) => css.getPropertyValue(n).trim();
      colours = {
        blue: get("--accent"),
        violet: get("--violet"),
        pink: get("--pink"),
      };
    };
    const tint = (g: number) =>
      g > 0.75 ? colours.pink : g > 0.35 ? colours.violet : colours.blue;

    // a point moved by the mouse, with its glow (0..1)
    const shape = (s: Side, p: Vert) => {
      if (cursor.on <= 0 || p.dot) return { x: p.x, y: p.y, g: 0 };
      const ox = p.x + s.left - cursor.x;
      const oy = p.y + top - cursor.y;
      const d = Math.hypot(ox, oy);
      if (d >= radius || d < 0.001) return { x: p.x, y: p.y, g: 0 };
      const f = (1 - d / radius) ** 1.5 * cursor.on;
      return {
        x: p.x + (ox / d) * push * f,
        y: p.y + (oy / d) * push * f,
        g: Math.min(1, f * 1.8),
      };
    };

    // redraw one rectangle of one side (canvas coordinates)
    const draw = (s: Side, rx: number, ry: number, rw: number, rh: number) => {
      const { ctx } = s;
      const pad = push + 2;
      const [x0, y0, x1, y1] = [
        rx - pad,
        ry - pad,
        rx + rw + pad,
        ry + rh + pad,
      ];
      ctx.save();
      ctx.beginPath();
      ctx.rect(rx, ry, rw, rh);
      ctx.clip();
      ctx.clearRect(rx, ry, rw, rh);
      ctx.lineWidth = 1;
      const moved = new Map<number, { x: number; y: number; g: number }>();
      const get = (i: number) => {
        let v = moved.get(i);
        if (!v) moved.set(i, (v = shape(s, s.verts[i])));
        return v;
      };
      for (const [a, b, base] of s.edges) {
        const A = s.verts[a];
        const B = s.verts[b];
        if (
          Math.max(A.x, B.x) < x0 ||
          Math.min(A.x, B.x) > x1 ||
          Math.max(A.y, B.y) < y0 ||
          Math.min(A.y, B.y) > y1
        )
          continue;
        // a line into a dot shows as the dot does (it slides in)
        const shown = (A.dot?.opacity ?? 1) * (B.dot?.opacity ?? 1);
        if (base * shown < 0.003) continue;
        const p = get(a);
        const q = get(b);
        const g = (p.g + q.g) / 2;
        ctx.globalAlpha = base * (1 + (GLOW - 1) * g) * shown;
        ctx.strokeStyle = tint(g);
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(q.x, q.y);
        ctx.stroke();
      }
      s.verts.forEach((v, i) => {
        if (v.dot || v.x < x0 || v.x > x1 || v.y < y0 || v.y > y1) return;
        const p = get(i);
        // the hero's dots: 0.35 (0.75 for the pink ones) where its lines are 0.14
        const alpha = (v.pink ? 0.75 : 0.35 + 0.6 * p.g) * (v.base / HERO_LINE);
        if (alpha < 0.004) return;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = v.pink ? colours.pink : tint(p.g);
        const r = v.pink ? 2 : 1.3 + p.g * 1.2;
        ctx.fillRect(p.x - r, p.y - r, r * 2, r * 2);
      });
      ctx.restore();
    };
    const drawAll = () => sides.forEach((s) => draw(s, 0, 0, s.w, s.h));

    // a section dot (left canvas coordinates) and how visible it is
    const measure = (el: HTMLElement) => {
      const r = el.getBoundingClientRect();
      let opacity = 1;
      for (
        let e: HTMLElement | null = el;
        e && e !== document.body;
        e = e.parentElement
      )
        opacity *= parseFloat(getComputedStyle(e).opacity) || 0;
      return {
        pos: {
          x: r.left + r.width / 2,
          y: r.top + r.height / 2 + window.scrollY - top,
        },
        opacity,
      };
    };

    const build = () => {
      const c = container.getBoundingClientRect();
      const width = container.clientWidth;
      const height = container.clientHeight;
      const margin = (width - Math.min(width, 64 * 16)) / 2; // either side of the 64rem content column
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      sides = [];
      nodes = [];
      io.disconnect();
      for (const k of [cl, cr]) k.style.display = "none";
      if (margin < MIN_MARGIN) return;

      // the hero's mesh, carried on (it covers the hero); without a hero, the same mesh from the top of the page. The
      // hero's background box is measured, not its canvas: it is the same rectangle, but it is there from the first
      // render, while the canvas is added a moment later
      const heroCanvas = document.querySelector<HTMLElement>(
        "[data-sea-start] .hero-bg",
      );
      const hr = heroCanvas?.getBoundingClientRect();
      const hw = hr?.width ?? width;
      const hh = hr?.height ?? 0;
      const s = Math.max(hw / SEA_W, hh / SEA_H);
      const ox = (hr ? hr.left - c.left : 0) + (hw - SEA_W * s) / 2;
      const oy = hr ? hr.top - c.top + (hh - SEA_H * s) / 2 : -SEA_SPACING * s;
      const start = hr ? hr.bottom - c.top : 0; // the sea begins below the hero's line
      radius = 150 * s;
      push = 9 * s;
      top = c.top + window.scrollY + start;
      const extra = Math.max(
        0,
        Math.ceil((height - oy) / (SEA_SPACING * s)) + 3 - SEA_ROWS,
      );
      const lattice = seaLattice(extra);
      const page = lattice.verts.map((v) => ({
        x: ox + v.x * s,
        y: oy + v.y * s,
        pink: v.pink,
      }));

      // the section dots, and the thread: the column of the mesh nearest to them
      const dotEls = [
        ...document.querySelectorAll<HTMLElement>("[data-sea-node]"),
      ];
      // the dots sit 24px in from the content's left edge (they may still be sliding in, so not measured)
      const aim = margin + 27;
      const colX = (col: number) => ox + (col - 1) * SEA_SPACING * s;
      let thread = 0;
      for (let col = 0; col < SEA_COLS; col++)
        if (Math.abs(colX(col) - aim) < Math.abs(colX(thread) - aim))
          thread = col;
      const dotYs = dotEls.map((el) => {
        const r = el.getBoundingClientRect();
        return r.top + r.height / 2 - c.top;
      });
      const end = (dotYs.length ? Math.max(...dotYs) : start) + 160;

      const w = Math.round(Math.min(width / 2, margin + REACH));
      const h = Math.max(0, height - start);
      [cl, cr].forEach((canvas, k) => {
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        const left = k ? width - w : 0;
        canvas.style.display = "block";
        canvas.style.top = `${start}px`;
        canvas.style.width = `${w}px`;
        canvas.style.height = `${h}px`;
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        // this side's points: the sea is full at the page edge, gone by the content, and fades in below the hero
        const index = new Map<number, number>();
        const verts: Vert[] = [];
        const keep = (i: number) => {
          let j = index.get(i);
          if (j !== undefined) return j;
          const v = page[i];
          const d = k ? width - v.x : v.x;
          const y = v.y - start;
          // one fade only: from the screen edge in toward the middle
          const vis =
            (1 - smooth(margin * FADE_FROM, margin + FADE_TO, d)) *
            smooth(0, FADE_IN, y);
          j =
            verts.push({
              x: v.x - left,
              y,
              pink: v.pink,
              base: SIDE_LINE * vis,
              vis,
            }) - 1;
          index.set(i, j);
          return j;
        };
        const edges: Side["edges"] = [];
        const onThread: number[] = []; // the thread's points
        for (const [a, b] of lattice.edges) {
          const A = page[a];
          const B = page[b];
          if (Math.max(A.y, B.y) < start) continue; // inside the hero
          if (
            Math.max(A.x, B.x) < left - 4 ||
            Math.min(A.x, B.x) > left + w + 4
          )
            continue;
          const [ja, jb] = [keep(a), keep(b)];
          let base = (verts[ja].base + verts[jb].base) / 2;
          if (!k && a % SEA_COLS === thread && b % SEA_COLS === thread) {
            const y = (A.y + B.y) / 2;
            base =
              THREAD_LINE *
              smooth(start, start + THREAD_IN, y) *
              (1 - smooth(end - 120, end + 220, y));
            onThread.push(ja, jb);
          }
          edges.push([ja, jb, base]);
        }
        const around = new Map<number, number[]>();
        sides.push({ ctx, w, h, left, verts, edges, around });

        // each dot takes the place of the thread's point nearest to it
        if (k) return;
        const free = [...new Set(onThread)];
        nodes = dotEls.map((el) => {
          const m = measure(el);
          const vi = free
            .filter((i) => verts[i].y > 0 && !verts[i].dot)
            .sort(
              (a, b) =>
                Math.abs(verts[a].y - m.pos.y) - Math.abs(verts[b].y - m.pos.y),
            )[0];
          const n: Node = { el, ...m, vi: vi ?? -1 };
          if (vi === undefined) return n;
          Object.assign(verts[vi], n.pos, { dot: n, pink: false });
          around.set(
            vi,
            edges.flatMap(([a, b]) => (a === vi ? [b] : b === vi ? [a] : [])),
          );
          io.observe(el);
          return n;
        });
      });
      drawAll();

      // the first time, fade in as the hero's mesh finishes building
      if (!shown) {
        shown = true;
        for (const k of [cl, cr]) {
          k.style.opacity = "0";
          k.style.transition = reduced ? "" : "opacity 1.2s ease 1.2s";
          requestAnimationFrame(() =>
            requestAnimationFrame(() => (k.style.opacity = "1")),
          );
        }
      }
    };

    // redraw round the dots that moved since the last frame (they slide in)
    const followNodes = () => {
      const s = sides[0];
      if (!s) return;
      for (const n of nodes) {
        if (n.vi < 0) continue;
        const was = { ...n.pos };
        const wasOpacity = n.opacity;
        Object.assign(n, measure(n.el));
        if (
          Math.abs(was.x - n.pos.x) < 0.5 &&
          Math.abs(was.y - n.pos.y) < 0.5 &&
          Math.abs(wasOpacity - n.opacity) < 0.01
        )
          continue;
        Object.assign(s.verts[n.vi], n.pos);
        const near = s.around.get(n.vi) ?? [];
        const xs = [was.x, n.pos.x, ...near.map((i) => s.verts[i].x)];
        const ys = [was.y, n.pos.y, ...near.map((i) => s.verts[i].y)];
        const pad = push + 4;
        const x = Math.min(...xs) - pad;
        const y = Math.min(...ys) - pad;
        draw(s, x, y, Math.max(...xs) - x + pad, Math.max(...ys) - y + pad);
      }
    };

    // one frame: ease the mouse in or out, redraw only round it, and follow moving dots; stops when nothing changes
    const frame = (now: number) => {
      raf = 0;
      const before = { ...cursor };
      // the hero's easing: the push follows the mouse a little behind, and comes and goes slowly
      cursor.x += (target.x - cursor.x) * 0.4;
      cursor.y += (target.y - cursor.y) * 0.4;
      cursor.on += (target.on - cursor.on) * 0.08;
      if (
        Math.abs(target.x - cursor.x) < 0.3 &&
        Math.abs(target.y - cursor.y) < 0.3
      )
        [cursor.x, cursor.y] = [target.x, target.y];
      if (Math.abs(target.on - cursor.on) < 0.002) cursor.on = target.on;
      const changed =
        before.x !== cursor.x ||
        before.y !== cursor.y ||
        before.on !== cursor.on;
      if (changed)
        for (const s of sides) {
          const r = radius + push + 4;
          const xs = [before.x, cursor.x].map((x) => x - s.left);
          const ys = [before.y, cursor.y].map((y) => y - top);
          const x = Math.min(...xs) - r;
          const y = Math.min(...ys) - r;
          const w = Math.max(...xs) + r - x;
          const h = Math.max(...ys) + r - y;
          if (x > s.w || x + w < 0 || y > s.h || y + h < 0) continue;
          draw(s, x, y, w, h);
        }
      const following = now < followUntil;
      if (following) followNodes();
      if (changed || following || cursor.on !== target.on)
        raf = requestAnimationFrame(frame);
    };
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !sides.length) return;
      target.x = e.clientX;
      target.y = e.clientY + window.scrollY;
      if (cursor.on === 0) [cursor.x, cursor.y] = [target.x, target.y];
      target.on = 1;
      wake();
    };
    const onLeave = () => {
      target.on = 0;
      wake();
    };
    // a dot coming into view slides in, so follow it for a moment
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        followUntil = performance.now() + FOLLOW_MS;
        wake();
      }
    });

    readColours();
    build();
    const ro = new ResizeObserver(() => build());
    ro.observe(container);
    const mo = new MutationObserver(() => {
      readColours();
      drawAll();
    });
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    if (!still) {
      window.addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
    }
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      mo.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [hover]);

  return (
    <div
      ref={box}
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
    >
      <canvas ref={leftRef} className="absolute left-0 hidden" />
      <canvas ref={rightRef} className="absolute right-0 hidden" />
    </div>
  );
}
