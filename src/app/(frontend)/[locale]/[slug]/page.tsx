import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { PayloadRedirects } from '@/components/PayloadRedirects'
import configPromise from '@payload-config'
import { getPayload, type RequiredDataFromCollectionSlug } from 'payload'
import { draftMode } from 'next/headers'
import React, { cache } from 'react'
import { homeStatic } from '@/endpoints/seed/home-static'

import { RenderBlocks } from '@/blocks/RenderBlocks'
import { RenderHero } from '@/heros/RenderHero'
import { generateMeta } from '@/utilities/generateMeta'
import PageClient from './page.client'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { isValidLocale, getValidLocales, getDefaultLocaleValue } from '@/lib/i18n'

// Payload CMS Localization pattern: Generate static params for all locale-slug combinations
export async function generateStaticParams() {
  const payload = await getPayload({ config: configPromise })
  const pages = await payload.find({
    collection: 'pages',
    draft: false,
    limit: 1000,
    overrideAccess: false,
    pagination: false,
    select: {
      slug: true,
    },
    locale: 'all', // Payload CMS pattern: Get all locale variations
  })

  const params: { locale: string; slug: string }[] = []
  
  // Payload CMS stores localized slugs as objects: { en: 'english-slug', de: 'german-slug' }
  for (const page of pages.docs) {
    const slugData = page.slug as Record<string, string> | undefined
    if (slugData) {
      for (const [locale, slug] of Object.entries(slugData)) {
        if (await isValidLocale(locale) && slug && typeof slug === 'string' && slug !== 'home') {
          params.push({ locale, slug })
        }
      }
    }
  }

  // Add home page for each locale
  const SUPPORTED_LOCALES = await getValidLocales()
  for (const locale of SUPPORTED_LOCALES) {
    params.push({ locale, slug: 'home' })
  }

  return params
}

type Args = {
  params: Promise<{
    locale: string
    slug?: string
  }>
}

export default async function Page({ params: paramsPromise }: Args) {
  const { isEnabled: draft } = await draftMode()
  const { locale: rawLocale, slug = 'home' } = await paramsPromise
  
  // Validate locale against Payload CMS configuration
  if (!(await isValidLocale(rawLocale))) {
    notFound()
  }
  
  // Decode to support slugs with special characters
  const decodedSlug = decodeURIComponent(slug)
  const url = `/${rawLocale}/${decodedSlug === 'home' ? '' : decodedSlug}`
  let page: RequiredDataFromCollectionSlug<'pages'> | null

  page = await queryPageBySlug({
    slug: decodedSlug,
    locale: rawLocale,
  })

  // Remove this code once your website is seeded
  if (!page && slug === 'home') {
    page = homeStatic
  }

  if (!page) {
    return <PayloadRedirects url={url} />
  }

  const { hero, layout } = page

  return (
    <article className="pt-16 pb-24" lang={rawLocale}>
      <PageClient />
      {/* Allows redirects for valid pages too */}
      {/* <PayloadRedirects disableNotFound url={url} /> */}

      {draft && <LivePreviewListener />}

      <RenderHero {...hero} />
      <RenderBlocks blocks={layout} />
    </article>
  )
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { locale: rawLocale, slug = 'home' } = await paramsPromise
  
  if (!(await isValidLocale(rawLocale))) {
    return {}
  }
  
  const decodedSlug = decodeURIComponent(slug)
  const page = await queryPageBySlug({
    slug: decodedSlug,
    locale: rawLocale,
  })

  return generateMeta({ doc: page })
}

// Payload CMS Local API pattern with locale and fallbackLocale
const queryPageBySlug = cache(async ({ slug, locale }: { slug: string; locale: string }) => {
  if (!(await isValidLocale(locale))) {
    return null
  }

  const { isEnabled: draft } = await draftMode()
  const DEFAULT_LOCALE = await getDefaultLocaleValue()

  const payload = await getPayload({ config: configPromise })

  const result = await payload.find({
    collection: 'pages',
    draft,
    limit: 1,
    pagination: false,
    overrideAccess: draft,
    // Payload CMS Localization parameters:
    locale: locale as 'en' | 'de' | 'es', // Requested locale (e.g., 'de')
    fallbackLocale: DEFAULT_LOCALE as 'en' | 'de' | 'es' | false | 'false' | 'none' | 'null' | ('en' | 'de' | 'es')[] | null | undefined, // Fallback to default locale if translation missing
    where: {
      // Payload CMS handles locale-aware slug matching automatically
      slug: {
        equals: slug,
      },
    },
  })

  return result.docs?.[0] || null
})
