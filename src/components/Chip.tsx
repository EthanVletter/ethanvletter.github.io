export function Chip({ children }: { children: string }) {
  return <span className="rounded-md border border-[var(--border)] px-2 py-1 font-mono text-xs text-[var(--muted)]">{children}</span>
}
