import type { Config } from 'src/payload-types'

import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { unstable_cache } from 'next/cache'
import { isValidLocale } from '@/lib/i18n'

type Global = keyof Config['globals']

async function getGlobal(slug: Global, depth = 0, locale?: string, fallbackLocale = 'en') {
  const payload = await getPayload({ config: configPromise })

  const options: any = {
    slug,
    depth,
  }

  if (locale && isValidLocale(locale)) {
    options.locale = locale
    options.fallbackLocale = fallbackLocale
  }

  const global = await payload.findGlobal(options)

  return global
}

/**
 * Returns a unstable_cache function mapped with the cache tag for the slug
 */
export const getCachedGlobal = (slug: Global, depth = 0, locale?: string, fallbackLocale = 'en') =>
  unstable_cache(async () => getGlobal(slug, depth, locale, fallbackLocale), [slug, locale || 'default'], {
    tags: [`global_${slug}`, locale ? `locale_${locale}` : 'locale_default'],
  })
