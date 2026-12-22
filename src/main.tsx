import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.tsx'

const root = document.getElementById('root')!
const app = (
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
)
// the home page arrives pre-rendered (scripts/prerender.mjs): take over that HTML; any other page is built here
if (root.hasChildNodes()) hydrateRoot(root, app)
else createRoot(root).render(app)
