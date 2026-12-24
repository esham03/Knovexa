import { useEffect, useMemo, useState } from 'react'
import { ThemeContext } from '../contexts'

const STORAGE_KEY = 'ks-theme-mode'
const VALID_MODES = new Set(['light', 'dark', 'system'])

function getSystemTheme() {
  if (typeof window === 'undefined' || !window.matchMedia) return 'light'
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function readStoredMode() {
  if (typeof window === 'undefined') return 'light'
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    // Default first-time visitors strictly to Light Liquid Glass
    return VALID_MODES.has(stored) ? stored : 'light'
  } catch {
    return 'light'
  }
}

export function ThemeProvider({ children }) {
  const [mode, setMode] = useState(readStoredMode)
  const [systemTheme, setSystemTheme] = useState(getSystemTheme)

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = (event) => setSystemTheme(event.matches ? 'dark' : 'light')
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])

  const resolvedTheme = mode === 'system' ? systemTheme : mode

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', resolvedTheme)
  }, [resolvedTheme])

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, mode)
    } catch {
      // Ignore storage quota/privacy mode errors
    }
  }, [mode])

  const value = useMemo(
    () => ({
      mode,
      resolvedTheme,
      isDark: resolvedTheme === 'dark',
      setThemeMode: (nextMode) => {
        if (VALID_MODES.has(nextMode)) setMode(nextMode)
      },
      toggleTheme: () => {
        setMode((prev) => {
          const current = prev === 'system' ? getSystemTheme() : prev
          return current === 'dark' ? 'light' : 'dark'
        })
      },
    }),
    [mode, resolvedTheme],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
