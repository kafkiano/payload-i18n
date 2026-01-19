import type { Metadata } from 'next'

import { cn } from '@/utilities/ui'
import { GeistMono } from 'geist/font/mono'
import { GeistSans } from 'geist/font/sans'
import React from 'react'

import { AdminBar } from '@/components/AdminBar'
import { Footer } from '@/Footer/Component'
import { Header } from '@/Header/Component'
import { Providers } from '@/providers'
import { InitTheme } from '@/providers/Theme/InitTheme'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import { draftMode } from 'next/headers'
import { notFound } from 'next/navigation'

import '../globals.css'
import { getServerSideURL } from '@/utilities/getURL'
import { isValidLocale } from '@/lib/i18n'
import { LocaleSwitcher } from '@/components/LocaleSwitcher'

export async function generateStaticParams() {
  return [
    { locale: 'en' },
    { locale: 'de' },
    { locale: 'es' },
  ]
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  
  if (!isValidLocale(locale)) {
    return {}
  }

  return {
    metadataBase: new URL(getServerSideURL()),
    title: `Site - ${locale.toUpperCase()}`,
    openGraph: mergeOpenGraph(),
    twitter: {
      card: 'summary_large_image',
      creator: '@payloadcms',
    },
  }
}

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { isEnabled } = await draftMode()
  const { locale: rawLocale } = await params
  
  if (!isValidLocale(rawLocale)) {
    notFound()
  }

  return (
    <html className={cn(GeistSans.variable, GeistMono.variable)} lang={rawLocale} suppressHydrationWarning>
      <head>
        <InitTheme />
        <link href="/favicon.ico" rel="icon" sizes="32x32" />
        <link href="/favicon.svg" rel="icon" type="image/svg+xml" />
      </head>
      <body>
        <Providers>
          <AdminBar
            adminBarProps={{
              preview: isEnabled,
            }}
          />
          <LocaleSwitcher currentLocale={rawLocale} />
          <Header locale={rawLocale} />
          {children}
          <Footer locale={rawLocale} />
        </Providers>
      </body>
    </html>
  )
}
