import { getServerSideSitemap } from 'next-sitemap'
import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { unstable_cache } from 'next/cache'
import { isValidLocale } from '@/lib/i18n'
import type { SanitizedConfig } from 'payload'

const getPagesSitemap = unstable_cache(
  async () => {
    const config = await configPromise as SanitizedConfig
    const DEFAULT_LOCALE = config.localization === false
      ? 'en'
      : config.localization?.defaultLocale || 'en'
    const SUPPORTED_LOCALES = config.localization === false
      ? ['en', 'de', 'es']
      : config.localization?.locales?.map((l) => l.code) || ['en', 'de', 'es']
    const payload = await getPayload({ config })
    const SITE_URL =
      process.env.NEXT_PUBLIC_SERVER_URL ||
      process.env.VERCEL_PROJECT_PRODUCTION_URL ||
      'https://example.com'

    const results = await payload.find({
      collection: 'pages',
      overrideAccess: false,
      draft: false,
      depth: 0,
      limit: 1000,
      pagination: false,
      locale: 'all', // Get all locale variations
      where: {
        _status: {
          equals: 'published',
        },
      },
      select: {
        slug: true,
        updatedAt: true,
      },
    })

    const dateFallback = new Date().toISOString()

    const sitemap: Array<{ loc: string; lastmod: string }> = []
    
    // Add default pages for each locale
    const locales = SUPPORTED_LOCALES as readonly string[]
    for (const locale of locales) {
      // Generate canonical URLs: prefixless for default locale, prefixed for others
      const searchPath = locale === DEFAULT_LOCALE ? '/search' : `/${locale}/search`
      const postsPath = locale === DEFAULT_LOCALE ? '/posts' : `/${locale}/posts`
      
      sitemap.push({
        loc: `${SITE_URL}${searchPath}`,
        lastmod: dateFallback,
      })
      sitemap.push({
        loc: `${SITE_URL}${postsPath}`,
        lastmod: dateFallback,
      })
    }

    // Add localized pages
    for (const page of results.docs) {
      const slugData = page.slug as Record<string, string> | undefined
      if (slugData) {
        for (const [locale, slug] of Object.entries(slugData)) {
          if (await isValidLocale(locale) && slug && typeof slug === 'string') {
            const isHome = slug === 'home'
            // Generate canonical URLs: prefixless for default locale, prefixed for others
            let path: string
            if (isHome) {
              path = locale === DEFAULT_LOCALE ? '/' : `/${locale}/`
            } else {
              path = locale === DEFAULT_LOCALE ? `/${slug}` : `/${locale}/${slug}`
            }
            
            sitemap.push({
              loc: `${SITE_URL}${path}`,
              lastmod: page.updatedAt || dateFallback,
            })
          }
        }
      }
    }

    return sitemap
  },
  ['pages-sitemap'],
  {
    tags: ['pages-sitemap'],
  },
)

export async function GET() {
  const sitemap = await getPagesSitemap()

  return getServerSideSitemap(sitemap)
}
