import { NextResponse, type NextRequest } from 'next/server'
import { UNIFIED_ADMIN_COOKIE, verifyUnifiedAdminCookieValue } from '@/lib/unified-admin-auth'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const NO_STORE = {
  'Cache-Control': 'no-store',
  'X-Robots-Tag': 'noindex, nofollow',
} as const

/**
 * GET /api/admin/all/session — 로그인 화면 표시용 확인.
 * 세션이 없으면 200 `{ ok:true, authed:false }` (로그인 폼을 띄우기 위한 것).
 * 실제 데이터는 /api/admin/all/data 가 세션 없으면 401 로 막는다.
 */
export async function GET(request: NextRequest) {
  const session = verifyUnifiedAdminCookieValue(request.cookies.get(UNIFIED_ADMIN_COOKIE)?.value)
  return NextResponse.json(
    { ok: true, authed: Boolean(session), exp: session?.exp ?? null },
    { headers: NO_STORE },
  )
}
