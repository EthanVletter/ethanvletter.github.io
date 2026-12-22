/**
 * The hero sea's mesh (SeaMesh.tsx), rebuilt with the same seed and the same random draws, so the side
 * margins (SiteSea.tsx) can carry on exactly the lines the hero draws. Keep it in step with SeaMesh.tsx: the
 * constants and the order of the rand() calls must match.
 */

export const SEA_W = 1200
export const SEA_H = 700
export const SEA_SPACING = 50
const JITTER = 9
const ACCENT_SHARE = 0.03

export function mulberry32(seed: number) {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const SEA_COLS = SEA_W / SEA_SPACING + 3
export const SEA_ROWS = SEA_H / SEA_SPACING + 3

export interface SeaVertex {
  x: number
  y: number
  pink: boolean
}

/**
 * The hero's vertices (hero units, row by row), carried on for `extra` more rows below with the same spacing and
 * jitter, and the edges between them in the hero's pattern.
 */
export function seaLattice(extra: number) {
  const rand = mulberry32(41)
  const verts: SeaVertex[] = []
  for (let r = 0; r < SEA_ROWS; r++)
    for (let c = 0; c < SEA_COLS; c++) {
      const x = (c - 1) * SEA_SPACING + (rand() - 0.5) * 2 * JITTER
      const y = (r - 1) * SEA_SPACING + (rand() - 0.5) * 2 * JITTER
      rand() // the hero's appear time
      rand() // the hero's swell phase
      verts.push({ x, y, pink: false })
    }
  const at = (r: number, c: number) => r * SEA_COLS + c
  const edges: [number, number][] = []
  // rows `from` to `rows - 1`; edges along a row only from row `across` on
  const link = (rows: number, from: number, across: number, next: () => number) => {
    for (let r = from; r < rows; r++)
      for (let c = 0; c < SEA_COLS; c++) {
        if (r >= across && c < SEA_COLS - 1) edges.push([at(r, c), at(r, c + 1)])
        if (r < rows - 1) edges.push([at(r, c), at(r + 1, c)])
        if (r < rows - 1 && c < SEA_COLS - 1 && next() < 0.75)
          edges.push(next() < 0.5 ? [at(r, c), at(r + 1, c + 1)] : [at(r, c + 1), at(r + 1, c)])
      }
  }
  // the hero's own edges, drawn in the hero's order with the hero's rand
  link(SEA_ROWS, 0, 0, rand)
  // the hero's pink vertices
  verts.forEach((v) => (v.pink = rand() < ACCENT_SHARE))

  // the rows below the hero: their own seed, the same spacing and pattern
  const more = mulberry32(7)
  for (let r = SEA_ROWS; r < SEA_ROWS + extra; r++)
    for (let c = 0; c < SEA_COLS; c++)
      verts.push({
        x: (c - 1) * SEA_SPACING + (more() - 0.5) * 2 * JITTER,
        y: (r - 1) * SEA_SPACING + (more() - 0.5) * 2 * JITTER,
        pink: more() < ACCENT_SHARE,
      })
  // from the hero's last row down: the hero's last row already has its across edges, so only the rows below get them
  link(SEA_ROWS + extra, SEA_ROWS - 1, SEA_ROWS, more)
  return { verts, edges }
}
