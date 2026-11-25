import * as React from "react"

type Theme = "dark" | "light" | "system"
type ResolvedTheme = "dark" | "light"

type ThemeProviderProps = {
  children: React.ReactNode
  defaultTheme?: Theme
  storageKey?: string
  disableTransitionOnChange?: boolean
}

type ThemeProviderState = {
  theme: Theme
  setTheme: (theme: Theme) => void
  setFallback: (theme: Theme) => void
}

const COLOR_SCHEME_QUERY = "(prefers-color-scheme: dark)"
const THEME_VALUES: Theme[] = ["dark", "light", "system"]

const ThemeProviderContext = React.createContext<
  ThemeProviderState | undefined
>(undefined)

function isTheme(value: string | null): value is Theme {
  if (value === null) {
    return false
  }

  return THEME_VALUES.includes(value as Theme)
}

function getSystemTheme(): ResolvedTheme {
  if (window.matchMedia(COLOR_SCHEME_QUERY).matches) {
    return "dark"
  }

  return "light"
}

function disableTransitionsTemporarily() {
  const style = document.createElement("style")
  style.appendChild(
    document.createTextNode(
      "*,*::before,*::after{-webkit-transition:none!important;transition:none!important}"
    )
  )
  document.head.appendChild(style)

  return () => {
    window.getComputedStyle(document.body)
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        style.remove()
      })
    })
  }
}

export function ThemeProvider({
  children,
  defaultTheme = "system",
  storageKey = "theme",
  disableTransitionOnChange = true,
  ...props
}: ThemeProviderProps) {
  // What the person picked, if anything. Until they pick, the area they are
  // in decides (a hotel's default mode); that default is never saved as theirs.
  const [chosen, setChosen] = React.useState<Theme | null>(() => {
    const storedTheme = localStorage.getItem(storageKey)
    return isTheme(storedTheme) ? storedTheme : null
  })
  const [fallback, setFallback] = React.useState<Theme>(defaultTheme)
  const theme = chosen ?? fallback

  const setTheme = React.useCallback(
    (nextTheme: Theme) => {
      localStorage.setItem(storageKey, nextTheme)
      setChosen(nextTheme)
    },
    [storageKey]
  )

  const hasPaintedRef = React.useRef(false)

  const applyTheme = React.useCallback(
    (nextTheme: Theme) => {
      const root = document.documentElement
      const resolvedTheme =
        nextTheme === "system" ? getSystemTheme() : nextTheme

      const swap = () => {
        const restoreTransitions = disableTransitionOnChange
          ? disableTransitionsTemporarily()
          : null

        root.classList.remove("light", "dark")
        root.classList.add(resolvedTheme)

        if (restoreTransitions) {
          restoreTransitions()
        }
      }

      // A theme change after first paint cross-fades the whole page through a
      // view transition instead of cutting from light to dark in one frame.
      // Per-element transitions stay disabled inside the swap so nothing
      // animates twice. The first application on mount, browsers without the
      // API, and people who asked for reduced motion all take the cut.
      const crossFade =
        hasPaintedRef.current &&
        root.classList.contains(resolvedTheme === "dark" ? "light" : "dark") &&
        typeof document.startViewTransition === "function" &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches
      hasPaintedRef.current = true

      if (crossFade) {
        document.startViewTransition(swap)
        return
      }

      swap()
    },
    [disableTransitionOnChange]
  )

  React.useEffect(() => {
    applyTheme(theme)

    if (theme !== "system") {
      return undefined
    }

    const mediaQuery = window.matchMedia(COLOR_SCHEME_QUERY)
    const handleChange = () => {
      applyTheme("system")
    }

    mediaQuery.addEventListener("change", handleChange)

    return () => {
      mediaQuery.removeEventListener("change", handleChange)
    }
  }, [theme, applyTheme])

  // The template shipped a bare "d" keypress here as a theme toggle. Removed:
  // unmodified letters belong to the focused screen, and someone typing "d"
  // must not repaint the application. Theme is changed from the
  // header menu, and every real shortcut goes through the registry in
  // lib/keyboard so that duplicates are caught and hints are rendered.

  React.useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      if (event.storageArea !== localStorage) {
        return
      }

      if (event.key !== storageKey) {
        return
      }

      setChosen(isTheme(event.newValue) ? event.newValue : null)
    }

    window.addEventListener("storage", handleStorageChange)

    return () => {
      window.removeEventListener("storage", handleStorageChange)
    }
  }, [storageKey])

  const value = React.useMemo(
    () => ({
      theme,
      setTheme,
      setFallback,
    }),
    [theme, setTheme]
  )

  return (
    <ThemeProviderContext.Provider {...props} value={value}>
      {children}
    </ThemeProviderContext.Provider>
  )
}

export const useTheme = () => {
  const context = React.useContext(ThemeProviderContext)

  if (context === undefined) {
    throw new Error("useTheme must be used within a ThemeProvider")
  }

  return context
}

/** The light/dark mode to show while the person has not picked one: a hotel's default. */
export function useThemeFallback(mode: Theme) {
  const { setFallback } = useTheme()
  React.useEffect(() => {
    setFallback(mode)
    return () => {
      setFallback("system")
    }
  }, [mode, setFallback])
}
