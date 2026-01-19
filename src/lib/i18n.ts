// src/lib/i18n.ts
import configPromise from '@payload-config'
import type { SanitizedConfig } from 'payload'

async function getConfig(): Promise<SanitizedConfig> {
  return await configPromise as SanitizedConfig
}

async function getSupportedLocales(): Promise<string[]> {
  const config = await getConfig()
  if (config.localization === false) {
    return ['en', 'de', 'es']
  }
  if (!config.localization) {
    return ['en', 'de', 'es']
  }
  return config.localization.locales?.map((l) => l.code) || ['en', 'de', 'es']
}

async function getDefaultLocale(): Promise<string> {
  const config = await getConfig()
  if (config.localization === false) {
    return 'en'
  }
  if (!config.localization) {
    return 'en'
  }
  return config.localization.defaultLocale || 'en'
}

// Locale is dynamic based on config
export type Locale = string

// Simple helper to batch config reads
async function getLocaleConfig() {
  const [supportedLocales, defaultLocale] = await Promise.all([
    getSupportedLocales(),
    getDefaultLocale(),
  ])
  return { supportedLocales, defaultLocale }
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