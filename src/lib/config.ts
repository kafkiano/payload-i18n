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

/**
 * Validates that environment variables match the runtime configuration
 * This ensures consistency between build-time and runtime configuration
 */
export async function validateConfigConsistency() {
  const { defaultLocale, locales } = await getLocalizationConfig()
  const envLocale = process.env.NEXT_PUBLIC_DEFAULT_LOCALE
  const envLocales = process.env.NEXT_PUBLIC_SUPPORTED_LOCALES
  
  if (envLocale && envLocale !== defaultLocale) {
    console.warn(`Configuration mismatch: env DEFAULT_LOCALE=${envLocale}, config=${defaultLocale}`)
  }
  
  // Validate supported locales if provided
  if (envLocales) {
    let parsedEnvLocales: string[]
    try {
      parsedEnvLocales = JSON.parse(envLocales) as string[]
      if (!Array.isArray(parsedEnvLocales)) {
        parsedEnvLocales = envLocales.split(',').map(s => s.trim()).filter(Boolean)
      }
    } catch {
      parsedEnvLocales = envLocales.split(',').map(s => s.trim()).filter(Boolean)
    }
    
    // Check if all env locales are in config
    const missingLocales = parsedEnvLocales.filter(locale => !locales.includes(locale))
    if (missingLocales.length > 0) {
      console.warn(`Configuration mismatch: env SUPPORTED_LOCALES contains locales not in config: ${missingLocales.join(', ')}`)
    }
  }
}