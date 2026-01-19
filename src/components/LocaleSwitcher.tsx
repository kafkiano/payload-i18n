// src/components/LocaleSwitcher.tsx
'use client'

import { usePathname, useRouter } from 'next/navigation'

const DEFAULT_LOCALE = process.env.NEXT_PUBLIC_DEFAULT_LOCALE || 'en'
const SUPPORTED_LOCALES = (process.env.NEXT_PUBLIC_SUPPORTED_LOCALES || 'en,de,es').split(',') as ('en' | 'de' | 'es')[]
type Locale = 'en' | 'de' | 'es'

export function LocaleSwitcher({ currentLocale }: { currentLocale: string }) {
  const pathname = usePathname()
  const router = useRouter()

  // Remove current locale from pathname using dynamic regex
  const localePattern = SUPPORTED_LOCALES.join('|')
  const pathWithoutLocale = pathname.replace(new RegExp(`^/(${localePattern})`), '') || '/'

  return (
    <div className="locale-switcher">
      <select
        value={currentLocale}
        onChange={(e) => {
          const newLocale = e.target.value
          router.push(`/${newLocale}${pathWithoutLocale}`)
        }}
        className="px-3 py-1 border rounded"
      >
        {SUPPORTED_LOCALES.map((locale: Locale) => (
          <option key={locale} value={locale}>
            {locale === 'en' ? 'English' :
             locale === 'de' ? 'Deutsch' :
             'Español'}
          </option>
        ))}
      </select>
    </div>
  )
}