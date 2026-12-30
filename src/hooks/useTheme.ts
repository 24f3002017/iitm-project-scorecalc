import { useLayoutEffect, useState } from 'react'

type Theme = 'light' | 'dark'

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() =>
    document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light',
  )
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  function toggle() {
    const nextTheme = theme === 'dark' ? 'light' : 'dark'
    setTheme(nextTheme)
    try {
      // Match the first-paint script. The old key also stored automatic system defaults.
      localStorage.setItem('iitm-project-calculator-theme', nextTheme)
    } catch {
      // The toggle still works for this visit when persistent storage is unavailable.
    }
  }

  return { theme, toggle }
}
