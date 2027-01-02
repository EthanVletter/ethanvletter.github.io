import { Menu, Moon, Sun, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { profile } from '../content/profile'
import { useScrollSpy } from '../hooks/useScrollSpy'
import { useTheme } from '../hooks/useTheme'

// most links scroll to a section of the home page; the blog is its own page (/blog), not a home section
const links = [
  { id: 'experience', label: 'Experience', to: '/#experience' },
  { id: 'projects', label: 'Projects', to: '/#projects' },
  { id: 'skills', label: 'Skills', to: '/#skills' },
  { id: 'blog', label: 'Blog', to: '/blog' },
  { id: 'about', label: 'About', to: '/#about' },
]
const ids = links.filter((l) => l.to.startsWith('/#')).map((l) => l.id)

export function Header() {
  const [open, setOpen] = useState(false)
  const { toggle } = useTheme()
  const { pathname } = useLocation()
  const spied = useScrollSpy(ids, pathname === '/')
  const active = pathname.startsWith('/blog') ? 'blog' : spied

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--border)] bg-[var(--bg)]/80 backdrop-blur">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:rounded focus:bg-[var(--surface)] focus:px-3 focus:py-2">
        Skip to content
      </a>
      <nav aria-label="Main" className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="font-mono text-sm font-medium">
          {profile.name}
        </Link>

        <ul className="hidden items-center gap-6 md:flex">
          {links.map((l) => (
            <li key={l.id}>
              <Link
                to={l.to}
                aria-current={active === l.id ? 'true' : undefined}
                className={`relative py-2 text-sm transition-colors hover:text-[var(--text)] ${active === l.id ? 'text-[var(--text)]' : 'text-[var(--muted)]'}`}
              >
                {l.label}
                <span className={`absolute inset-x-0 -bottom-0.5 h-px bg-accent-strong transition-transform duration-300 dark:bg-accent ${active === l.id ? 'scale-x-100' : 'scale-x-0'}`} />
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <button onClick={toggle} aria-label="Toggle theme" className="grid h-11 w-11 place-items-center rounded-md text-[var(--muted)] transition-colors hover:bg-[var(--surface)] hover:text-[var(--text)] active:scale-95">
            {/* the icon follows the theme class through CSS, so the pre-rendered page and the app always agree */}
            <Sun size={18} className="hidden dark:block" />
            <Moon size={18} className="dark:hidden" />
          </button>
          <Link to="/#contact" className="btn btn-primary btn-sm hidden sm:inline-flex">
            {profile.contactLabel}
          </Link>
          <button onClick={() => setOpen((o) => !o)} aria-label="Menu" aria-expanded={open} className="grid h-11 w-11 place-items-center md:hidden">
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      {open && (
        <ul className="border-t border-[var(--border)] px-4 pb-4 md:hidden">
          {[...links, { id: 'contact', label: profile.contactLabel, to: '/#contact' }].map((l) => (
            <li key={l.id}>
              <Link to={l.to} onClick={() => setOpen(false)} className="block py-3 text-base">
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </header>
  )
}
