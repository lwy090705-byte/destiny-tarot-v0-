import { NextResponse, type NextRequest } from 'next/server'
import { isUnifiedAdminAuthorized } from '@/lib/unified-admin-auth'
import { hasSupabaseServiceRole } from '@/lib/supabase-admin'
import { loadUnifiedAdminData } from '@/lib/unified-admin-data'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const NO_STORE = {
  'Cache-Control': 'no-store',
  'X-Robots-Tag': 'noindex, nofollow',
} as const

/**
 * GET /api/admin/all/data — APPWORKS 통합 현황(운명과 타로·Global Robot Hub·햄찌팡!·신내린 AI).
 * 서명 쿠키(dt_unified_admin) 또는 x-master-secret 이 없으면 401.
 * 모든 앱 간 조회는 서버(service role)에서만 하고 비밀키는 응답에 넣지 않는다.
 */
export async function GET(request: NextRequest) {
  if (!isUnifiedAdminAuthorized(request)) {
    return NextResponse.json(
      { ok: false, error: 'unauthorized' },
      { status: 401, headers: NO_STORE },
    )
  }
  if (!hasSupabaseServiceRole()) {
    return NextResponse.json(
      { ok: false, error: 'supabase_service_role_missing' },
      { status: 503, headers: NO_STORE },
    )
  }

  try {
    const data = await loadUnifiedAdminData()
    return NextResponse.json(data, { headers: NO_STORE })
  } catch (err) {
    console.error('[admin/all] data failed', err instanceof Error ? err.message : 'error')
    return NextResponse.json(
      { ok: false, error: 'data_failed' },
      { status: 500, headers: NO_STORE },
    )
  }
}
