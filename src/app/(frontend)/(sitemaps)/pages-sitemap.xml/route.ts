import { getServerSideSitemap } from 'next-sitemap'
import { getPayload } from 'payload'
import config from '@payload-config'
import { unstable_cache } from 'next/cache'
import { isValidLocale } from '@/lib/i18n'

const getPagesSitemap = unstable_cache(
  async () => {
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
    const locales = ['en', 'de', 'es'] as const
    locales.forEach((locale) => {
      // Generate canonical URLs: prefixless for English, prefixed for others
      const searchPath = locale === 'en' ? '/search' : `/${locale}/search`
      const postsPath = locale === 'en' ? '/posts' : `/${locale}/posts`
      
      sitemap.push({
        loc: `${SITE_URL}${searchPath}`,
        lastmod: dateFallback,
      })
      sitemap.push({
        loc: `${SITE_URL}${postsPath}`,
        lastmod: dateFallback,
      })
    })

    // Add localized pages
    results.docs.forEach((page) => {
      const slugData = page.slug as Record<string, string> | undefined
      if (slugData) {
        Object.entries(slugData).forEach(([locale, slug]) => {
          if (isValidLocale(locale) && slug && typeof slug === 'string') {
            const isHome = slug === 'home'
            // Generate canonical URLs: prefixless for English, prefixed for others
            let path: string
            if (isHome) {
              path = locale === 'en' ? '/' : `/${locale}/`
            } else {
              path = locale === 'en' ? `/${slug}` : `/${locale}/${slug}`
            }
            
            sitemap.push({
              loc: `${SITE_URL}${path}`,
              lastmod: page.updatedAt || dateFallback,
            })
          }
        })
      }
    })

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
