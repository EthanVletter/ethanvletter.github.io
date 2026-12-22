import { useCallback, useState } from 'react'

export function useTheme() {
  // dark is the default; the page is also pre-rendered at build time, where there is no document
  const [dark, setDark] = useState(() => typeof document === 'undefined' || document.documentElement.classList.contains('dark'))
  const toggle = useCallback(() => {
    const next = !document.documentElement.classList.contains('dark')
    document.documentElement.classList.toggle('dark', next)
    try {
      localStorage.setItem('theme', next ? 'dark' : 'light')
    } catch {
      // storage unavailable, theme just won't persist
    }
    setDark(next)
  }, [])
  return { dark, toggle }
}
