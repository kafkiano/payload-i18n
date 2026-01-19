import { HeaderClient } from './Component.client'
import { getCachedGlobal } from '@/utilities/getGlobals'
import React from 'react'
import { isValidLocale } from '@/lib/i18n'

import type { Header } from '@/payload-types'

export async function Header({ locale = 'en' }: { locale?: string }) {
  if (!isValidLocale(locale)) {
    locale = 'en'
  }

  const headerData: Header = await getCachedGlobal('header', 1, locale, 'en')()

  return <HeaderClient data={headerData} />
}
