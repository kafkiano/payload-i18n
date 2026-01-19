// src/components/LocaleSwitcher.tsx
'use client'

import { usePathname, useRouter } from 'next/navigation'
import { VALID_LOCALES } from '@/lib/i18n'

export function LocaleSwitcher({ currentLocale }: { currentLocale: string }) {
  const pathname = usePathname()
  const router = useRouter()

  // Remove current locale from pathname
  const pathWithoutLocale = pathname.replace(/^\/(en|de|es)/, '') || '/'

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
        {VALID_LOCALES.map((locale) => (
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