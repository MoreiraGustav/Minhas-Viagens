import { NextRequest, NextResponse } from 'next/server'

import { SESSION_COOKIE, verifySessionToken } from '@/lib/auth/session'

const LOGIN_PATH = '/admin/login'

export async function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl
  const session = await verifySessionToken(
    req.cookies.get(SESSION_COOKIE)?.value
  )

  if (pathname === LOGIN_PATH) {
    return session
      ? NextResponse.redirect(new URL('/admin', req.url))
      : NextResponse.next()
  }

  if (session) return NextResponse.next()

  if (pathname.startsWith('/api/')) {
    return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })
  }

  const loginUrl = new URL(LOGIN_PATH, req.url)
  loginUrl.searchParams.set('next', pathname + search)
  return NextResponse.redirect(loginUrl)
}

export const config = {
  matcher: ['/admin', '/admin/:path*', '/api/admin/:path*']
}
