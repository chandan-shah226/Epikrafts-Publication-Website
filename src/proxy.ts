import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Optimistic cookie check for /admin routes.
// Full cryptographic session verification & role enforcement happen in:
//   - src/app/admin/(protected)/layout.tsx (Server Component)
//   - src/lib/admin-guard.ts (all mutating API routes)
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  if (pathname === '/admin/login') {
    return NextResponse.next()
  }

  const hasSessionCookie =
    request.cookies.has('authjs.session-token') ||
    request.cookies.has('__Secure-authjs.session-token') ||
    request.cookies.has('next-auth.session-token') ||
    request.cookies.has('__Secure-next-auth.session-token')

  if (pathname.startsWith('/admin') && !hasSessionCookie) {
    const loginUrl = new URL('/admin/login', request.url)
    loginUrl.searchParams.set('callbackUrl', pathname)
    return NextResponse.redirect(loginUrl)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/admin/:path*'],
}
