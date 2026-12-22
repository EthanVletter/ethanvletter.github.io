// Posts are Markdown strings. Add a new entry here to publish a post.
// Images: put them in public/blog/<slug>/ and use them as
//   cover: '/blog/<slug>/cover.jpg' (shown on the card and at the top of the post, 16:9 reads best)
//   ![what the picture shows](/blog/<slug>/photo.jpg) anywhere in the body
export interface Post {
  slug: string
  title: string
  date: string
  tags: string[]
  excerpt: string
  body: string
  cover?: string
  coverAlt?: string
}

export const posts: Post[] = [
  {
    slug: 'hello-world',
    title: 'Hello, world: why I am writing here',
    date: '2026-10-18',
    tags: ['meta'],
    excerpt: 'What this blog is for and what I plan to write about.',
    body: `I will use this space to write about things I build and what I learn along the way.

## What to expect

- Short write-ups of projects and the decisions behind them
- Lessons from debugging and tooling
- Notes on working with enterprise data systems

\`\`\`ts
const greeting = (name: string) => \`Hello, \${name}\`
\`\`\`
`,
  },
]

export const readingTime = (text: string) => Math.max(1, Math.round(text.split(/\s+/).length / 200))
