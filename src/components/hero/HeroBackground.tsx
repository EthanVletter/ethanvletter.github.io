import { HeroCar } from "./HeroCar";
import { useHeroReady } from "../../hooks/useHeroReady";
import { SeaMesh } from "./SeaMesh";

/**
 * The home page hero's background: the live mesh sea (lines near the mouse push aside and glow), with the text's shade
 * drawn into it, and the red McLaren headlight drawing on top as a see-through video. Both are in the pre-rendered
 * HTML, so the video starts loading with the page.
 */
export function HeroBackground() {
  // the mesh builds in once the loading screen hands over, so its build is seen
  const ready = useHeroReady();
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {ready && <SeaMesh shade />}
      <HeroCar />
    </div>
  );
}
