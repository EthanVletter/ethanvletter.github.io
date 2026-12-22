import { HeroScene } from "../components/hero/HeroScene";
import { DRAWING, FIT } from "../components/hero/redHeadlight";

/**
 * DEV ONLY: the hero background alone, 1200 x 700, held still so a script can record it frame by frame into the
 * hero car video (src/components/hero/media, see HeroCar.tsx). window.__seek(t) shows the moment t seconds into the intro. With ?car in the
 * address only the car is drawn, on a clear background, for the see-through car video.
 */
export default function HeroCapture() {
  const seek = (t: number) => {
    for (const a of document.getAnimations()) {
      a.pause();
      a.currentTime = t * 1000;
    }
    (window as unknown as { __seekMesh?: (t: number) => void }).__seekMesh?.(t);
    // headless Edge only draws a frame when something on the page changes: nudge one invisible pixel so it always does
    const nudge = document.getElementById("capture-nudge");
    if (nudge) nudge.style.opacity = nudge.style.opacity === "0.01" ? "0.02" : "0.01";
  };
  (window as unknown as { __seek: typeof seek }).__seek = seek;
  const carOnly = typeof window !== "undefined" && new URLSearchParams(window.location.search).has("car");
  return (
    <div className={`hero-capture fixed left-0 top-0 z-[100] h-[700px] w-[1200px] overflow-hidden ${carOnly ? "" : "bg-[var(--bg)]"}`}>
      <HeroScene drawing={DRAWING} fit={FIT} dim glow capture carOnly={carOnly} />
      <div id="capture-nudge" className="absolute bottom-0 right-0 h-px w-px bg-black" style={{ opacity: 0.01 }} />
    </div>
  );
}
