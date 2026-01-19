import { PayloadRequest, CollectionSlug } from 'payload'
import { getServerSideURL } from './getURL'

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

export const generatePreviewPath = ({ collection, slug, req, locale = 'en' }: Props) => {
  // Allow empty strings, e.g. for the homepage
  if (slug === undefined || slug === null) {
    return null
  }

  // Handle localized slug (Record<Locale, string>)
  const slugValue = typeof slug === 'object' ? slug[locale] || slug['en'] || '' : slug
  
  if (!slugValue) {
    return null
  }

  // Encode to support slugs with special characters
  const encodedSlug = encodeURIComponent(slugValue)

  // Build path with locale prefix
  const localePrefix = locale === 'en' ? '' : `/${locale}`
  const path = `${localePrefix}${collectionPrefixMap[collection]}/${encodedSlug}`

  const baseUrl = getServerSideURL()
  return `${baseUrl}${path}`
}
