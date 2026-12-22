import { useState } from 'react'
import { Chip } from '../components/Chip'
import { PostCard } from '../components/PostCard'
import { posts } from '../content/posts'

export default function BlogIndex() {
  const [tag, setTag] = useState<string | null>(null)
  const tags = [...new Set(posts.flatMap((p) => p.tags))]
  const shown = tag ? posts.filter((p) => p.tags.includes(tag)) : posts

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <h1 className="font-serif text-4xl font-medium tracking-tight">Blog</h1>
      <div className="mt-6 flex flex-wrap gap-2">
        <button onClick={() => setTag(null)} aria-pressed={tag === null}><Chip>{tag === null ? 'all (selected)' : 'all'}</Chip></button>
        {tags.map((t) => (
          <button key={t} onClick={() => setTag(t)} aria-pressed={tag === t}><Chip>{tag === t ? `${t} (selected)` : t}</Chip></button>
        ))}
      </div>
      <div className="mt-8 border-t border-[var(--border)]">{shown.map((p) => <PostCard key={p.slug} post={p} />)}</div>
    </div>
  )
}
