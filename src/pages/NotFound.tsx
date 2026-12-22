import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-32 text-center sm:px-6">
      <p className="font-mono text-sm text-accent-strong dark:text-accent">404</p>
      <h1 className="mt-2 font-serif text-3xl font-medium">Page not found</h1>
      <Link to="/" className="link mt-6 inline-block text-[var(--muted)] hover:text-[var(--text)]">Back home</Link>
    </div>
  )
}
