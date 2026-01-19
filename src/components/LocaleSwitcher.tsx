// src/components/LocaleSwitcher.tsx
'use client'

import { usePathname, useRouter } from 'next/navigation'

// Get supported locales from environment variable - throw error if missing
// Supports both JSON array (["en","de","es"]) and comma-separated string ("en,de,es")
const SUPPORTED_LOCALES = (() => {
  const envValue = process.env.NEXT_PUBLIC_SUPPORTED_LOCALES
  if (!envValue) {
    throw new Error('NEXT_PUBLIC_SUPPORTED_LOCALES environment variable is not set.')
  }
  
  // Try to parse as JSON first
  try {
    const locales = JSON.parse(envValue) as string[]
    if (!Array.isArray(locales) || locales.length === 0) {
      throw new Error('NEXT_PUBLIC_SUPPORTED_LOCALES must be a non-empty JSON array.')
    }
    return locales
  } catch {
    // If JSON parsing fails, try comma-separated string
    const locales = envValue.split(',').map(s => s.trim()).filter(Boolean)
    if (locales.length === 0) {
      throw new Error('NEXT_PUBLIC_SUPPORTED_LOCALES must be a non-empty comma-separated list or JSON array.')
    }
    return locales
  }
})()

type Locale = string

export function LocaleSwitcher({ currentLocale }: { currentLocale: string }) {
  const pathname = usePathname()
  const router = useRouter()

  // Remove current locale from pathname using dynamic regex
  const localePattern = SUPPORTED_LOCALES.join('|')
  const pathWithoutLocale = pathname.replace(new RegExp(`^/(${localePattern})`), '') || '/'

  // Map locale codes to display names
  const getLocaleDisplayName = (locale: string): string => {
    switch (locale) {
      case 'en': return 'English'
      case 'de': return 'Deutsch'
      case 'es': return 'Español'
      default: return locale.toUpperCase()
    }
  }

  return (
    <div className="locale-switcher">
      <select
        value={currentLocale}
        onChange={(e) => {
          const newLocale = e.target.value
          router.push(`/${newLocale}${pathWithoutLocale}`)
        }}
        className="px-3 py-1 border rounded"
      >
        {SUPPORTED_LOCALES.map((locale: Locale) => (
          <option key={locale} value={locale}>
            {getLocaleDisplayName(locale)}
          </option>
        ))}
      </select>
    </div>
  )
}