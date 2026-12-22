import { useEffect, useState } from 'react'

export function useScrollSpy(ids: string[], enabled: boolean) {
  const [active, setActive] = useState('')
  useEffect(() => {
    if (!enabled) {
      setActive('')
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const id = e.target.id
          if (e.isIntersecting) setActive(id)
          // left the band by scrolling up (the section is now below it): back to the section above, or none
          else if (e.boundingClientRect.top > 0) setActive((a) => (a === id ? (ids[ids.indexOf(id) - 1] ?? '') : a))
        }
      },
      { rootMargin: '-40% 0px -55% 0px' },
    )
    ids.forEach((id) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [ids, enabled])
  return active
}
