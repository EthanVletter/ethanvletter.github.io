import { Hero } from '../components/Hero'
import { About, Contact, Education, Experience, Projects, Skills } from '../components/sections'

export default function Home() {
  return (
    <>
      <Hero />
      <Experience />
      <Education />
      <Projects />
      <Skills />
      <About />
      <Contact />
    </>
  )
}
