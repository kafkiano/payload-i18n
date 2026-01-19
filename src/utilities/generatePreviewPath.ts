import { PayloadRequest, CollectionSlug } from 'payload'
import { getServerSideURL } from './getURL'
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

const collectionPrefixMap: Partial<Record<CollectionSlug, string>> = {
  posts: '/posts',
  pages: '',
}

type Props = {
  collection: keyof typeof collectionPrefixMap
  slug: string | Record<string, string>
  req: PayloadRequest
  locale?: string
}

export const generatePreviewPath = async ({ collection, slug, req, locale }: Props) => {
  const DEFAULT_LOCALE = await getDefaultLocale()
  const actualLocale = locale || DEFAULT_LOCALE
  
  // Allow empty strings, e.g. for the homepage
  if (slug === undefined || slug === null) {
    return null
  }

  // Handle localized slug (Record<Locale, string>)
  const slugValue = typeof slug === 'object' ? slug[actualLocale] || slug[DEFAULT_LOCALE] || '' : slug
  
  if (!slugValue) {
    return null
  }

  // Encode to support slugs with special characters
  const encodedSlug = encodeURIComponent(slugValue)

  // Build path with locale prefix
  const localePrefix = actualLocale === DEFAULT_LOCALE ? '' : `/${actualLocale}`
  const path = `${localePrefix}${collectionPrefixMap[collection]}/${encodedSlug}`

  const baseUrl = getServerSideURL()
  return `${baseUrl}${path}`
}
