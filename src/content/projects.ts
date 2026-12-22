// Placeholder projects: replace with real case studies.
export interface Project {
  slug: string
  title: string
  summary: string
  problem: string
  role: string
  outcome: string
  stack: string[]
  /** a screenshot in /public, e.g. '/projects/project-one.png' (16:10 reads best); without one the card shows a placeholder frame */
  image?: string
  live?: string
  code?: string
}

export const projects: Project[] = [
  {
    slug: 'project-one',
    title: 'Project One',
    summary: 'A full-stack web app that solves a specific, real problem for real users.',
    problem: 'Describe the problem and who had it.',
    role: 'Solo developer: design, frontend, backend, deployment.',
    outcome: 'Add a concrete metric, e.g. cut a 30 minute task to 2 minutes.',
    stack: ['React', 'TypeScript', 'Node.js', 'PostgreSQL'],
    live: '#',
    code: '#',
  },
  {
    slug: 'project-two',
    title: 'Project Two',
    summary: 'Tooling that automates a repetitive data workflow and removes manual errors.',
    problem: 'Describe the manual process and why it was painful.',
    role: 'Designed and built the tool end to end.',
    outcome: 'Add a concrete metric or adoption number.',
    stack: ['Python', 'SQL', 'CLI'],
    code: '#',
  },
  {
    slug: 'project-three',
    title: 'Project Three',
    summary: 'A team project showing collaboration, code review, and shipping on a deadline.',
    problem: 'Describe the goal and constraints.',
    role: 'Backend lead on a team of four.',
    outcome: 'Add what shipped and what you learned.',
    stack: ['Next.js', 'Docker', 'CI/CD'],
    live: '#',
    code: '#',
  },
]
