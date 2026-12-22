import { lazy, Suspense, useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { SiteSea } from './components/SiteSea'
import Home from './pages/Home'

const ProjectDetail = lazy(() => import('./pages/ProjectDetail'))
const BlogIndex = lazy(() => import('./pages/BlogIndex'))
const BlogPost = lazy(() => import('./pages/BlogPost'))
const NotFound = lazy(() => import('./pages/NotFound'))
// dev only: the hero background held still for recording the car video (src/dev/HeroCapture.tsx)
const HeroCapture = import.meta.env.DEV ? lazy(() => import('./dev/HeroCapture')) : null
// dev only: every skill with its icon, ticked or not (src/dev/SkillsPreview.tsx)
const SkillsPreview = import.meta.env.DEV ? lazy(() => import('./dev/SkillsPreview')) : null

function ScrollManager() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      // wait a frame so the target section has rendered after navigation
      requestAnimationFrame(() => document.getElementById(hash.slice(1))?.scrollIntoView())
    } else {
      window.scrollTo(0, 0)
    }
  }, [pathname, hash])
  return null
}

export default function App() {
  return (
    <>
      <ScrollManager />
      <Header />
      <div className="relative isolate overflow-x-clip">
        <SiteSea hover />
        <main id="main">
          <Suspense fallback={null}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/projects/:slug" element={<ProjectDetail />} />
              <Route path="/blog" element={<BlogIndex />} />
              <Route path="/blog/:slug" element={<BlogPost />} />
              {HeroCapture && <Route path="/dev/hero-capture" element={<HeroCapture />} />}
              {SkillsPreview && <Route path="/dev/skills" element={<SkillsPreview />} />}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </main>
        <Footer />
      </div>
    </>
  )
}
