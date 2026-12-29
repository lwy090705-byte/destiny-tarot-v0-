import type { NextRequest } from 'next/server'
import { requireUnifiedAdmin, unifiedJson } from '@/lib/unified-admin-api'
import { hasSupabaseServiceRole } from '@/lib/supabase-admin'
import { loadTarotPaymentsTab } from '@/lib/unified-admin-detail'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * GET /api/admin/all/tarot/payments — 타로 탭 · 광고·결제(Pi 완료 결제)
 * pi_payments 에서 메인넷(Pi Network) completed 만 집계 — Play 판 /api/play/admin/payments 와
 * 같은 필터·같은 제외 기준(미완료·테스트넷 참고 분리).
 * 미인증 401 · Cache-Control: no-store · X-Robots-Tag: noindex, nofollow.
 */
export async function GET(request: NextRequest) {
  const denied = requireUnifiedAdmin(request)
  if (denied) return denied
  if (!hasSupabaseServiceRole()) {
    return unifiedJson({ ok: false, error: 'supabase_service_role_missing' }, 503)
  }

  try {
    const data = await loadTarotPaymentsTab()
    return unifiedJson(data)
  } catch (err) {
    console.error('[admin/all/tarot/payments] failed', err instanceof Error ? err.message : 'error')
    return unifiedJson({ ok: false, error: 'load_failed' }, 500)
  }
}
