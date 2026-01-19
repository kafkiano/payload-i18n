import { NextRequest, NextResponse } from 'next/server'

const defaultLocale = 'en'
const locales = ['en', 'de', 'es']

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // 1. Handle the root redirect FIRST
  if (pathname === '/') {
    const url = new URL('/en', request.url)
    return NextResponse.redirect(url)
  }

  // 2. Redirect /en/posts to /posts for consistency
  if (pathname === '/en/posts') {
    const url = new URL('/posts', request.url)
    return NextResponse.redirect(url)
  }

  // 3. Check if the path already starts with a locale
  const pathnameHasLocale = locales.some(
    (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`
  )

  // 4. If no locale is present and it's a post/page, rewrite to default locale
  // This ensures all content uses the [locale]/layout.tsx
  if (!pathnameHasLocale) {
    // Check if it's a post or page route (but not search)
    if (pathname.startsWith('/posts/') || pathname.startsWith('/pages/')) {
      // Rewrite to /en/... but keep the original URL in the browser
      const url = new URL(`/${defaultLocale}${pathname}`, request.url)
      return NextResponse.rewrite(url)
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - admin (Payload admin panel)
     * - .*\\..* (files with extensions)
     */
    '/((?!api|_next/static|_next/image|favicon.ico|admin|.*\\..*).*)',
  ],
}