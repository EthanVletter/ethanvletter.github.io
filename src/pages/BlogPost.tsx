import { ArrowLeft } from 'lucide-react'
import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Link, useParams } from 'react-router-dom'
import { posts, readingTime } from '../content/posts'
import { profile } from '../content/profile'
import NotFound from './NotFound'

export default function BlogPost() {
  const { slug } = useParams()
  const post = posts.find((p) => p.slug === slug)
  if (!post) return <NotFound />

  return (
    <article className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
      <Link to="/blog" className="inline-flex items-center gap-1 text-sm text-[var(--muted)] hover:text-[var(--text)]">
        <ArrowLeft size={14} /> All posts
      </Link>
      <p className="mt-6 font-mono text-xs text-[var(--muted)]">{post.date} &middot; {readingTime(post.body)} min read</p>
      <h1 className="mt-2 font-serif text-4xl font-medium tracking-tight">{post.title}</h1>
      {post.cover && (
        <img
          src={post.cover}
          alt={post.coverAlt ?? ''}
          className="mt-8 aspect-video w-full rounded-lg border border-[var(--border)] object-cover"
        />
      )}
      <div className="prose mt-8 max-w-none dark:prose-invert prose-pre:bg-[var(--surface)] prose-pre:border prose-pre:border-[var(--border)] prose-img:rounded-lg prose-img:border prose-img:border-[var(--border)]">
        <Markdown remarkPlugins={[remarkGfm]}>{post.body}</Markdown>
      </div>
      <div className="mt-16 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-6">
        <p className="font-medium">Like what you read? I would love to hear from you.</p>
        <Link to="/#contact" className="btn btn-primary btn-sm mt-3">{profile.contactLabel}</Link>
      </div>
    </article>
  )
}
