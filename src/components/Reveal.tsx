import { motion, useReducedMotion } from 'motion/react'
import type { ReactNode } from 'react'

type From = 'left' | 'right' | 'up'

const offset: Record<From, { x: number; y: number }> = {
  left: { x: -56, y: 0 },
  right: { x: 56, y: 0 },
  up: { x: 0, y: 24 },
}

/** Slides an element onto the screen (default: from the left) the first time it is scrolled into view. */
export function Reveal({
  children,
  delay = 0,
  from = 'left',
  className,
}: {
  children: ReactNode
  delay?: number
  from?: From
  className?: string
}) {
  const reduce = useReducedMotion()
  // on a phone the side gutter is only 16px, so slide a shorter way and the text never starts off screen
  const k = typeof window !== 'undefined' && window.innerWidth < 640 ? 0.4 : 1
  const { x, y } = offset[from]
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, x: x * k, y }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.55, delay, ease: [0.2, 0.8, 0.2, 1] }}
    >
      {children}
    </motion.div>
  )
}
