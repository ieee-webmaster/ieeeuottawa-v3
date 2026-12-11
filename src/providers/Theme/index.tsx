'use client'

import { createContext, use, useEffect, useSyncExternalStore, type ReactNode } from 'react'
import type { Theme, ThemeContextType, ThemePreference } from './types'
import { themeIsValid } from './types'
import { themeLocalStorageKey, darkModeQuery } from './shared'

function subscribe(update: () => void) {
  window.addEventListener('storage', update)
  window.addEventListener('themechange', update)
  return () => {
    window.removeEventListener('storage', update)
    window.removeEventListener('themechange', update)
  }
}

function subscribeSystem(update: () => void) {
  const media = window.matchMedia(darkModeQuery)
  media.addEventListener('change', update)
  return () => media.removeEventListener('change', update)
}

function getPreference(): ThemePreference {
  const stored = window.localStorage.getItem(themeLocalStorageKey)
  return themeIsValid(stored) ? stored : 'auto'
}

function setTheme(theme: Theme | null) {
  if (theme === null) window.localStorage.removeItem(themeLocalStorageKey)
  else window.localStorage.setItem(themeLocalStorageKey, theme)
  window.dispatchEvent(new Event('themechange'))
}

const ThemeContext = createContext<ThemeContextType>({ setTheme })

export function ThemeProvider({ children }: { children: ReactNode }) {
  const preference = useSyncExternalStore(subscribe, getPreference, () => undefined)
  const dark = useSyncExternalStore(
    subscribeSystem,
    () => window.matchMedia(darkModeQuery).matches,
    () => false,
  )
  const theme = preference === 'auto' ? (dark ? 'dark' : 'light') : preference

  useEffect(() => {
    if (theme) document.documentElement.dataset.theme = theme
  }, [theme])

  return <ThemeContext value={{ preference, setTheme, theme }}>{children}</ThemeContext>
}

export const useTheme = () => use(ThemeContext)
