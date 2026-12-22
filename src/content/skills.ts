// Every skill the site knows about. Set `show: true` to put it on the page, `false` to hide it.
// `daily: true` puts a shown skill under "Day to day"; the other shown skills go under "Have used in the past".
// Groups with nothing ticked are left out. Order here is the order on the page.
// Preview all of them, ticked or not, at /dev/skills while `npm run dev` runs.
//
// icon: a file in public/skills (real logos, see public/skills/credits.json),
//   or a line glyph for things without a logo: 'glyph:api' | 'glyph:pipeline' | 'glyph:printer' | 'glyph:chip'

export interface Skill {
  name: string
  icon?: string
  show: boolean
  /** used day to day: shown first, with its logo; the rest are listed under "Have used in the past" */
  daily?: boolean
}

export const skillGroups: { group: string; items: Skill[] }[] = [
  {
    group: 'Languages',
    items: [
      { name: 'TypeScript', icon: 'typescript', show: true, daily: true },
      { name: 'JavaScript', icon: 'javascript', show: true },
      { name: 'Python', icon: 'python', show: true },
      { name: 'Java', icon: 'java', show: true },
      { name: 'C++', icon: 'c-plusplus', show: true },
      { name: 'ABAP', icon: 'sap', show: true, daily: true },
      { name: 'C', icon: 'c', show: false },
      { name: 'C#', icon: 'c-sharp', show: false },
      { name: 'PHP', icon: 'php', show: true },
      { name: 'SQL', icon: 'sql', show: true },
      { name: 'HTML', icon: 'html', show: true },
      { name: 'CSS', icon: 'css', show: true },
      { name: 'Bash', icon: 'bash', show: false },
      { name: 'PowerShell', icon: 'powershell', show: false },
      { name: 'Assembly', icon: 'assembly', show: false },
      { name: 'Go', icon: 'go', show: false },
      { name: 'Rust', icon: 'rust', show: false },
      { name: 'Kotlin', icon: 'kotlin', show: false },
      { name: 'Swift', icon: 'swift', show: false },
      { name: 'Dart', icon: 'dart', show: false },
      { name: 'Ruby', icon: 'ruby', show: false },
      { name: 'Lua', icon: 'lua', show: false },
    ],
  },
  {
    group: 'Frontend',
    items: [
      { name: 'React', icon: 'react', show: true, daily: true },
      { name: 'Next.js', icon: 'nextjs', show: true, daily: true },
      { name: 'Vite', icon: 'vitejs', show: true },
      { name: 'Tailwind CSS', icon: 'tailwindcss', show: true, daily: true },
      { name: 'shadcn/ui', icon: 'shadcnui', show: true },
      { name: 'Motion', icon: 'framer', show: false },
      { name: 'React Router', icon: 'react-router', show: false },
      { name: 'Three.js', icon: 'threejs', show: false },
      { name: 'Redux', icon: 'redux', show: false },
      { name: 'Vue', icon: 'vue', show: false },
      { name: 'Angular', icon: 'angular', show: false },
      { name: 'Svelte', icon: 'svelte', show: false },
      { name: 'Sass', icon: 'sass', show: false },
      { name: 'Bootstrap', icon: 'bootstrap', show: false },
    ],
  },
  {
    group: 'Backend',
    items: [
      { name: 'Node.js', icon: 'nodejs', show: true, daily: true },
      { name: 'Prisma', icon: 'prisma', show: true, daily: true },
      { name: 'Zod', icon: 'zod', show: false },
      { name: 'REST APIs', icon: 'glyph:api', show: true },
      { name: 'Express', icon: 'express', show: false },
      { name: 'GraphQL', icon: 'graphql', show: false },
      { name: 'Django', icon: 'django', show: false },
      { name: 'Flask', icon: 'flask', show: false },
      { name: 'FastAPI', icon: 'fastapi', show: false },
      { name: 'Spring', icon: 'spring', show: false },
      { name: '.NET', icon: 'dotnet', show: false },
      { name: 'Laravel', icon: 'laravel', show: false },
    ],
  },
  {
    group: 'Databases',
    items: [
      { name: 'SQLite', icon: 'sqlite', show: true, daily: true },
      { name: 'Turso', icon: 'turso', show: true, daily: true },
      { name: 'MySQL', icon: 'mysql', show: true },
      { name: 'phpMyAdmin', icon: 'phpmyadmin', show: false },
      { name: 'PostgreSQL', icon: 'postgres', show: true },
      { name: 'MongoDB', icon: 'mongodb', show: true },
      { name: 'Redis', icon: 'redis', show: false },
      { name: 'Supabase', icon: 'supabase', show: false },
      { name: 'Firebase', icon: 'firebase', show: true },
    ],
  },
  {
    group: 'SAP and business tools',
    items: [
      { name: 'SAP S/4HANA', icon: 'sap', show: true, daily: true },
      { name: 'XSteps', icon: 'sap', show: true, daily: true },
      { name: 'PI sheets', icon: 'sap', show: false },
      { name: 'SAP PP-PI', icon: 'sap', show: false },
      { name: 'Excel', icon: 'excel', show: false },
      { name: 'Power BI', icon: 'power-bi', show: false },
      { name: 'Microsoft Teams', icon: 'teams', show: false },
      { name: 'Jira', icon: 'jira', show: false },
      { name: 'Notion', icon: 'notion', show: false },
    ],
  },
  {
    group: 'DevOps and testing',
    items: [
      { name: 'Git', icon: 'git-icon', show: true, daily: true },
      { name: 'GitHub', icon: 'github', show: true, daily: true },
      { name: 'GitHub Actions', icon: 'github-actions', show: true },
      { name: 'Docker', icon: 'docker', show: true, daily: true },
      { name: 'CI/CD', icon: 'glyph:pipeline', show: true },
      { name: 'Vitest', icon: 'vitest', show: true },
      { name: 'Jest', icon: 'jest', show: false },
      { name: 'Playwright', icon: 'playwright', show: false },
      { name: 'ESLint', icon: 'eslint', show: false },
      { name: 'Prettier', icon: 'prettier', show: true },
      { name: 'Postman', icon: 'postman', show: true },
      { name: 'npm', icon: 'npm', show: true },
      { name: 'Linux', icon: 'linux-tux', show: true },
      { name: 'Windows', icon: 'windows', show: true },
      { name: 'Vercel', icon: 'vercel', show: true, daily: true },
      { name: 'Netlify', icon: 'netlify', show: false },
      { name: 'AWS', icon: 'aws', show: false },
      { name: 'Azure', icon: 'azure', show: false },
      { name: 'NGINX', icon: 'nginx', show: false },
    ],
  },
  {
    group: 'Editors and AI',
    items: [
      { name: 'VS Code', icon: 'visual-studio-code', show: true, daily: true },
      { name: 'Claude Code', icon: 'claude-code', show: true, daily: true },
      { name: 'GitHub Copilot', icon: 'github-copilot', show: false },
      { name: 'Cursor', icon: 'cursor', show: false },
      { name: 'Visual Studio', icon: 'visual-studio', show: false },
      { name: 'IntelliJ IDEA', icon: 'intellij-idea', show: false },
      { name: 'Figma', icon: 'figma', show: false },
    ],
  },
  {
    group: 'Hardware and 3D',
    items: [
      { name: 'Arduino', icon: 'arduino', show: true },
      { name: 'ESP32', icon: 'espressif', show: true },
      { name: 'Raspberry Pi', icon: 'raspberry-pi', show: false },
      { name: 'PlatformIO', icon: 'platformio', show: false },
      { name: 'Electronics', icon: 'glyph:chip', show: false },
      { name: 'Blender', icon: 'blender', show: false },
      { name: '3D printing', icon: 'glyph:printer', show: false },
      { name: 'Fusion', icon: 'autodesk', show: false },
      { name: 'Tinkercad', icon: 'tinkercad', show: false },
      { name: 'Bambu Lab', icon: 'bambulab', show: false },
      { name: 'KiCad', icon: 'kicad', show: false },
      { name: 'Unity', icon: 'unity', show: false },
      { name: 'Unreal Engine', icon: 'unrealengine', show: false },
    ],
  },
  {
    group: 'Data',
    items: [
      { name: 'Jupyter', icon: 'jupyter', show: false },
      { name: 'NumPy', icon: 'numpy', show: false },
      { name: 'pandas', icon: 'pandas', show: false },
    ],
  },
]

// black logos, turned white in the dark theme so they stay visible
export const inkIcons = new Set([
  'autodesk', 'cursor', 'express', 'flask', 'framer', 'github-copilot', 'github', 'prisma',
  'rust', 'shadcnui', 'threejs', 'unity', 'unrealengine', 'vercel',
])

// dark logos that vanish on the dark theme: they get a small light tile there
export const tileIcons = new Set(['mysql'])
