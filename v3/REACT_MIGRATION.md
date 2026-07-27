# Migrating this site to React — step by step

This is a documentation-only guide. It doesn't change any existing files;
it describes how to turn the `v3/` draft (plain HTML/CSS/JS) into a React
app, step by step, whenever you're ready to do that separately.

`v3/` was deliberately structured to make this mechanical:
`v3/js/data.js` already holds all content as plain data, and `v3/js/main.js`
already separates "render this list" logic from "wire up this behavior"
logic. Most of the work below is moving those two files' logic into
components rather than rewriting it.

---

## 1. Scaffold the project

Use [Vite](https://vitejs.dev) — it's the fastest way to get a React app
building today, with no config needed for a static-hosted site like this one.

```bash
npm create vite@latest ethanvletter-react -- --template react
cd ethanvletter-react
npm install
npm run dev
```

This gives you `src/main.jsx`, `src/App.jsx`, and a `public/` folder for
static assets.

## 2. Move static assets

- Copy the project's `images/` folder into `public/images/` in the new
  project. Anything in `public/` is served as-is at the same path, so
  `/images/logos/github.png` keeps working unchanged.
- Copy `EthanVletter CV.pdf` into `public/`.
- Copy `CNAME` into `public/CNAME` — Vite copies everything in `public/`
  into `dist/` untouched, so this is how the custom domain
  (`ethanvletter.co.za`) survives the move to a build step.

## 3. Port the content data

Copy `v3/js/data.js` into `src/data.js` almost as-is. It's already plain
JS objects/arrays with no DOM code in it, so nothing needs to change beyond
maybe splitting it into `src/data/projects.js`, `src/data/contact.js`, etc.
if it grows.

## 4. Break the page into components

Map each `v3/index.html` section to a component. This is a 1:1 rename, not
a redesign:

| v3 section | Component |
|---|---|
| `<nav>` | `src/components/Nav.jsx` |
| `<header>` (hero) | `src/components/Hero.jsx` |
| `#aboutme` | `src/components/About.jsx` |
| `#projects` | `src/components/Projects.jsx` + `src/components/ProjectCard.jsx` |
| `#contactinfo` | `src/components/Contact.jsx` |
| `<footer>` | `src/components/Footer.jsx` |

`App.jsx` becomes:

```jsx
import Nav from "./components/Nav";
import Hero from "./components/Hero";
import About from "./components/About";
import Projects from "./components/Projects";
import Contact from "./components/Contact";
import Footer from "./components/Footer";

export default function App() {
  return (
    <>
      <Nav />
      <Hero />
      <main id="main-content">
        <About />
        <Projects />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
```

### Where `main.js`'s manual rendering becomes `.map()`

`v3/js/main.js`'s `renderProjects()` builds a template string by hand-joining
an array. In React, `ProjectCard` becomes a real component and `Projects`
just maps over the data:

```jsx
// src/components/ProjectCard.jsx
import { useState } from "react";

export default function ProjectCard({ project }) {
  const [flipped, setFlipped] = useState(false);
  const flip = () => setFlipped((f) => !f);

  return (
    <div
      className={`flip-card${flipped ? " flipped" : ""}`}
      tabIndex={0}
      role="button"
      aria-pressed={flipped}
      aria-label={`${project.title}, click or press enter to flip`}
      onClick={flip}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), flip())}
    >
      <div className="flip-card-inner">
        <div className="flip-card-front">
          <img className="flip-card-image" src={project.image} alt={project.title} loading="lazy" />
          <div className="title">{project.title}</div>
          <p>Click me!</p>
        </div>
        <div className="flip-card-back">
          <div className="title">{project.title}</div>
          <p>{project.description}</p>
          <p className="flip-card-tags">{project.tags}</p>
        </div>
      </div>
    </div>
  );
}
```

```jsx
// src/components/Projects.jsx
import { projects } from "../data";
import ProjectCard from "./ProjectCard";

export default function Projects() {
  return (
    <section id="projects">
      <div className="subheading-card">
        <p className="subheading-card-text">PROJECTS</p>
      </div>
      <div className="flip-card-container">
        {projects.map((p) => (
          <ProjectCard key={p.title} project={p} />
        ))}
      </div>
    </section>
  );
}
```

The flip-card's `classList.toggle("flipped")` becomes a `useState` boolean.
Same idea for the mobile nav's open/close toggle in `Nav.jsx`.

## 5. Convert the scroll-reveal system into a hook

`v3/js/main.js`'s `initRevealAnimation()` (one `IntersectionObserver`
watching every `.reveal` element) becomes a small reusable hook that any
component can call on a ref:

