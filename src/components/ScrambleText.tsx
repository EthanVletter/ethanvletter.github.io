import { useInView, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'

const LOWER = 'abcdefghijklmnopqrstuvwxyz'
const FRAME_MS = 45
const isLetter = (ch: string) => /[a-z]/i.test(ch)
const matchCase = (l: string, like: string) => (like === like.toUpperCase() ? l.toUpperCase() : l)

// 'random': deterministic pseudo-random letter that changes every frame
const randomLetter = (i: number, tick: number, like: string) => matchCase(LOWER[(i * 7 + tick * 13 + ((i * tick) % 5)) % LOWER.length], like)

// 'alphabet': each letter rolls forward through the alphabet into its real letter, like a split-flap display
const ROLL_STEPS = 6 // letters each character rolls through before it lands
const ROLL_AHEAD = 4 // how many characters ahead of the lock point a character starts rolling
const rollingLetter = (i: number, pos: number, like: string) => {
  const steps = Math.min(ROLL_STEPS, Math.ceil(((i - pos) / ROLL_AHEAD) * ROLL_STEPS))
  const target = LOWER.indexOf(like.toLowerCase())
  return matchCase(LOWER[(target - steps + 26 * 2) % 26], like)
}

interface Props {
  text: string
  /** ms to wait before the effect starts */
  delay?: number
  /** ms for the whole string to resolve */
  duration?: number
  /** 'mount' starts immediately, 'view' waits until scrolled into view */
  trigger?: 'mount' | 'view'
  /** 'random' shuffles all unresolved letters; 'alphabet' rolls each letter through the alphabet just before it lands */
  mode?: 'random' | 'alphabet'
  /** hold the effect (the text stays hidden) until this turns false */
  paused?: boolean
  className?: string
}

/**
 * Text that forms itself, locking in left to right. Real characters reserve the layout,
 * so there is no reflow while it animates.
 */
export function ScrambleText({ text, delay = 0, duration = 1100, trigger = 'mount', mode = 'random', paused = false, className }: Props) {
  const reduce = useReducedMotion()
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: '-60px' })
  const go = !paused && (trigger === 'mount' || inView)
  // how many characters have locked in, as a fraction (the lock point moves smoothly)
  const [pos, setPos] = useState(0)
  const [tick, setTick] = useState(0)

  useEffect(() => {
    if (reduce || !go) return
    let raf = 0
    let last = 0
    let start = 0
    const loop = (now: number) => {
      if (!start) start = now + delay
      const progress = Math.min(1, Math.max(0, (now - start) / duration))
      if (now - last >= FRAME_MS || progress >= 1) {
        last = now
        setPos(progress * text.length)
        setTick((t) => t + 1)
      }
      if (progress < 1) raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [go, reduce, text, delay, duration])

  const resolved = Math.floor(pos)
  if (reduce || resolved >= text.length) return <span ref={ref} className={className}>{text}</span>

  const words: { word: string; start: number }[] = []
  text.split(' ').reduce((at, word) => {
    words.push({ word, start: at })
    return at + word.length + 1
  }, 0)

  const glyph = (i: number, ch: string) => {
    if (!go) return null
    if (mode === 'random') return randomLetter(i, tick, ch)
    // alphabet: characters far ahead of the lock point are not shown yet
    return i - pos > ROLL_AHEAD ? null : rollingLetter(i, pos, ch)
  }

  return (
    <span ref={ref} className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {words.map(({ word, start }, w) => (
          <span key={w}>
            {w > 0 && ' '}
            <span className="inline-block whitespace-nowrap">
              {[...word].map((ch, c) => {
                const i = start + c
                const locked = i < resolved || !isLetter(ch)
                const g = locked ? null : glyph(i, ch)
                return (
                  <span key={c} className="relative inline-block">
                    <span className={locked ? '' : 'invisible'}>{ch}</span>
                    {g && <span className="absolute inset-0 text-center text-[var(--pink)] opacity-80">{g}</span>}
                  </span>
                )
              })}
            </span>
          </span>
        ))}
      </span>
    </span>
  )
}
