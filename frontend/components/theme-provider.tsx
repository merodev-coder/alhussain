'use client'

import React, { createContext, useContext, useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { THEME_STORAGE_KEY } from '@/lib/store-theme'

type Theme = 'light' | 'dark' | 'system'

type ThemeProviderContextType = {
  theme: Theme
  setTheme: (theme: Theme) => void
  resolvedTheme: 'light' | 'dark'
}

const ThemeProviderContext = createContext<ThemeProviderContextType | null>(null)

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme | null>(null)
  const [resolvedTheme, setResolvedTheme] = useState<'light' | 'dark'>('light')
  const pathname = usePathname()
  const isAdmin = pathname?.split('/')[1] === 'rezq-admin'

  useEffect(() => {
    const loadPreference = () => {
      try {
        const stored = localStorage.getItem(THEME_STORAGE_KEY)
        if (stored === 'light' || stored === 'dark' || stored === 'system') {
          setThemeState(stored)
          return
        }
      } catch {
        // Ignore storage errors
      }
      setThemeState('system')
    }
    const onStorage = (event: StorageEvent) => {
      if (event.key === THEME_STORAGE_KEY || event.key === null) loadPreference()
    }
    const frame = requestAnimationFrame(loadPreference)
    window.addEventListener('storage', onStorage)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('storage', onStorage)
    }
  }, [])

  useEffect(() => {
    const root = document.documentElement
    if (isAdmin) {
      root.classList.remove('dark')
      return
    }
    if (theme === null) return

    const applyTheme = () => {
      let active: 'light' | 'dark' = 'light'
      if (theme === 'system') {
        active = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
      } else {
        active = theme
      }

      setResolvedTheme(active)
      if (active === 'dark') {
        root.classList.add('dark')
      } else {
        root.classList.remove('dark')
      }
    }

    applyTheme()

    if (theme === 'system') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
      const handler = () => applyTheme()
      mediaQuery.addEventListener('change', handler)
      return () => mediaQuery.removeEventListener('change', handler)
    }
  }, [isAdmin, theme])

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme)
    try {
      localStorage.setItem(THEME_STORAGE_KEY, newTheme)
    } catch {
      // Ignore storage errors
    }
  }

  return (
    <ThemeProviderContext.Provider value={{ theme: theme ?? 'system', setTheme, resolvedTheme }}>
      {children}
    </ThemeProviderContext.Provider>
  )
}

export function useTheme() {
  const context = useContext(ThemeProviderContext)
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider')
  }
  return context
}
