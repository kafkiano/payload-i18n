// src/lib/i18n.ts
// Simplified i18n utilities using centralized config
import { getDefaultLocale, getSupportedLocales, getDefaultLocaleSync, getSupportedLocalesSync, isValidLocaleSync } from './config'

// Locale is dynamic based on config
export type Locale = string

// Batch config reads for efficiency
let localeConfigCache: { supportedLocales: string[]; defaultLocale: string } | null = null
async function getLocaleConfig() {
  if (localeConfigCache) {
    return localeConfigCache
  }
  
  const [supportedLocales, defaultLocale] = await Promise.all([
    getSupportedLocales(),
    getDefaultLocale(),
  ])
  
  localeConfigCache = { supportedLocales, defaultLocale }
  return localeConfigCache
}

export async function getValidLocales(): Promise<readonly string[]> {
  const { supportedLocales } = await getLocaleConfig()
  return supportedLocales
}

export async function getDefaultLocaleValue(): Promise<string> {
  const { defaultLocale } = await getLocaleConfig()
  return defaultLocale
}

export async function isValidLocale(locale: string): Promise<boolean> {
  const { supportedLocales } = await getLocaleConfig()
  return supportedLocales.includes(locale)
}

export async function assertValidLocale(locale: string): Promise<void> {
  if (!(await isValidLocale(locale))) {
    const { supportedLocales } = await getLocaleConfig()
    throw new Error(`Invalid locale: ${locale}. Must be one of: ${supportedLocales.join(', ')}`)
  }
}

export async function getLocaleFromPath(pathname: string): Promise<string | null> {
  const segments = pathname.split('/').filter(Boolean)
  if (segments.length === 0) {
    return await getDefaultLocaleValue()
  }
  
  const firstSegment = segments[0]
  return (await isValidLocale(firstSegment)) ? firstSegment : null
}

export async function removeLocaleFromPath(pathname: string): Promise<string> {
  const locale = await getLocaleFromPath(pathname)
  if (!locale) return pathname
  
  return pathname.replace(`/${locale}`, '') || '/'
}

export async function addLocaleToPath(pathname: string, locale: string): Promise<string> {
  const DEFAULT_LOCALE = await getDefaultLocaleValue()
  if (locale === DEFAULT_LOCALE) return pathname
  
  const normalizedPath = pathname.startsWith('/') ? pathname : `/${pathname}`
  return `/${locale}${normalizedPath}`
}

// Sync versions for hot paths
export function getDefaultLocaleValueSync(): string {
  return getDefaultLocaleSync()
}

export function getSupportedLocalesValueSync(): string[] {
  return getSupportedLocalesSync()
}

export { isValidLocaleSync }