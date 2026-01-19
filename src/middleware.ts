import { NextRequest, NextResponse } from 'next/server'

const defaultLocale = process.env.NEXT_PUBLIC_DEFAULT_LOCALE || 'en'
const locales = (process.env.NEXT_PUBLIC_SUPPORTED_LOCALES || 'en,de,es').split(',')

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // 1. Check if path already has a locale prefix
  const pathnameHasLocale = locales.some(
    (locale: string) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`
  )

  // 2. If no locale prefix, handle prefixless routes for default locale
  if (!pathnameHasLocale) {
    // Handle root path - rewrite to /en (homepage)
    if (pathname === '/') {
      const url = new URL(`/${defaultLocale}`, request.url)
      return NextResponse.rewrite(url)
    }
    
    // Check if it's a content route (post or page)
    // These should work as prefixless for default locale
    if (pathname.startsWith('/posts/') || pathname.startsWith('/pages/')) {
      // Rewrite to /en/... internally but keep prefixless URL in browser
      // This allows prefixless URLs while using the [locale]/posts/[slug] route
      const url = new URL(`/${defaultLocale}${pathname}`, request.url)
      return NextResponse.rewrite(url)
    }
    
    // Other prefixless routes (like /posts, /search) can proceed
    // They have their own route handlers
    return NextResponse.next()
  }

  // 3. Redirect prefixed default locale to prefixless (canonical)
  if (pathname.startsWith(`/${defaultLocale}/`)) {
    const newPathname = pathname.replace(`/${defaultLocale}`, '') || '/'
    const url = new URL(newPathname, request.url)
    return NextResponse.redirect(url)
  }

  // 4. Redirect /en to / (canonical homepage)
  if (pathname === `/${defaultLocale}`) {
    const url = new URL('/', request.url)
    return NextResponse.redirect(url)
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|admin|.*\\..*).*)',
  ],
}