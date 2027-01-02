import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Project } from '../content/projects'
import { Chip } from './Chip'
import { ProjectMeta, ProjectShot } from './ProjectShot'

export function ProjectCard({ project, index }: { project: Project; index: number }) {
  return (
    <Link
      to={`/projects/${project.slug}`}
      className="group relative -mx-3 grid grid-cols-[2rem_1fr] items-start gap-x-4 gap-y-6 rounded-lg px-3 py-8 transition-colors duration-200 after:absolute after:inset-x-3 after:bottom-0 after:h-px after:bg-[var(--border)] hover:bg-[var(--surface)] sm:-mx-4 sm:grid-cols-[3rem_1fr_13rem] sm:px-4 sm:after:inset-x-4"
    >
      <span className="pt-1 font-mono text-xs text-[var(--muted)] transition-colors group-hover:text-pink">{String(index + 1).padStart(2, '0')}</span>
      <div>
        <ProjectMeta project={project} />
        <h3 className="mt-1 flex items-start justify-between gap-4 font-serif text-2xl font-medium">
          {project.title}
          <ArrowUpRight size={22} className="mt-1 shrink-0 text-[var(--muted)] transition duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-pink sm:hidden" />
        </h3>
        <p className="mt-2 max-w-xl text-[var(--muted)]">{project.summary}</p>
        <p className="mt-3 text-sm"><span className="font-medium">Outcome: </span><span className="text-[var(--muted)]">{project.outcome}</span></p>
        <div className="mt-4 flex flex-wrap gap-2">
          {project.stack.map((s) => <Chip key={s}>{s}</Chip>)}
        </div>
      </div>
      <div className="col-start-2 sm:col-start-3">
        <ProjectShot project={project} />
        <span className="mt-3 hidden items-center justify-end gap-1 text-sm text-[var(--muted)] transition-colors group-hover:text-pink sm:flex">
          Case study
          <ArrowUpRight size={16} className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  )
}
