import type { CSSProperties } from "react";

/** Types and helpers for the hero's car drawing (HeroScene.tsx) and its data files. */

export type Line = [number, number][];

/** where a drawing's photo sits in the 1200 x 700 hero */
export interface Fit {
  x: number;
  y: number;
  scale: number;
  mirror?: boolean;
  /** photo edges that land mid-screen: the drawing fades out toward them */
  fade?: ("left" | "right" | "top" | "bottom")[];
}

/** an ink drawing as shapes, in photo pixels (made by reference/tracing/ink.py) */
export interface CarDrawing {
  frame: { w: number; h: number };
  /** the middle of the headlight */
  center: [number, number];
  /** the headlight's outline */
  light?: Line;
  lines: { ink: Line[]; pink: Line[]; violet: Line[]; blue: Line[]; orange: Line[] };
  hatch: Line[];
  solids: Line[];
}

export const HERO_W = 1200;
export const HERO_H = 700;
export const COLOUR = { ink: "var(--text)", pink: "var(--pink)", violet: "var(--violet)", blue: "var(--accent)", orange: "var(--orange)" };

/** a smooth curve through the points (Catmull-Rom as cubic Beziers) */
export function smooth(pts: Line): string {
  const fmt = (n: number) => n.toFixed(1);
  if (pts.length < 3) return pts.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join("");
  const closed = pts.length > 3 && pts[0][0] === pts[pts.length - 1][0] && pts[0][1] === pts[pts.length - 1][1];
  const p = closed ? pts.slice(0, -1) : pts;
  const n = p.length;
  const at = (i: number) => (closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${fmt(p[0][0])} ${fmt(p[0][1])}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    d += `C${fmt(p1[0] + (p2[0] - p0[0]) / 6)} ${fmt(p1[1] + (p2[1] - p0[1]) / 6)} ${fmt(p2[0] - (p3[0] - p1[0]) / 6)} ${fmt(p2[1] - (p3[1] - p1[1]) / 6)} ${fmt(p2[0])} ${fmt(p2[1])}`;
  }
  return closed ? d + "Z" : d;
}

/** CSS variables for the bg-* animation classes in index.css: seconds, except --to (a plain number) */
export const vars = (o: Record<string, number>) =>
  Object.fromEntries(Object.entries(o).map(([k, v]) => [`--${k}`, k === "to" ? String(v) : `${v.toFixed(2)}s`])) as CSSProperties;

/** a steady pseudo-random 0..1 per index */
export const jitter = (i: number) => (((Math.sin(i * 127.1) * 43758.5453) % 1) + 1) % 1;

/** the transform that places the photo's frame in the hero */
export const placement = (drawing: CarDrawing, fit: Fit) => {
  const s = fit.scale;
  return fit.mirror ? `translate(${fit.x + drawing.frame.w * s} ${fit.y}) scale(${-s} ${s})` : `translate(${fit.x} ${fit.y}) scale(${s})`;
};

/** fades for photo edges that land mid-screen */
export function edgeFades(drawing: CarDrawing, fit: Fit) {
  const FADE = 110;
  const s = fit.scale;
  const box = { left: fit.x, right: fit.x + drawing.frame.w * s, top: fit.y, bottom: fit.y + drawing.frame.h * s };
  return (fit.fade ?? []).map((edge) => {
    const from = box[edge];
    const to = edge === "left" || edge === "top" ? from + FADE : from - FADE;
    return { edge, from, to, horizontal: edge === "left" || edge === "right" };
  });
}
