import { NextResponse, type NextRequest } from 'next/server'
import { UNIFIED_ADMIN_COOKIE } from '@/lib/unified-admin-auth'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const NO_STORE = {
  'Cache-Control': 'no-store',
  'X-Robots-Tag': 'noindex, nofollow',
} as const

/** POST /api/admin/all/logout — 통합 현황 세션 쿠키 삭제. */
export async function POST(_request: NextRequest) {
  const response = NextResponse.json({ ok: true }, { headers: NO_STORE })
  response.cookies.set({
    name: UNIFIED_ADMIN_COOKIE,
    value: '',
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  })
  return response
}
