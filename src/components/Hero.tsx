import { ArrowRight, Download } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { profile } from "../content/profile";
import { HeroBackground } from "./hero/HeroBackground";
import { HeroLoader } from "./hero/HeroLoader";
import { useHeroReady } from "../hooks/useHeroReady";
import { ScrambleText } from "./ScrambleText";


// Sequence: panels sweep in, label and headline build, then everything else slides in from the left
const T = { label: 500, headline: 800, rest: 1.5 };

export function Hero() {
  const { hero: text, focus, contactLabel } = profile;
  const reduce = useReducedMotion();
  // everything waits for the loading screen to hand over (at once when there is none)
  const ready = useHeroReady();
  const facts = [["Based in", profile.location], ...(focus ? [[focus.label, focus.value]] : [])];
  const slide = (delay: number) => ({
    initial: reduce ? false : { opacity: 0, x: -56 },
    animate: ready ? { opacity: 1, x: 0 } : undefined,
    transition: { duration: 0.6, delay, ease: [0.2, 0.8, 0.2, 1] as const },
  });

  return (
    <section data-sea-start className="relative bg-[var(--bg)]">
      {/* the background fades out into the line that ends the hero; the side sea (SiteSea) starts below it */}
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-px bg-[var(--border)]" />
      <div className="hero-bg absolute inset-0">
        <HeroBackground />
      </div>
      <HeroLoader />
      <div className="text-halo relative mx-auto flex min-h-[calc(100svh-4rem)] max-w-5xl flex-col justify-between px-4 pb-8 pt-10 sm:px-6 sm:pb-20 sm:pt-20">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-[var(--muted)]">
            <ScrambleText
              text={text.label}
              delay={T.label}
              duration={850}
              paused={!ready}
            />
          </p>

          <h1 className="mt-6 max-w-4xl text-balance font-serif text-[2.75rem] font-medium leading-[1.05] tracking-tight sm:mt-8 sm:text-7xl">
            <ScrambleText
              text={text.headline}
              delay={T.headline}
              duration={1250}
              paused={!ready}
            />
          </h1>

          {text.subline && (
            <motion.p
              {...slide(T.rest)}
              className="mt-6 max-w-xl text-lg text-[var(--muted)] sm:mt-8"
            >
              {text.subline}
            </motion.p>
          )}

          <div className="mt-8 flex flex-wrap items-center gap-3 sm:mt-10">
            {/* each button slides in on its own wrapper, so the slide never fights the button's hover and press */}
            <motion.div {...slide(T.rest + 0.1)}>
              <a href="#contact" className="btn btn-primary">
                {contactLabel} <ArrowRight size={16} />
              </a>
            </motion.div>
            <motion.div {...slide(T.rest + 0.2)}>
              <a href="#projects" className="btn btn-ghost">
                View my work
              </a>
            </motion.div>
            <motion.div {...slide(T.rest + 0.3)}>
              <a href={profile.resume} download className="btn btn-ghost">
                <Download size={16} /> Download resume
              </a>
            </motion.div>
          </div>
        </div>

        <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-[var(--border)] pt-6 sm:mt-20 sm:grid-cols-3 sm:gap-6">
          {facts.map(([k, v], i) => (
            <motion.div key={k} {...slide(T.rest + 0.4 + i * 0.1)}>
              <dt className="font-mono text-xs uppercase tracking-widest text-[var(--muted)]">
                {k}
              </dt>
              <dd className="mt-1 flex items-center gap-2">
                {v}
              </dd>
            </motion.div>
          ))}
        </dl>
      </div>
    </section>
  );
}
