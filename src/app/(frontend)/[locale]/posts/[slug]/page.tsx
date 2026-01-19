import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { RelatedPosts } from '@/blocks/RelatedPosts/Component'
import { PayloadRedirects } from '@/components/PayloadRedirects'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { draftMode } from 'next/headers'
import React, { cache } from 'react'
import RichText from '@/components/RichText'

import type { Post } from '@/payload-types'

import { PostHero } from '@/heros/PostHero'
import { generateMeta } from '@/utilities/generateMeta'
import PageClient from './page.client'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { isValidLocale } from '@/lib/i18n'

// Payload CMS Localization pattern: Generate static params for all locale-slug combinations
export async function generateStaticParams() {
  const payload = await getPayload({ config: configPromise })
  const posts = await payload.find({
    collection: 'posts',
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
  for (const post of posts.docs) {
    const slugData = post.slug as Record<string, string> | undefined
    if (slugData) {
      for (const [locale, slug] of Object.entries(slugData)) {
        if (await isValidLocale(locale) && slug && typeof slug === 'string') {
          params.push({ locale, slug })
        }
      }
    }
  }

  return params
}

type Args = {
  params: Promise<{
    locale: string
    slug?: string
  }>
}

export default async function Post({ params: paramsPromise }: Args) {
  const { isEnabled: draft } = await draftMode()
  const { locale: rawLocale, slug = '' } = await paramsPromise
  
  // Validate locale against Payload CMS configuration
  if (!(await isValidLocale(rawLocale))) {
    notFound()
  }
  
  // Decode to support slugs with special characters
  const decodedSlug = decodeURIComponent(slug)
  const url = `/${rawLocale}/posts/${decodedSlug}`
  
  // Query with Payload CMS Localization parameters
  const post = await queryPostBySlug({
    slug: decodedSlug,
    locale: rawLocale,
    draft
  })

  if (!post) return <PayloadRedirects url={url} />

  return (
    <article className="pt-16 pb-16" lang={rawLocale}>
      <PageClient />
      <PayloadRedirects disableNotFound url={url} />
      {draft && <LivePreviewListener />}
      <PostHero post={post} />
      <div className="flex flex-col items-center gap-4 pt-8">
        <div className="container">
          <RichText className="max-w-[48rem] mx-auto" data={post.content} enableGutter={false} />
          {post.relatedPosts && post.relatedPosts.length > 0 && (
            <RelatedPosts
              className="mt-12 max-w-[52rem] lg:grid lg:grid-cols-subgrid col-start-1 col-span-3 grid-rows-[2fr]"
              docs={post.relatedPosts.filter((post) => typeof post === 'object')}
            />
          )}
        </div>
      </div>
    </article>
  )
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { locale: rawLocale, slug = '' } = await paramsPromise
  
  if (!(await isValidLocale(rawLocale))) {
    return {}
  }
  
  const decodedSlug = decodeURIComponent(slug)
  const post = await queryPostBySlug({
    slug: decodedSlug,
    locale: rawLocale,
    draft: false
  })

  return generateMeta({ doc: post })
}

// Payload CMS Local API pattern with locale and fallbackLocale
const queryPostBySlug = cache(async ({
  slug,
  locale,
  draft
}: {
  slug: string
  locale: string
  draft: boolean
}) => {
  if (!(await isValidLocale(locale))) {
    return null
  }

  const payload = await getPayload({ config: configPromise })

  // Payload CMS Localization pattern: Always specify locale and fallbackLocale
  const result = await payload.find({
    collection: 'posts',
    draft,
    limit: 1,
    overrideAccess: draft,
    pagination: false,
    // Payload CMS Localization parameters:
    locale: locale as 'en' | 'de' | 'es', // Requested locale (e.g., 'de')
    fallbackLocale: 'en' as 'en' | 'de' | 'es' | false | 'false' | 'none' | 'null' | ('en' | 'de' | 'es')[] | null | undefined, // Fallback to default locale if translation missing
    where: {
      // Payload CMS handles locale-aware slug matching automatically
      slug: {
        equals: slug,
      },
    },
  })

  return result.docs?.[0] || null
})
