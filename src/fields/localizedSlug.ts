import type { Field, SanitizedConfig } from 'payload'
import configPromise from '@payload-config'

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

export const localizedSlugField = (fieldToUse: string = 'title'): Field => ({
  name: 'slug',
  type: 'text',
  localized: true,
  unique: true,
  index: true,
  admin: {
    position: 'sidebar',
  },
  hooks: {
    beforeValidate: [
      async ({ value, siblingData, operation, req }) => {
        if (operation === 'create' && !value && siblingData[fieldToUse]) {
          const titleValue = siblingData[fieldToUse]
          // Determine locale from request, sibling data, or default
          const DEFAULT_LOCALE = await getDefaultLocale()
          const locale = req.locale || siblingData._locale || DEFAULT_LOCALE
          // Handle both string (non-localized) and object (localized)
          const baseTitle = typeof titleValue === 'object'
            ? titleValue[locale] || Object.values(titleValue)[0]
            : titleValue
          
          if (baseTitle) {
            return baseTitle
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, '-')
              .replace(/(^-|-$)/g, '')
          }
        }
        return value
      },
    ],
  },
})