import { createContext, useContext } from "react"

export type Theme = "light" | "dark" | "system"

export interface ThemeContextValue {
  /** What the user picked. */
  theme: Theme
  /** What is on screen now ("system" resolved to light or dark). */
  resolvedTheme: "light" | "dark"
  setTheme: (theme: Theme) => void
}

export const ThemeContext = createContext<ThemeContextValue | null>(null)

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error("useTheme must be used inside <ThemeProvider>")
  return ctx
}
