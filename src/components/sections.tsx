import { ArrowRight, Briefcase, Check, Copy, Download, GraduationCap, Mail } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { posts } from '../content/posts'
import { profile, timeline } from '../content/profile'
import { projects } from '../content/projects'
import { skillGroups } from '../content/skills'
import { Chip } from './Chip'
import { PostCard } from './PostCard'
import { ProjectCard } from './ProjectCard'
import { Reveal } from './Reveal'
import { Section } from './Section'
import { SkillChip } from './SkillChip'

export function Projects() {
  return (
    <Section id="projects" eyebrow="03 / Projects" title="Projects">
      <div className="border-t border-[var(--border)]">
        {projects.map((p, i) => (
          <Reveal key={p.slug} delay={i * 0.08}>
            <ProjectCard project={p} index={i} />
          </Reveal>
        ))}
      </div>
    </Section>
  )
}

// the ticked skills (src/content/skills.ts): the day-to-day ones as logo chips, the rest as plain text by group
const shownSkills = skillGroups.flatMap((g) => g.items.filter((s) => s.show))
const dailySkills = shownSkills.filter((s) => s.daily)
const pastSkills = skillGroups
  .map((g) => ({ group: g.group, items: g.items.filter((s) => s.show && !s.daily) }))
  .filter((g) => g.items.length > 0)

export function Skills() {
  return (
    <Section id="skills" eyebrow="04 / Skills" title="What I work with">
      <Reveal>
        <p className="mb-3 font-mono text-xs uppercase tracking-widest text-[var(--muted)]">Day to day</p>
        <div className="flex flex-wrap gap-2">
          {dailySkills.map((s) => (
            <SkillChip key={s.name} skill={s} />
          ))}
        </div>
      </Reveal>
      {pastSkills.length > 0 && (
        <Reveal delay={0.08}>
          <p className="mb-4 mt-12 font-mono text-xs uppercase tracking-widest text-[var(--muted)]">Have used in the past</p>
          <dl className="grid gap-x-8 gap-y-5 text-sm sm:grid-cols-2">
            {pastSkills.map((g) => (
              <div key={g.group}>
                <dt className="font-medium">{g.group}</dt>
                <dd className="mt-1 text-[var(--muted)]">{g.items.map((s) => s.name).join(', ')}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      )}
    </Section>
  )
}

type TimelineItem = (typeof timeline)[number]

// Experience shows the work entries; Education reuses it for the study entries
export function Experience({
  id = 'experience',
  eyebrow = '01 / Experience',
  title = 'Experience',
  items = timeline.filter((t) => t.type === 'work'),
}: { id?: string; eyebrow?: string; title?: string; items?: TimelineItem[] } = {}) {
  return (
    <Section id={id} eyebrow={eyebrow} title={title}>
      <ol className="ml-2.5 space-y-8 border-l border-[var(--border)] pl-6 md:ml-0">
        {items.map((t) => (
          <li key={t.title} className="relative">
            <span className="absolute -left-[2.15rem] grid h-7 w-7 place-items-center rounded-md border border-[var(--border)] bg-[var(--bg)] text-accent-strong dark:text-accent">
              {t.type === 'education' ? <GraduationCap size={14} /> : <Briefcase size={14} />}
            </span>
            <Reveal>
              <p className="font-mono text-xs text-[var(--muted)]">{t.period}</p>
              <h3 className="mt-1 text-lg font-semibold">{t.title}</h3>
              <p className="text-[var(--muted)]">{t.place}</p>
              {t.points.length > 0 && (
                <ul className="mt-3 max-w-2xl space-y-1.5 text-[var(--muted)]">
                  {t.points.map((pt) => (
                    <li key={pt} className="relative pl-4 before:absolute before:left-0 before:top-[0.7em] before:h-1 before:w-1 before:rounded-full before:bg-pink">
                      {pt}
                    </li>
                  ))}
                </ul>
              )}
            </Reveal>
          </li>
        ))}
      </ol>
    </Section>
  )
}

export function Education() {
  return <Experience id="education" eyebrow="02 / Education" title="Education" items={timeline.filter((t) => t.type === 'education')} />
}

export function BlogPreview() {
  return (
    <Section id="blog" eyebrow="05 / Writing" title="From the blog">
      <div className="border-t border-[var(--border)]">
        {posts.slice(0, 3).map((p, i) => (
          <Reveal key={p.slug} delay={i * 0.08}>
            <PostCard post={p} />
          </Reveal>
        ))}
      </div>
      <Link to="/blog" className="group mt-8 inline-flex items-center gap-1 text-sm text-accent-strong dark:text-accent">
        <span className="link">All posts</span>
        <ArrowRight size={14} className="transition-transform duration-200 group-hover:translate-x-[3px]" />
      </Link>
    </Section>
  )
}

export function About() {
  return (
    <Section id="about" eyebrow="06 / About" title="About me">
      <div className="grid gap-10 md:grid-cols-[2fr_1fr]">
        <Reveal className="space-y-4 text-[var(--muted)]">
          {profile.about.map((p) => <p key={p}>{p}</p>)}
        </Reveal>
        <Reveal from="right" delay={0.1}>
          <p className="mb-3 text-sm font-medium text-[var(--muted)]">Interests</p>
          <div className="flex flex-wrap gap-2">{profile.interests.map((s) => <Chip key={s}>{s}</Chip>)}</div>
          <p className="mt-6 text-sm text-[var(--muted)]">{profile.location}</p>
        </Reveal>
      </div>
    </Section>
  )
}

export function Contact() {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // clipboard blocked, mailto button still works
    }
  }
  return (
    <Section id="contact" eyebrow="07 / Contact" title="Let's talk">
      <Reveal>
        <p className="max-w-xl text-lg text-[var(--muted)]">
          I would love to hear from you. Email is the quickest way to reach me.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href={`mailto:${profile.email}`} className="btn btn-primary">
            <Mail size={16} /> {profile.contactLabel}
          </a>
          <button onClick={copy} className="btn btn-ghost" aria-live="polite">
            {/* the icon swaps to a tick in place for 2 s */}
            <span className="relative grid h-4 w-4 place-items-center">
              <Copy size={16} className={`absolute transition duration-200 ${copied ? 'scale-50 opacity-0' : 'opacity-100'}`} />
              <Check size={16} className={`absolute text-pink transition duration-200 ${copied ? 'opacity-100' : 'scale-50 opacity-0'}`} />
            </span>
            {copied ? 'Copied' : profile.email}
          </button>
          <a href={profile.resume} download className="btn btn-ghost">
            <Download size={16} /> Download resume
          </a>
        </div>
        <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-[var(--muted)]">
          <a href={profile.linkedin} className="link hover:text-[var(--text)]">LinkedIn</a>
          <a href={profile.github} className="link hover:text-[var(--text)]">GitHub</a>
        </div>
      </Reveal>
    </Section>
  )
}
