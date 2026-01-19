import { Page, Post } from '../payload-types'

export const generateLocalizedPaths = (
  doc: Page | Post,
  collection: 'pages' | 'posts'
): string[] => {
  const paths: string[] = []
  const locales = ['en', 'de', 'es']
  
  locales.forEach((locale) => {
    // Handle localized slug (Record<string, string>) or string
    let slug: string | undefined | null
    if (doc.slug && typeof doc.slug === 'object') {
      slug = doc.slug[locale]
    } else {
      slug = doc.slug as string
    }
    
    if (!slug) return
    
    const basePath = collection === 'pages' ? '' : '/posts'
    const path = slug === 'home' && locale === 'en'
      ? '/'
      : locale === 'en' && collection === 'posts'
        ? `/posts/${slug}`  // Prefixless for default locale posts
        : `/${locale}${basePath}/${slug}`
    
    paths.push(path)
  })
  
  return paths
}