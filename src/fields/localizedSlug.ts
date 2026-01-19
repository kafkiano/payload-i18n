import type { Field } from 'payload'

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
      ({ value, siblingData, operation, req }) => {
        if (operation === 'create' && !value && siblingData[fieldToUse]) {
          const titleValue = siblingData[fieldToUse]
          // Determine locale from request, sibling data, or default
          const locale = req.locale || siblingData._locale || 'en'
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