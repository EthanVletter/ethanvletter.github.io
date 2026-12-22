import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import App from './App.tsx'

/**
 * Renders a page to HTML at build time (scripts/prerender.mjs), so the browser can show it before the app's script has
 * loaded. main.tsx then picks up that HTML (hydrates) instead of building the page again.
 */
export function render(url: string) {
  return renderToString(
    <StrictMode>
      <StaticRouter location={url}>
        <App />
      </StaticRouter>
    </StrictMode>,
  )
}

