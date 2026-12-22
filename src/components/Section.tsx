import { motion, useReducedMotion } from 'motion/react'
import type { ReactNode } from 'react'
import { Reveal } from './Reveal'
import { ScrambleText } from './ScrambleText'

export function Section({ id, eyebrow, title, children }: { id: string; eyebrow: string; title: string; children: ReactNode }) {
  const reduce = useReducedMotion()
  return (
    <section id={id} className="relative">
      {/* divider line draws in from the left, then the label and title follow */}
      <motion.div
        aria-hidden
        className="absolute inset-x-0 top-0 h-px origin-left bg-[var(--border)]"
        initial={reduce ? false : { scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, margin: '-40px' }}
        transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
      />
      <div className="mx-auto grid w-full max-w-5xl gap-8 px-4 py-20 sm:px-6 sm:py-28 md:grid-cols-12">
        <Reveal className="md:col-span-3" delay={0.05}>
          <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[var(--muted)]">
            <span data-sea-node className="h-1.5 w-1.5 shrink-0 bg-pink" />
            {eyebrow}
          </p>
        </Reveal>
        <div className="md:col-span-9">
          <Reveal delay={0.1}>
            <h2 className="font-serif text-3xl font-medium tracking-tight sm:text-5xl">
              <ScrambleText text={title} trigger="view" delay={100} duration={600} />
            </h2>
          </Reveal>
          <div className="mt-12">{children}</div>
        </div>
      </div>
    </section>
  )
}
