import { Cpu, Printer, Webhook, Workflow } from 'lucide-react'
import { inkIcons, tileIcons, type Skill } from '../content/skills'

const glyphs = { api: Webhook, pipeline: Workflow, printer: Printer, chip: Cpu }

export function SkillIcon({ icon }: { icon?: string }) {
  if (!icon) return null
  if (icon.startsWith('glyph:')) {
    const Glyph = glyphs[icon.slice(6) as keyof typeof glyphs]
    return Glyph ? <Glyph size={18} aria-hidden className="shrink-0 text-pink" /> : null
  }
  if (tileIcons.has(icon)) {
    return (
      <span className="grid h-[18px] w-[18px] shrink-0 place-items-center rounded-[4px] dark:bg-white">
        <img src={`/skills/${icon}.svg`} alt="" width={14} height={14} loading="lazy" decoding="async" className="h-[14px] w-[14px] object-contain" />
      </span>
    )
  }
  return (
    <img
      src={`/skills/${icon}.svg`}
      alt=""
      width={18}
      height={18}
      loading="lazy"
      decoding="async"
      className={`h-[18px] w-[18px] shrink-0 object-contain ${inkIcons.has(icon) ? 'dark:invert' : ''}`}
    />
  )
}

export function SkillChip({ skill, off }: { skill: Skill; off?: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-md border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 text-sm transition-colors duration-200 hover:border-[color-mix(in_oklab,var(--border),var(--text)_35%)] ${off ? 'opacity-35' : ''}`}
    >
      <SkillIcon icon={skill.icon} />
      {skill.name}
    </span>
  )
}
