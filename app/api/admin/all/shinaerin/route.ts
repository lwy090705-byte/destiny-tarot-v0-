import type { NextRequest } from 'next/server'
import { requireUnifiedAdmin, unifiedJson } from '@/lib/unified-admin-api'
import { hasSupabaseServiceRole } from '@/lib/supabase-admin'
import { loadShinaerinTab } from '@/lib/unified-admin-shinaerin'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * GET /api/admin/all/shinaerin — 신내린 AI 탭
 * 공유 Supabase(dblfdsxkedudptgisaid)의 sn_* 장부를 service_role 로 읽기 전용 집계:
 *   sn_daily_stats(방문·상담·비급) · sn_ad_events(보상형 광고) ·
 *   sn_subscriptions(프리미엄 구독) · sn_purchases(단건 리포트) · sn_report_grants(리포트 권한).
 * 미인증 401 · Cache-Control: no-store · X-Robots-Tag: noindex, nofollow.
 */
export async function GET(request: NextRequest) {
  const denied = requireUnifiedAdmin(request)
  if (denied) return denied
  if (!hasSupabaseServiceRole()) {
    return unifiedJson({ ok: false, error: 'supabase_service_role_missing' }, 503)
  }

  try {
    const data = await loadShinaerinTab()
    return unifiedJson(data)
  } catch (err) {
    console.error('[admin/all/shinaerin] failed', err instanceof Error ? err.message : 'error')
    return unifiedJson({ ok: false, error: 'load_failed' }, 500)
  }
}
