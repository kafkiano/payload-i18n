// src/lib/config.ts
// Centralized configuration utility with proper typing and caching
import configPromise from '@payload-config'
import type { SanitizedConfig } from 'payload'

// Cache the resolved config to avoid multiple awaits
let cachedConfig: SanitizedConfig | null = null

/**
 * Get the sanitized Payload config with proper typing
 * Caches the result after first call
 */
export async function getConfig(): Promise<SanitizedConfig> {
  if (cachedConfig) {
    return cachedConfig
  }
  
  // Type assertion is still needed here but isolated to this single location
  const config = await configPromise as SanitizedConfig
  cachedConfig = config
  return config
}

/**
 * Get localization configuration - throws error if configuration is invalid
 */
export async function getLocalizationConfig() {
  const config = await getConfig()
  
  if (config.localization === false) {
    throw new Error('Localization is disabled in Payload config. Cannot determine locales.')
  }
  
  if (!config.localization) {
    throw new Error('Localization configuration is missing in Payload config.')
  }
  
  const defaultLocale = config.localization.defaultLocale
  const locales = config.localization.locales?.map((l) => l.code)
  
  if (!defaultLocale) {
    throw new Error('defaultLocale is not defined in Payload localization config.')
  }
  
  if (!locales || locales.length === 0) {
    throw new Error('No locales defined in Payload localization config.')
  }
  
  return {
    defaultLocale,
    locales,
    localizationEnabled: true,
  }
}

/**
 * Get default locale from config
 */
export async function getDefaultLocale(): Promise<string> {
  const { defaultLocale } = await getLocalizationConfig()
  return defaultLocale
}

/**
 * Get supported locales from config
 */
export async function getSupportedLocales(): Promise<string[]> {
  const { locales } = await getLocalizationConfig()
  return locales
}

// Sync versions for hot paths (requires environment variables)
// These read from environment variables set at build time

/**
 * Sync version of default locale (reads from environment variable)
 * Throws error if environment variable is not set
 */
export function getDefaultLocaleSync(): string {
  const locale = process.env.NEXT_PUBLIC_DEFAULT_LOCALE
  if (!locale) {
    throw new Error('NEXT_PUBLIC_DEFAULT_LOCALE environment variable is not set.')
  }
  return locale
}

/**
 * Sync version of supported locales (reads from environment variable)
 * Throws error if environment variable is not set or invalid
 * Supports both JSON array (["en","de","es"]) and comma-separated string ("en,de,es")
 */
export function getSupportedLocalesSync(): string[] {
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
}

/**
 * Check if a locale is valid (sync version)
 */
export function isValidLocaleSync(locale: string): boolean {
  return getSupportedLocalesSync().includes(locale)
}