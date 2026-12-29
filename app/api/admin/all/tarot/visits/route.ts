import type { NextRequest } from 'next/server'
import { requireUnifiedAdmin, unifiedJson } from '@/lib/unified-admin-api'
import { hasSupabaseServiceRole } from '@/lib/supabase-admin'
import { loadTarotVisitsTab } from '@/lib/unified-admin-detail'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * GET /api/admin/all/tarot/visits — 타로 탭 · 방문
 * Play 판 /api/play/admin/overview 와 같은 기준(visit_logs + visit_source_logs).
 * 미인증 401 · Cache-Control: no-store · X-Robots-Tag: noindex, nofollow.
 */
export async function GET(request: NextRequest) {
  const denied = requireUnifiedAdmin(request)
  if (denied) return denied
  if (!hasSupabaseServiceRole()) {
    return unifiedJson({ ok: false, error: 'supabase_service_role_missing' }, 503)
  }

  try {
    const data = await loadTarotVisitsTab()
    return unifiedJson(data)
  } catch (err) {
    console.error('[admin/all/tarot/visits] failed', err instanceof Error ? err.message : 'error')
    return unifiedJson({ ok: false, error: 'load_failed' }, 500)
  }
}
