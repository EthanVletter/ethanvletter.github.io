# v3 — refreshed portfolio draft

A refined, self-contained rebuild of the portfolio site. Nothing in the live
site (`/index.html`, `/css`, `/js`, `/html`) was touched — this folder is
independent and safe to preview, tweak, or discard.

## Previewing locally

The JS is loaded as ES modules (`<script type="module">`), which browsers
block from `file://` URLs. Serve the **project root** with any static server
and open `/v3/`:

```bash
# from the project root (ethanvletter.github.io/)
python -m http.server 8765
# then visit http://localhost:8765/v3/
```

(Root-relative image paths like `/images/...` also depend on being served
from the project root, matching how the live site already resolves its
favicon.)

## What changed vs. the live site

- **Content/behavior split from markup.** `js/data.js` holds all copy
  (nav, hero, about paragraphs, skills, projects, contact links) as plain
  data. `js/main.js` renders the list-like sections from that data and owns
  all behavior. This is what makes the React migration (see
  `../REACT_MIGRATION.md`) mostly mechanical — the data and the render logic
  are already separated.
- **Actually responsive.** The live site has zero media queries, so the nav
  breaks on any phone-width screen. v3 adds a real breakpoint with a
  hamburger menu, and the about-me grid, flip cards, and contact cards all
  reflow at narrow widths.
- **Fixed-nav anchor offset.** Sections now have `scroll-margin-top` so
  clicking a nav link doesn't tuck the heading under the fixed nav bar.
- **Cleaned-up animations:**
  - The three near-duplicate hero background keyframes were consolidated
    into one reusable animation.
  - The hero text fade-in was actually broken on the live site (`opacity: 0`
    with the reveal animation commented out) — it now properly fades/slides
    in on load, staggered per line.
  - The name highlight has a slow animated gradient instead of a static one.
  - The old scroll-reveal system hardcoded `translateX(-100%)` for every
    revealed element regardless of where it sat on the page. It's now a
    small direction-aware system (`data-reveal="up|left|right|scale"`) with
    automatic index-based stagger, and it un-observes elements once shown
    (cheaper) instead of leaving every observer running forever.
  - Full `prefers-reduced-motion` support — previously only transitions were
    disabled, not keyframe animations.
- **Accessibility touches:** keyboard-flippable project cards (Enter/Space,
  `aria-pressed`), a skip-to-content link, visible focus states, and
  active-section highlighting in the nav.
- **Trimmed dead CSS**: unused light-theme/neutral-gray custom properties,
  duplicate overridden declarations, and commented-out markup are gone.

## Known limitation of this draft

The CV button and any other content depending on `../EthanVletter CV.pdf`
assumes v3 stays one level below the project root. If this folder is later
promoted to replace the live `index.html`, update that relative path
accordingly.
