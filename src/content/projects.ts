// The projects on the home page and their case-study pages (/projects/<slug>).
// To edit one, change its text below. To add one, copy a whole { ... } block. Order here is the order on the page.
export interface Project {
  /** the page address, /projects/<slug>: lowercase words joined by hyphens */
  slug: string
  title: string
  /** shown in small type above the title, e.g. 'Personal project' or 'University project' */
  kind: string
  /** optional label for unfinished work, e.g. 'In progress'; shows a badge, and the placeholder frame says it too */
  status?: string
  /** one or two sentences on the card and at the top of the case study */
  summary: string
  /** case study: what problem it solves and for whom */
  problem: string
  /** case study: what you did */
  role: string
  /** on the card and the case study: the result so far */
  outcome: string
  stack: string[]
  /** a picture in /public, e.g. '/projects/noted-notes.webp' (16:10 reads best); without one the card shows a placeholder frame */
  image?: string
  /** screenshots under the case study, in order; without any, an unfinished project (status) shows a placeholder frame there */
  gallery?: string[]
  /** link to try it (site, marketplace page); leave out to hide the link */
  live?: string
  /** link to the code (only a public repo); leave out to hide the link */
  code?: string
}

export const projects: Project[] = [
  {
    slug: 'noted-notes',
    title: 'noted.notes',
    kind: 'Personal project',
    summary:
      'A local VS Code extension that turns a plain .notes text file into a to-do board and sticky-note tiles, without ever leaving the editor.',
    problem:
      'I kept my to-dos and quick notes in a text file next to my code, but a long text file is hard to scan. Separate to-do apps meant switching windows and losing the plain file I could search, diff and keep in git.',
    role:
      'Designed and built it on my own as a local VS Code extension, installed from a .vsix file rather than the Marketplace: the extension itself, a parser that reads and writes the board sections of the file, and the board view with drag and drop columns, cards and colour-coded note categories.',
    outcome:
      'I use it every day. The same file opens as text or as a board with one click, every board change is saved straight back to the file, and my free-form notes below the board are never touched.',
    stack: ['JavaScript', 'VS Code API', 'Webviews', 'HTML', 'CSS'],
    image: '/projects/noted-notes.webp',
    gallery: ['/projects/noted-notes-explorer.webp', '/projects/noted-notes-menu.webp', '/projects/noted-notes-board.webp'],
  },
  {
    slug: 'the-free-range-fund',
    title: 'The Free Range Fund',
    kind: 'Personal project',
    status: 'In progress',
    summary:
      'A personal finance app that tracks spending and suggests where money should go each month, including Tax-Free Savings Account investments.',
    problem:
      'Budgeting apps track what you spent but rarely say what to do next, and none of them understand the South African TFSA limits, so it is easy to over-contribute and pay a penalty.',
    role:
      'Building it on my own. The first part, a TFSA tracker, is working: annual and lifetime contribution room, penalty warnings, holdings with delayed prices, EasyEquities statement import and a contribution planner.',
    outcome:
      'A spending tracker and TFSA planner.',
    stack: ['Next.js', 'React', 'TypeScript', 'Prisma', 'SQLite'],
    image: '/projects/the-free-range-fund.webp',
  },
]
