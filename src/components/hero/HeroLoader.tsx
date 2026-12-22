import { useEffect, useState } from "react";
import { COLOUR, placement, smooth, vars, type Line } from "./drawing";
import { useHeroReady } from "../../hooks/useHeroReady";
import { DRAWING, FIT } from "./redHeadlight";

/**
 * The loading screen on every load of the home page. It covers the hero while the app starts (the
 * busy first second or two), sketching the car's headlight exactly where the car will draw it. The sketch then pulses
 * until the page is ready.
 *
 * Then it hands over to the car: the background clears at once and the sketch stays a moment, fading
 * out as the car's video draws over it.
 *
 * How it is switched on (CSS in index.css, "The loading screen"):
 *   - index.html marks <html data-loader data-hero="loading"> before the page is drawn, on every load of "/", without
 *     reduced motion. Without that mark the loader is never shown.
 *   - HeroCar's script sets data-hero="ready" once the page has settled and the car can play (and the sketch has had
 *     time to draw), or when it gives up on the video. A CSS timer hides the loader after 7 s whatever happens.
 *   - The hero's text and mesh wait for it (useHeroReady).
 */

// the headlight's outline and the coloured lines inside it, in the drawing's own units
function inside([x, y]: [number, number], poly: Line) {
  let hit = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}
const middle = (pts: Line): [number, number] => {
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  return [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
};
const light = DRAWING.light ?? [];
const [cx, cy] = DRAWING.center;
const grown = light.map(([x, y]) => [cx + (x - cx) * 1.15, cy + (y - cy) * 1.15] as [number, number]);
const inner = (["pink", "violet", "blue"] as const).flatMap((c) =>
  DRAWING.lines[c].filter((l) => inside(middle(l), grown)).map((pts) => ({ pts, colour: c })),
);
const px = (n: number) => n / FIT.scale;

export function HeroLoader() {
  // gone from the page once the hand-off has finished
  const [gone, setGone] = useState(false);
  const ready = useHeroReady();
  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => setGone(true), 1300);
    return () => clearTimeout(t);
  }, [ready]);
  if (gone) return null;

  return (
    <div aria-hidden className="hero-loader pointer-events-none absolute inset-0 z-10">
      <div className="hero-loader-bg absolute inset-0" />
      <div className="hero-loader-art absolute inset-0">
        <svg
          viewBox="0 0 1200 700"
          preserveAspectRatio="xMidYMid slice"
          className="hero-loader-pulse absolute inset-0 h-full w-full"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <g transform={placement(DRAWING, FIT)}>
            <path d={smooth(light)} stroke="var(--text)" strokeOpacity={0.85} strokeWidth={px(1.4)} pathLength={1} className="bg-draw" style={vars({ d: 0.05, t: 0.6 })} />
            {inner.map((l, i) => (
              <path
                key={i}
                d={smooth(l.pts)}
                stroke={COLOUR[l.colour]}
                strokeOpacity={0.95}
                strokeWidth={px(1.5)}
                pathLength={1}
                className="bg-draw"
                style={vars({ d: 0.35 + (i % 12) * 0.03, t: 0.4 })}
              />
            ))}
          </g>
        </svg>
      </div>
    </div>
  );
}
