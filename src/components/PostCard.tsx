import { Link } from 'react-router-dom'
import { readingTime, type Post } from '../content/posts'

export function PostCard({ post }: { post: Post }) {
  return (
    <Link to={`/blog/${post.slug}`} className="group relative -mx-3 block rounded-lg after:absolute after:inset-x-3 after:bottom-0 after:h-px after:bg-[var(--border)] sm:after:inset-x-4 px-3 py-6 transition-colors duration-200 hover:bg-[var(--surface)] sm:-mx-4 sm:px-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between sm:gap-8">
        <div>
          <p className="font-mono text-xs text-[var(--muted)]">
            {post.date} &middot; {readingTime(post.body)} min read
          </p>
          <h3 className="mt-2 font-serif text-xl font-medium">{post.title}</h3>
          <p className="mt-2 text-[var(--muted)]">{post.excerpt}</p>
        </div>
        {post.cover && (
          <div className="aspect-video w-full shrink-0 overflow-hidden rounded-md border border-[var(--border)] sm:w-52">
            <img
              src={post.cover}
              alt={post.coverAlt ?? ''}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          </div>
        )}
      </div>
    </Link>
  )
}
