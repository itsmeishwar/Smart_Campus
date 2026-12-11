import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import {
  DEFAULT_MODE,
  DEFAULT_PALETTE,
  THEME_STORAGE_KEY,
  isPalette,
  normalizeMode,
  themeColors,
  themeCssVars,
} from '../theme/palettes'

const ThemeContext = createContext(null)

/**
 * State shape: { palette, mode }.
 *  - palette is the institution colour combination (admin-controlled, shared by everyone)
 *  - mode is light/dark (toggle available to every role, remembered per browser)
 */
function readStoredTheme() {
  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!parsed) return null
    return {
      palette: isPalette(parsed.palette) ? parsed.palette : DEFAULT_PALETTE,
      mode: normalizeMode(parsed.mode),
    }
  } catch {
    return null
  }
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => readStoredTheme() || { palette: DEFAULT_PALETTE, mode: DEFAULT_MODE })

  // Persist + apply. Every setter routes through here so nothing can drift.
  const commit = useCallback(next => {
    const safe = {
      palette: isPalette(next.palette) ? next.palette : DEFAULT_PALETTE,
      mode: normalizeMode(next.mode),
    }
    setTheme(safe)
    try { localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(safe)) } catch { /* storage may be blocked */ }
  }, [])

  const setPalette = useCallback(palette => {
    setTheme(current => {
      const safe = { palette: isPalette(palette) ? palette : DEFAULT_PALETTE, mode: current.mode }
      try { localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(safe)) } catch { /* ignore */ }
      return safe
    })
  }, [])

  const setMode = useCallback(mode => {
    setTheme(current => {
      const safe = { palette: current.palette, mode: normalizeMode(mode) }
      try { localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(safe)) } catch { /* ignore */ }
      return safe
    })
  }, [])

  const toggleMode = useCallback(() => {
    setTheme(current => {
      const safe = { palette: current.palette, mode: current.mode === 'dark' ? 'light' : 'dark' }
      try { localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(safe)) } catch { /* ignore */ }
      return safe
    })
  }, [])

  // Apply tokens to <html> whenever the palette or mode changes.
  useEffect(() => {
    const root = document.documentElement
    Object.entries(themeCssVars(theme.palette, theme.mode)).forEach(([key, value]) => {
      root.style.setProperty(key, value)
    })
    root.dataset.theme = theme.palette
    root.dataset.mode = theme.mode
    root.style.colorScheme = theme.mode
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', themeColors(theme.palette, theme.mode).bg)
  }, [theme])

  // Follow changes made in another tab (e.g. admin changes colour in one tab).
  useEffect(() => {
    const onStorage = event => {
      if (event.key !== THEME_STORAGE_KEY || !event.newValue) return
      try {
        const parsed = JSON.parse(event.newValue)
        if (parsed && isPalette(parsed.palette)) {
          setTheme({ palette: parsed.palette, mode: normalizeMode(parsed.mode) })
        }
      } catch { /* ignore malformed payloads */ }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const value = useMemo(() => ({
    palette: theme.palette,
    mode: theme.mode,
    isDark: theme.mode === 'dark',
    colors: themeColors(theme.palette, theme.mode),
    setTheme: commit,
    setPalette,
    setMode,
    toggleMode,
  }), [theme, commit, setPalette, setMode, toggleMode])

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export const useTheme = () => useContext(ThemeContext)
