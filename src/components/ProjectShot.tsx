import type { Project } from '../content/projects'

/**
 * A project's screenshot in a 16:10 frame that zooms a little when its card is hovered. Without a screenshot it
 * shows an empty browser window, so the layout reads finished until the real image is added (Project.image).
 */
export function ProjectShot({ project, className = '' }: { project: Project; className?: string }) {
  return (
    <div className={`relative aspect-[16/10] overflow-hidden rounded-md border border-[var(--border)] bg-[var(--surface)] ${className}`}>
      {project.image ? (
        <img
          src={project.image}
          alt={`${project.title} screenshot`}
          loading="lazy"
          className="h-full w-full object-cover object-top transition-transform duration-500 ease-[var(--ease-ui)] group-hover:scale-[1.03]"
        />
      ) : (
        <div aria-hidden className="flex h-full flex-col transition-transform duration-500 ease-[var(--ease-ui)] group-hover:scale-[1.03]">
          <div className="flex items-center gap-1 border-b border-[var(--border)] px-2.5 py-2">
            {[0, 1, 2].map((i) => <span key={i} className="h-1.5 w-1.5 rounded-full bg-[var(--border)]" />)}
          </div>
          <div className="flex flex-1 gap-2 p-2.5">
            <div className="w-1/4 space-y-1.5">
              {[70, 90, 55, 80].map((w) => <div key={w} className="h-1.5 rounded-full bg-[var(--border)]" style={{ width: `${w}%` }} />)}
            </div>
            <div className="flex-1 space-y-2">
              <div className="h-2.5 w-2/3 rounded-full bg-[var(--border)]" />
              <div className="h-1/2 rounded bg-[var(--border)] opacity-50" />
              <div className="h-1.5 w-5/6 rounded-full bg-[var(--border)]" />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
