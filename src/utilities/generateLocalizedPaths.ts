import { Page, Post } from '../payload-types'
import configPromise from '@payload-config'
import type { SanitizedConfig } from 'payload'

async function getDefaultLocale() {
  const config = await configPromise as SanitizedConfig
  if (config.localization === false) {
    return 'en'
  }
  if (!config.localization) {
    return 'en'
  }
  return config.localization.defaultLocale || 'en'
}

async function getSupportedLocales() {
  const config = await configPromise as SanitizedConfig
  if (config.localization === false) {
    return ['en', 'de', 'es']
  }
  if (!config.localization) {
    return ['en', 'de', 'es']
  }
  return config.localization.locales?.map((l) => l.code) || ['en', 'de', 'es']
}

export const generateLocalizedPaths = async (
  doc: Page | Post,
  collection: 'pages' | 'posts'
): Promise<string[]> => {
  const paths: string[] = []
  const [DEFAULT_LOCALE, SUPPORTED_LOCALES] = await Promise.all([
    getDefaultLocale(),
    getSupportedLocales(),
  ])
  
  SUPPORTED_LOCALES.forEach((locale: string) => {
    // Handle localized slug (Record<string, string>) or string
    let slug: string | undefined | null
    if (doc.slug && typeof doc.slug === 'object') {
      slug = doc.slug[locale]
    } else {
      slug = doc.slug as string
    }
    
    if (!slug) return
    
    const basePath = collection === 'pages' ? '' : '/posts'
    const path = slug === 'home' && locale === DEFAULT_LOCALE
      ? '/'
      : locale === DEFAULT_LOCALE && collection === 'posts'
        ? `/posts/${slug}`  // Prefixless for default locale posts
        : `/${locale}${basePath}/${slug}`
    
    paths.push(path)
  })
  
  return paths
}