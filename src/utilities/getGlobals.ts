import type { Config } from 'src/payload-types'

import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { unstable_cache } from 'next/cache'
import { isValidLocale } from '@/lib/i18n'
import { getDefaultLocale } from '@/lib/config'

type Global = keyof Config['globals']

async function getGlobal(slug: Global, depth = 0, locale?: string, fallbackLocale?: string) {
  const payload = await getPayload({ config: configPromise })
  const DEFAULT_LOCALE = fallbackLocale || await getDefaultLocale()

  const options: any = {
    slug,
    depth,
  }

  if (locale && await isValidLocale(locale)) {
    options.locale = locale
    options.fallbackLocale = fallbackLocale || DEFAULT_LOCALE
  }

  const global = await payload.findGlobal(options)

  return global
}

/**
 * Returns a unstable_cache function mapped with the cache tag for the slug
 */
export const getCachedGlobal = (slug: Global, depth = 0, locale?: string, fallbackLocale?: string) =>
  unstable_cache(async () => getGlobal(slug, depth, locale, fallbackLocale), [slug, locale || 'default'], {
    tags: [`global_${slug}`, locale ? `locale_${locale}` : 'locale_default'],
  })
