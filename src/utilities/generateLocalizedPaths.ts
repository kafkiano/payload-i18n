import { Page, Post } from '../payload-types'
import { getDefaultLocale, getSupportedLocales } from '@/lib/config'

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