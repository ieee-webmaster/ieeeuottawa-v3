'use client'

import { createContext, use, useEffect, useSyncExternalStore, type ReactNode } from 'react'
import type { Theme, ThemeContextType, ThemePreference } from './types'
import { themeIsValid } from './types'
import { themeLocalStorageKey, darkModeQuery } from './shared'

let fallback: ThemePreference | undefined

function subscribe(update: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key !== null && event.key !== themeLocalStorageKey) return
    fallback = undefined
    update()
  }
  window.addEventListener('storage', onStorage)
  window.addEventListener('themechange', update)
  return () => {
    window.removeEventListener('storage', onStorage)
    window.removeEventListener('themechange', update)
  }
}

function subscribeSystem(update: () => void) {
  const media = window.matchMedia(darkModeQuery)
  media.addEventListener('change', update)
  return () => media.removeEventListener('change', update)
}

function getPreference(): ThemePreference {
  if (fallback) return fallback
  try {
    const stored = window.localStorage.getItem(themeLocalStorageKey)
    return themeIsValid(stored) ? stored : 'auto'
  } catch {
    return 'auto'
  }
}

function setTheme(theme: Theme | null) {
  try {
    if (theme === null) window.localStorage.removeItem(themeLocalStorageKey)
    else window.localStorage.setItem(themeLocalStorageKey, theme)
    fallback = undefined
  } catch {
    fallback = theme ?? 'auto'
  }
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
