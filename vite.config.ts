import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig, type Plugin } from 'vite'

// dev server only: /dev/skills posts { name, show } or { name, daily } here and it is written into src/content/skills.ts
function skillTicks(): Plugin {
  const file = resolve(__dirname, 'src/content/skills.ts')
  return {
    name: 'skill-ticks',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__skills', (req, res) => {
        if (req.method !== 'POST') return void res.writeHead(405).end()
        let body = ''
        req.on('data', (c) => (body += c))
        req.on('end', () => {
          try {
            // { name, show } shows or hides a skill; { name, daily } marks it as used day to day
            const { name, show, daily } = JSON.parse(body) as { name: string; show?: boolean; daily?: boolean }
            const quoted = `name: '${name.replace(/'/g, "\\'")}'`
            const lines = readFileSync(file, 'utf8').split('\n')
            const i = lines.findIndex((l) => l.includes(quoted) && /show: (true|false)/.test(l))
            if (i < 0) return void res.writeHead(404).end('skill not found')
            if (show !== undefined) lines[i] = lines[i].replace(/show: (true|false)/, `show: ${Boolean(show)}`)
            if (daily !== undefined) {
              lines[i] = lines[i].replace(/, daily: (true|false)/, '')
              if (daily) lines[i] = lines[i].replace(/show: (true|false)/, '$&, daily: true')
            }
            writeFileSync(file, lines.join('\n'))
            res.writeHead(204).end()
          } catch (e) {
            res.writeHead(400).end(String(e))
          }
        })
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), skillTicks()],
})