```jsx
// src/hooks/useReveal.js
import { useEffect, useRef, useState } from "react";

export function useReveal({ threshold = 0.15 } = {}) {
  const ref = useRef(null);
  const [inView, setInView] = useState(
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );

  useEffect(() => {
    if (inView || !ref.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold }
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [inView, threshold]);

  return [ref, inView];
}
```

Usage in any component:

```jsx
const [ref, inView] = useReveal();
<p ref={ref} className={`reveal ${inView ? "in-view" : ""}`} data-reveal="up">
```

The active-nav-highlight observer in `main.js` becomes the same pattern,
just watching `<section>` refs instead and lifting the "active id" into
either a small context or a single hook used by `Nav.jsx`.

## 6. Bring the CSS over

Simplest path: copy `v3/css/style.css` into `src/index.css` unchanged and
import it once in `src/main.jsx`. Global CSS with the class names components
already reference (`.flip-card`, `.reveal`, etc.) works immediately with
zero rewriting.

Once things are working, consider (not required for a first pass):
- Splitting `style.css` into per-component CSS Modules
  (`ProjectCard.module.css`) if the global namespace starts colliding.
- Only do this after the port is working — don't combine "move to React"
  and "restructure the CSS" into one step.

## 7. Routing

The current site is a single page navigated via anchor links
(`#aboutme`, `#projects`, ...). That doesn't need React Router. Only reach
for `react-router-dom` if you introduce genuinely separate pages later
(e.g. a dedicated project detail page per card). Anchor scrolling still
works the same way in React — plain `<a href="#projects">` elements.

## 8. Build and deploy to GitHub Pages

```bash
npm run build   # outputs to dist/
```

Two common options for the existing GitHub Pages + custom-domain (CNAME)
setup:

**Option A — `gh-pages` npm package (simplest, matches current manual flow):**

```bash
npm install --save-dev gh-pages
```

Add to `package.json`:

```json
"scripts": {
  "deploy": "npm run build && gh-pages -d dist"
}
```

`npm run deploy` pushes `dist/` (including the copied `CNAME`) to the
`gh-pages` branch.

**Option B — GitHub Actions (deploys on every push to main):**

Add `.github/workflows/deploy.yml` that runs `npm ci && npm run build`,
then uses `actions/deploy-pages` to publish `dist/`. This is the better
long-term option if you want deploys to happen automatically instead of
manually — worth setting up once the manual flow above is confirmed working.

Either way, double check after the first deploy that `ethanvletter.co.za`
still resolves correctly (the `CNAME` file must land at the root of the
published branch, which `public/CNAME` → `dist/CNAME` guarantees).

---

## Suggested order of work

1. Scaffold + copy assets (steps 1–2) — get a blank Vite app deployed once,
   before porting any real content, so the deploy pipeline is proven early.
2. Port `data.js` and build static (non-interactive) versions of each
   component using it (steps 3–4).
3. Add the flip-card and mobile-nav state (still step 4).
4. Add the `useReveal` hook and active-nav-highlight hook (step 5).
5. Bring over the CSS (step 6).
6. Redeploy and compare side-by-side with `v3/` in a browser.
