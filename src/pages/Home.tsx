import { Hero } from '../components/Hero'
import { About, BlogPreview, Contact, Education, Experience, Projects, Skills } from '../components/sections'

export default function Home() {
  return (
    <>
      <Hero />
      <Experience />
      <Education />
      <Projects />
      <Skills />
      <BlogPreview />
      <About />
      <Contact />
    </>
  )
}
