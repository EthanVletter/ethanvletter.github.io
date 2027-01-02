import { ArrowLeft, ExternalLink } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { Chip } from '../components/Chip'
import { ProjectMeta, ProjectShot } from '../components/ProjectShot'
import { projects } from '../content/projects'
import { profile } from '../content/profile'
import NotFound from './NotFound'

export default function ProjectDetail() {
  const { slug } = useParams()
  const project = projects.find((p) => p.slug === slug)
  if (!project) return <NotFound />

  const blocks = [
    ['Problem', project.problem],
    ['My role', project.role],
    ['Outcome', project.outcome],
  ]

  return (
    <article className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <Link to="/#projects" className="inline-flex items-center gap-1 text-sm text-[var(--muted)] hover:text-[var(--text)]">
        <ArrowLeft size={14} /> Back to projects
      </Link>
      <div className="mt-6"><ProjectMeta project={project} /></div>
      <h1 className="mt-2 font-serif text-4xl font-medium tracking-tight">{project.title}</h1>
      <p className="mt-4 text-lg text-[var(--muted)]">{project.summary}</p>
      <div className="mt-6 flex flex-wrap gap-2">{project.stack.map((s) => <Chip key={s}>{s}</Chip>)}</div>
      <div className="mt-6 flex gap-4 text-sm">
        {project.live && <a href={project.live} className="inline-flex items-center gap-1 text-accent-strong dark:text-accent"><span className="link">Live site</span> <ExternalLink size={12} /></a>}
        {project.code && <a href={project.code} className="inline-flex items-center gap-1 text-accent-strong dark:text-accent"><span className="link">Source code</span> <ExternalLink size={12} /></a>}
      </div>
      <ProjectShot project={project} className="mt-10" />
      <div className="mt-12 space-y-8">
        {blocks.map(([h, t]) => (
          <section key={h}>
            <h2 className="font-mono text-sm text-accent-strong dark:text-accent">{h}</h2>
            <p className="mt-2 text-[var(--muted)]">{t}</p>
          </section>
        ))}
      </div>
      {project.gallery?.length ? (
        <section className="mt-12">
          <h2 className="font-mono text-sm text-accent-strong dark:text-accent">Screenshots</h2>
          <div className="mt-4 space-y-6">
            {project.gallery.map((src, i) => (
              <img key={src} src={src} alt={`${project.title} screenshot ${i + 1}`} loading="lazy" className="h-auto max-w-full rounded-md border border-[var(--border)]" />
            ))}
          </div>
        </section>
      ) : project.status ? (
        <section className="mt-12">
          <h2 className="font-mono text-sm text-accent-strong dark:text-accent">Screenshots</h2>
          {/* nothing to show yet: the empty frame with the status label */}
          <ProjectShot project={{ ...project, image: undefined }} className="mt-4" />
        </section>
      ) : null}
      <div className="mt-16 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-6">
        <p className="font-medium">Like what you see?</p>
        <Link to="/#contact" className="btn btn-primary btn-sm mt-3">{profile.contactLabel}</Link>
      </div>
    </article>
  )
}
