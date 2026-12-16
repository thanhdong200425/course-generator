import { useCallback, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react"
import { ThemeContext, type Theme } from "./theme-context"

const STORAGE_KEY = "tm-theme"
const DARK_QUERY = "(prefers-color-scheme: dark)"

function readStoredTheme(): Theme {
  const value = localStorage.getItem(STORAGE_KEY)
  return value === "light" || value === "dark" || value === "system" ? value : "system"
}

function subscribeToSystemTheme(onChange: () => void) {
  const mql = window.matchMedia(DARK_QUERY)
  mql.addEventListener("change", onChange)
  return () => mql.removeEventListener("change", onChange)
}

const getSystemIsDark = () => window.matchMedia(DARK_QUERY).matches

/**
 * Puts the class "light" or "dark" on <html>. The tokens in index.css read that class.
 * The choice is saved in localStorage under "tm-theme". "system" follows the OS setting live.
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(readStoredTheme)
  const systemIsDark = useSyncExternalStore(subscribeToSystemTheme, getSystemIsDark)
  const resolvedTheme = theme === "system" ? (systemIsDark ? "dark" : "light") : theme

  useEffect(() => {
    const root = document.documentElement
    root.classList.remove("light", "dark")
    root.classList.add(resolvedTheme)
    root.style.colorScheme = resolvedTheme
  }, [resolvedTheme])

  const setTheme = useCallback((next: Theme) => {
    localStorage.setItem(STORAGE_KEY, next)
    setThemeState(next)
  }, [])

  const value = useMemo(() => ({ theme, resolvedTheme, setTheme }), [theme, resolvedTheme, setTheme])

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
