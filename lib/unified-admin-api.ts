import { NextResponse, type NextRequest } from 'next/server'
import { isUnifiedAdminAuthorized } from '@/lib/unified-admin-auth'

/**
 * /api/admin/all/** 공용 응답 헬퍼.
 *  · 모든 응답에 Cache-Control: no-store · X-Robots-Tag: noindex, nofollow
 *  · 인증 게이트는 기존 isUnifiedAdminAuthorized (dt_unified_admin 쿠키 / x-master-secret).
 */
export const UNIFIED_NO_STORE = {
  'Cache-Control': 'no-store',
  'X-Robots-Tag': 'noindex, nofollow',
} as const

export function unifiedJson(body: unknown, status: number = 200): NextResponse {
  return NextResponse.json(body, { status, headers: UNIFIED_NO_STORE })
}

/** 미인증 표준 응답 — 본문·상태 모두 기존 /api/admin/all/data 와 같다. */
export function unifiedUnauthorized(): NextResponse {
  return unifiedJson({ ok: false, error: 'unauthorized' }, 401)
}

/** 인증 실패 시 401 응답을, 통과하면 null 을 돌려준다. */
export function requireUnifiedAdmin(request: NextRequest): NextResponse | null {
  if (!isUnifiedAdminAuthorized(request)) return unifiedUnauthorized()
  return null
}
