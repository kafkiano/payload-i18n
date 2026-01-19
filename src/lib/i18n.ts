// src/lib/i18n.ts
export const VALID_LOCALES = ['en', 'de', 'es'] as const
export type Locale = typeof VALID_LOCALES[number]

export function isValidLocale(locale: string): locale is Locale {
  return VALID_LOCALES.includes(locale as Locale)
}

export function assertValidLocale(locale: string): asserts locale is Locale {
  if (!isValidLocale(locale)) {
    throw new Error(`Invalid locale: ${locale}. Must be one of: ${VALID_LOCALES.join(', ')}`)
  }
}

export function getLocaleFromPath(path: string): Locale | null {
  const match = path.match(/^\/(en|de|es)(\/|$)/)
  return match ? (match[1] as Locale) : null
}

export function removeLocaleFromPath(path: string): string {
  return path.replace(/^\/(en|de|es)/, '') || '/'
}

export function addLocaleToPath(path: string, locale: Locale): string {
  const cleanPath = path.startsWith('/') ? path : `/${path}`
  const pathWithoutLocale = removeLocaleFromPath(cleanPath)
  return `/${locale}${pathWithoutLocale === '/' ? '' : pathWithoutLocale}`
}