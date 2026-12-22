import { useEffect, useState } from "react";

/** true once the loading screen (components/hero/HeroLoader.tsx) has handed over (straight away when there is none) */
export function useHeroReady() {
  // false on the server and for the first client render, so hydration matches
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (ready) return;
    const on = () => setReady(true);
    if (document.documentElement.dataset.hero !== "loading") on();
    window.addEventListener("hero-ready", on);
    // the same give-up time as the loader's CSS timer
    const t = setTimeout(on, 7000);
    return () => {
      window.removeEventListener("hero-ready", on);
      clearTimeout(t);
    };
  }, [ready]);
  return ready;
}


