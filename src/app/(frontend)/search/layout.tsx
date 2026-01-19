// src/app/(frontend)/search/layout.tsx
import { ReactNode } from 'react'
import LocaleLayout from '../[locale]/layout' // Adjust import path as needed

export default function SearchLayout({ children }: { children: ReactNode }) {
  // Create a params promise that matches the type expected by LocaleLayout
  const params = Promise.resolve({ locale: 'en' }) // Hardcode default locale

  // @ts-ignore - We are intentionally passing a params promise
  return <LocaleLayout params={params}>{children}</LocaleLayout>
}