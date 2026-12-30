import type { NextRequest } from 'next/server'
import { requireUnifiedAdmin, unifiedJson } from '@/lib/unified-admin-api'
import { hasSupabaseServiceRole } from '@/lib/supabase-admin'
import { loadTarotVisitsTab, type TarotVisitsTab } from '@/lib/unified-admin-detail'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * GET /api/admin/all/tarot/visits — 타로 탭 · 방문
 * Play 판 /api/play/admin/overview 와 같은 기준(visit_logs + visit_source_logs).
 * 방문 로그 전체를 읽으므로 Play /admin/overview 처럼 60초 메모리 캐시(인스턴스별)를 두고,
 * `?fresh=1` 이면 캐시를 건너뛰고 새로 읽는다(새로고침 버튼).
 * 미인증 401 · Cache-Control: no-store · X-Robots-Tag: noindex, nofollow.
 */
const CACHE_MS = 60_000
let cache: { at: number; payload: TarotVisitsTab } | null = null

export async function GET(request: NextRequest) {
  const denied = requireUnifiedAdmin(request)
  if (denied) return denied
  if (!hasSupabaseServiceRole()) {
    return unifiedJson({ ok: false, error: 'supabase_service_role_missing' }, 503)
  }

  const fresh = new URL(request.url).searchParams.get('fresh') === '1'
  if (!fresh && cache && Date.now() - cache.at < CACHE_MS) {
    return unifiedJson(cache.payload)
  }

  try {
    const data = await loadTarotVisitsTab()
    cache = { at: Date.now(), payload: data }
    return unifiedJson(data)
  } catch (err) {
    console.error('[admin/all/tarot/visits] failed', err instanceof Error ? err.message : 'error')
    return unifiedJson({ ok: false, error: 'load_failed' }, 500)
  }
}
