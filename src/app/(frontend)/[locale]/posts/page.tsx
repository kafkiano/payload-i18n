import type { Metadata } from 'next/types'
import { notFound } from 'next/navigation'

import { CollectionArchive } from '@/components/CollectionArchive'
import { PageRange } from '@/components/PageRange'
import { Pagination } from '@/components/Pagination'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import React from 'react'
import PageClient from './page.client'
import { isValidLocale } from '@/lib/i18n'

export const dynamic = 'force-static'
export const revalidate = 600

type Args = {
  params: Promise<{
    locale: string
  }>
}

export default async function Page({ params: paramsPromise }: Args) {
  const { locale: rawLocale } = await paramsPromise
  
  // Validate locale against Payload CMS configuration
  if (!(await isValidLocale(rawLocale))) {
    notFound()
  }

  const payload = await getPayload({ config: configPromise })

  const posts = await payload.find({
    collection: 'posts',
    depth: 1,
    limit: 12,
    overrideAccess: false,
    // Payload CMS Localization parameters:
    locale: rawLocale as 'en' | 'de' | 'es', // Requested locale (e.g., 'de')
    fallbackLocale: 'en' as 'en' | 'de' | 'es' | false | 'false' | 'none' | 'null' | ('en' | 'de' | 'es')[] | null | undefined, // Fallback to default locale if translation missing
    select: {
      title: true,
      slug: true,
      categories: true,
      meta: true,
    },
  })

  return (
    <div className="pt-24 pb-24" lang={rawLocale}>
      <PageClient />
      <div className="container mb-16">
        <div className="prose dark:prose-invert max-w-none">
          <h1>{rawLocale === 'en' ? 'Posts' : rawLocale === 'de' ? 'Beiträge' : 'Publicaciones'}</h1>
        </div>
      </div>

      <div className="container mb-8">
        <PageRange
          collection="posts"
          currentPage={posts.page}
          limit={12}
          totalDocs={posts.totalDocs}
        />
      </div>

      <CollectionArchive posts={posts.docs} />

      <div className="container">
        {posts.totalPages > 1 && posts.page && (
          <Pagination page={posts.page} totalPages={posts.totalPages} locale={rawLocale} />
        )}
      </div>
    </div>
  )
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { locale: rawLocale } = await paramsPromise
  
  if (!(await isValidLocale(rawLocale))) {
    return {}
  }

  return {
    title: rawLocale === 'en' ? 'Posts' :
           rawLocale === 'de' ? 'Beiträge' :
           'Publicaciones',
  }
}
