import { profile } from '../content/profile'

export function Footer() {
  return (
    <footer className="border-t border-[var(--border)]">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 px-4 py-8 text-sm text-[var(--muted)] sm:flex-row sm:px-6">
        <p>
          &copy; {new Date().getFullYear()} {profile.name}
        </p>
        <div className="flex gap-5">
          <a href={`mailto:${profile.email}`} className="link hover:text-[var(--text)]">Email</a>
          <a href={profile.github} className="link hover:text-[var(--text)]">GitHub</a>
          <a href={profile.linkedin} className="link hover:text-[var(--text)]">LinkedIn</a>
        </div>
      </div>
    </footer>
  )
}
