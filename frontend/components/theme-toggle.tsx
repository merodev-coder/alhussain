'use client'

import React from 'react'
import { Sun, Moon } from 'lucide-react'
import { useTheme } from './theme-provider'

export function ThemeToggle({ className }: { className?: string }) {
  const { setTheme } = useTheme()

  const toggleTheme = () => {
    setTheme(document.documentElement.classList.contains('dark') ? 'light' : 'dark')
  }

  return (
    <button
      onClick={toggleTheme}
      className={`p-2 rounded-full hover:bg-surface-1 transition-colors flex items-center justify-center border border-hairline focus:outline-none ${
        className || ''
      }`}
      aria-label="تغيير المظهر"
    >
      <Moon aria-hidden="true" className="theme-icon-dark size-5 text-brand-primary" />
      <Sun aria-hidden="true" className="theme-icon-light size-5 text-brand-primary" />
    </button>
  )
}
