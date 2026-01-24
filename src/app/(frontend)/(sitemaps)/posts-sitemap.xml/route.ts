import { getServerSideSitemap } from 'next-sitemap'
import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { unstable_cache } from 'next/cache'
import { isValidLocale } from '@/lib/i18n'
import { getDefaultLocale } from '@/lib/config'

const getPostsSitemap = unstable_cache(
  async () => {
    const DEFAULT_LOCALE = await getDefaultLocale()
    const payload = await getPayload({ config: configPromise })
    const SITE_URL =
      process.env.NEXT_PUBLIC_SERVER_URL ||
      process.env.VERCEL_PROJECT_PRODUCTION_URL ||
      'https://example.com'

    const results = await payload.find({
      collection: 'posts',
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
    
    for (const post of results.docs) {
      const slugData = post.slug as Record<string, string> | undefined
      if (slugData) {
        for (const [locale, slug] of Object.entries(slugData)) {
          if (await isValidLocale(locale) && slug && typeof slug === 'string') {
            // Generate canonical URLs: prefixless for default locale, prefixed for others
            const path = locale === DEFAULT_LOCALE
              ? `/posts/${slug}`
              : `/${locale}/posts/${slug}`
            
            sitemap.push({
              loc: `${SITE_URL}${path}`,
              lastmod: post.updatedAt || dateFallback,
            })
          }
        }
      }
    }

    return sitemap
  },
  ['posts-sitemap'],
  {
    tags: ['posts-sitemap', 'posts'],
    revalidate: 3600, // 1 hour
  },
)

export async function GET() {
  const sitemap = await getPostsSitemap()

  return getServerSideSitemap(sitemap)
}
