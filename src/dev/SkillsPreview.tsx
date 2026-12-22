import { Check, Star } from 'lucide-react'
import { useState } from 'react'
import { SkillChip } from '../components/SkillChip'
import { skillGroups, type Skill } from '../content/skills'

type Field = 'show' | 'daily'

// dev only (/dev/skills): every skill in src/content/skills.ts. Two modes:
//   Show on site   click a skill to show or hide it
//   Day to day     click a shown skill to put it under "Day to day" (the other shown ones are "Have used in the past")
// The dev server writes each click into that file (vite.config.ts, skillTicks), so it is saved for good.
export default function SkillsPreview() {
  const [mode, setMode] = useState<Field>('show')
  // clicks waiting for the file to update, keyed "field:name"
  const [pending, setPending] = useState<Record<string, boolean>>({})
  const [error, setError] = useState('')
  const all = skillGroups.flatMap((g) => g.items)
  const value = (s: Skill, field: Field) => pending[`${field}:${s.name}`] ?? Boolean(s[field])

  const toggle = async (s: Skill, field: Field) => {
    const key = `${field}:${s.name}`
    const next = !value(s, field)
    setPending((p) => ({ ...p, [key]: next }))
    setError('')
    try {
      const r = await fetch('/__skills', { method: 'POST', body: JSON.stringify({ name: s.name, [field]: next }) })
      if (!r.ok) throw new Error(await r.text())
    } catch (e) {
      setError(`Could not save ${s.name}: ${e instanceof Error ? e.message : e}`)
      setPending((p) => {
        const { [key]: _, ...rest } = p
        return rest
      })
    }
  }

  // once the file reloads with the change, the click is no longer pending
  const settled = Object.entries(pending).filter(([k, v]) => {
    const [field, ...rest] = k.split(':')
    const s = all.find((x) => x.name === rest.join(':'))
    return s && Boolean(s[field as Field]) === v
  })
  if (settled.length) {
    setPending((p) => {
      const next = { ...p }
      for (const [k] of settled) delete next[k]
      return next
    })
  }

  const shownCount = all.filter((s) => value(s, 'show')).length
  const dailyCount = all.filter((s) => value(s, 'show') && value(s, 'daily')).length

  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
      <h1 className="font-serif text-4xl font-medium tracking-tight">All skills</h1>
      <div className="mt-6 inline-flex rounded-md border border-[var(--border)] p-1 text-sm">
        {(
          [
            ['show', 'Show on site'],
            ['daily', 'Day to day'],
          ] as const
        ).map(([m, label]) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            aria-pressed={mode === m}
            className={`rounded px-3 py-1.5 ${mode === m ? 'bg-pink/15 text-[var(--text)]' : 'text-[var(--muted)]'}`}
          >
            {label}
          </button>
        ))}
      </div>
      <p className="mt-4 text-[var(--muted)]">
        {mode === 'show'
          ? `${shownCount} of ${all.length} shown on the site. Click a skill to show or hide it; ticked ones are on the site, faded ones are hidden.`
          : `${dailyCount} of ${shownCount} shown skills are day to day. Click a shown skill to star it; starred ones are "Day to day", the rest "Have used in the past". Hidden skills are faded.`}{' '}
        Each click is saved straight into src/content/skills.ts.
      </p>
      {error && <p className="mt-3 text-sm text-pink">{error}</p>}
      <div className="mt-10 space-y-8">
        {skillGroups.map(({ group, items }) => (
          <div key={group}>
            <p className="mb-3 text-sm font-medium text-[var(--muted)]">
              {group} <span className="font-mono text-xs">({items.filter((s) => value(s, 'show')).length}/{items.length})</span>
            </p>
            <div className="flex flex-wrap gap-2">
              {items.map((s) => {
                const shown = value(s, 'show')
                const daily = shown && value(s, 'daily')
                const on = mode === 'show' ? shown : daily
                const disabled = mode === 'daily' && !shown
                return (
                  <button
                    key={s.name}
                    onClick={() => toggle(s, mode)}
                    disabled={disabled}
                    aria-pressed={on}
                    title={
                      mode === 'show'
                        ? shown
                          ? 'Shown on the site, click to hide'
                          : 'Hidden, click to show'
                        : disabled
                          ? 'Hidden on the site'
                          : daily
                            ? 'Day to day, click to move to "Have used in the past"'
                            : 'Have used in the past, click to make it day to day'
                    }
                    className={`relative cursor-pointer rounded-md transition-transform active:scale-[0.97] disabled:cursor-default ${disabled ? 'opacity-40' : ''}`}
                  >
                    <SkillChip skill={s} off={mode === 'show' ? !shown : !daily} />
                    {on && (
                      <span className="absolute -right-1.5 -top-1.5 grid h-4 w-4 place-items-center rounded-full bg-pink text-[#1a1b26]">
                        {mode === 'show' ? <Check size={11} strokeWidth={3} /> : <Star size={10} strokeWidth={3} />}
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
