import { useEffect, useState } from "react";
import darkLarge from "./media/car-dark-large.webm";
import darkSmall from "./media/car-dark-small.webm";
import lightLarge from "./media/car-light-large.webm";
import lightSmall from "./media/car-light-small.webm";

/**
 * The hero's car: a see-through video of the ink drawing growing in (recorded from HeroScene.tsx through the dev page
 * /dev/hero-capture), played once over the live mesh. It rests on its last frame. Playing a video costs the page
 * nothing while the app's script starts, so the drawing stays smooth where the live SVG drawing used to stutter.
 *
 * Made to play as smoothly as it can:
 *   - trimmed to the car's box (`.hero-car-frame` in index.css places it where it sits in the full hero picture), so
 *     the browser decodes about half the pixels, and in two sizes: the small one for screens up to about 1440 px wide
 *   - the whole file is downloaded before it plays, so it never pauses mid-drawing on a slow connection
 *   - it starts only once the page has finished starting up (load, then the browser's first idle moment), so the
 *     drawing never shares the busy first second or two
 *
 * With the loading screen (HeroLoader.tsx) it also says when the page is ready: it sets
 * <html data-hero="ready"> (and fires "hero-ready") when the car is about to play, or when it falls back to the picture.
 * While the loader shows, it waits at least 1 s so the headlight sketch is down first.
 *
 * The pre-rendered HTML carries the video and a small script that picks the file for the theme and screen in use, so
 * it starts downloading while the page is still being read. Only that one file is downloaded.
 *
 * The finished car as a picture (`.hero-car-still` in index.css) is shown instead:
 *   - after a theme switch (the other theme's picture)
 *   - with reduced motion (no fade)
 *   - on Safari and every iPhone or iPad browser (all WebKit): WebKit cannot play see-through WebM, so it fades in
 *   - if the video fails, the browser refuses to play it, or it is not downloaded within 4 s
 */

const files = { dark: [darkSmall, darkLarge], light: [lightSmall, lightLarge] };
const ID = "hero-car";

// the pre-rendered home page is also sent for every other address, and cleared there (scripts/prerender.mjs): only
// the home page plays the video
const pick = `(function(){var w=document.getElementById("${ID}");if(!w||w.dataset.mode||location.pathname!=="/")return;var v=w.querySelector("video");
var h=document.documentElement;var loading=h.dataset.hero==="loading";
var ready=function(){if(h.dataset.hero==="ready")return;h.dataset.hero="ready";dispatchEvent(new Event("hero-ready"))};
var still=function(){w.dataset.mode="still";ready()};var ua=navigator.userAgent;
var settled=new Promise(function(res){var go=function(){requestAnimationFrame(function(){requestAnimationFrame(function(){"requestIdleCallback" in window?requestIdleCallback(function(){res()},{timeout:1500}):setTimeout(res,200)})})};document.readyState==="complete"?go():addEventListener("load",go,{once:true})});
var drawn=new Promise(function(res){setTimeout(res,loading?1000:0)});
if(!loading)ready();
if(matchMedia("(prefers-reduced-motion: reduce)").matches){still();return}
if(/AppleWebKit/.test(ua)&&!/Chrome|Chromium|Edg|OPR|Android/.test(ua)){loading?Promise.all([settled,drawn]).then(still):still();return}
var set=${JSON.stringify(files)}[h.classList.contains("dark")?"dark":"light"];
var r=w.getBoundingClientRect();var need=Math.max(r.width/1200,r.height/700)*Math.min(window.devicePixelRatio||1,2);
var src=need<=1.25?set[0]:set[1];
w.dataset.mode="video";v.muted=true;v.onerror=still;var started=false;
var fetched=fetch(src).then(function(x){if(!x.ok)throw 0;return x.blob()}).then(function(b){v.src=URL.createObjectURL(b)});
var late=setTimeout(function(){if(!started)still()},4000);
Promise.all([fetched,settled,drawn]).then(function(){if(w.dataset.mode!=="video")return;clearTimeout(late);started=true;ready();setTimeout(function(){var p=v.play();if(p)p.catch(still)},loading?150:0)},still);
})()`;

export function HeroCar() {
  const [switched, setSwitched] = useState(false);
  useEffect(() => {
    // the page was built by the app (it was reached by a link, not loaded), so the inline script never ran: run it now
    new Function(pick)();
    const mo = new MutationObserver(() => setSwitched(true));
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => mo.disconnect();
  }, []);
  if (switched) return <div className="hero-car-still absolute inset-0" />;
  return (
    <div id={ID} className="hero-car absolute inset-0">
      <div className="hero-car-cover">
        <div className="hero-car-frame">
          <video playsInline muted preload="none" />
        </div>
      </div>
      <div className="hero-car-still absolute inset-0" />
      <script dangerouslySetInnerHTML={{ __html: pick }} />
    </div>
  );
}
