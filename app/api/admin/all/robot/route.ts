import type { NextRequest } from 'next/server'
import { requireUnifiedAdmin, unifiedJson } from '@/lib/unified-admin-api'
import { hasSupabaseServiceRole } from '@/lib/supabase-admin'
import { loadRobotTab } from '@/lib/unified-admin-detail'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * GET /api/admin/all/robot — 로봇 탭 (Global Robot Hub)
 * gr_get_stats(최근 14일 UV/PV 포함) + gr_pi_payments(최근 30건 · 메인넷/테스트넷 · 미기록 배지).
 * 미인증 401 · Cache-Control: no-store · X-Robots-Tag: noindex, nofollow.
 */
export async function GET(request: NextRequest) {
  const denied = requireUnifiedAdmin(request)
  if (denied) return denied
  if (!hasSupabaseServiceRole()) {
    return unifiedJson({ ok: false, error: 'supabase_service_role_missing' }, 503)
  }

  try {
    const data = await loadRobotTab()
    return unifiedJson(data)
  } catch (err) {
    console.error('[admin/all/robot] failed', err instanceof Error ? err.message : 'error')
    return unifiedJson({ ok: false, error: 'load_failed' }, 500)
  }
}
