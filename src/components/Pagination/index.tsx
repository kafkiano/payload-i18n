'use client'
import {
  Pagination as PaginationComponent,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination'
import { cn } from '@/utilities/ui'
import { usePathname, useRouter } from 'next/navigation'
import React from 'react'

const DEFAULT_LOCALE = process.env.NEXT_PUBLIC_DEFAULT_LOCALE || 'en'
const SUPPORTED_LOCALES = (process.env.NEXT_PUBLIC_SUPPORTED_LOCALES || 'en,de,es').split(',')

export const Pagination: React.FC<{
  className?: string
  page: number
  totalPages: number
  locale?: string
}> = (props) => {
  const router = useRouter()
  const pathname = usePathname()

  const { className, page, totalPages, locale } = props
  const hasNextPage = page < totalPages
  const hasPrevPage = page > 1

  const hasExtraPrevPages = page - 1 > 1
  const hasExtraNextPages = page + 1 < totalPages

  // Determine the base path for pagination links
  const getBasePath = () => {
    // If locale is provided explicitly, use it
    if (locale) {
      // Default locale uses prefixless, others use prefixed
      return locale === DEFAULT_LOCALE ? '/posts' : `/${locale}/posts`
    }
    
    // Otherwise, infer from current pathname
    // Check for any supported locale prefix
    for (const supportedLocale of SUPPORTED_LOCALES) {
      if (pathname?.startsWith(`/${supportedLocale}/`)) {
        return `/${supportedLocale}/posts`
      }
    }
    
    // Default to prefixless for /posts (default locale)
    return '/posts'
  }

  const basePath = getBasePath()
  
  // Generate pagination link
  const getPageLink = (pageNum: number) => {
    if (pageNum === 1) {
      return basePath
    }
    return `${basePath}/page/${pageNum}`
  }

  return (
    <div className={cn('my-12', className)}>
      <PaginationComponent>
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious
              disabled={!hasPrevPage}
              onClick={() => {
                router.push(getPageLink(page - 1))
              }}
            />
          </PaginationItem>

          {hasExtraPrevPages && (
            <PaginationItem>
              <PaginationEllipsis />
            </PaginationItem>
          )}

          {hasPrevPage && (
            <PaginationItem>
              <PaginationLink
                onClick={() => {
                  router.push(getPageLink(page - 1))
                }}
              >
                {page - 1}
              </PaginationLink>
            </PaginationItem>
          )}

          <PaginationItem>
            <PaginationLink
              isActive
              onClick={() => {
                router.push(getPageLink(page))
              }}
            >
              {page}
            </PaginationLink>
          </PaginationItem>

          {hasNextPage && (
            <PaginationItem>
              <PaginationLink
                onClick={() => {
                  router.push(getPageLink(page + 1))
                }}
              >
                {page + 1}
              </PaginationLink>
            </PaginationItem>
          )}

          {hasExtraNextPages && (
            <PaginationItem>
              <PaginationEllipsis />
            </PaginationItem>
          )}

          <PaginationItem>
            <PaginationNext
              disabled={!hasNextPage}
              onClick={() => {
                router.push(getPageLink(page + 1))
              }}
            />
          </PaginationItem>
        </PaginationContent>
      </PaginationComponent>
    </div>
  )
}
