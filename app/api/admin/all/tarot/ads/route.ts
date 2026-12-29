import type { NextRequest } from 'next/server'
import { requireUnifiedAdmin, unifiedJson } from '@/lib/unified-admin-api'
import { hasSupabaseServiceRole } from '@/lib/supabase-admin'
import { loadTarotAdsTab, type TarotAdsTab } from '@/lib/unified-admin-detail'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * GET /api/admin/all/tarot/ads — 타로 탭 · 광고·결제(포인트)
 * 광고 보상 요약(play_admin_points_summary · ad_reward/ad_shop) + 유형별 요약 +
 * AdMob 완료 이벤트(play_ad_events). Play 판 /api/play/admin/ads 와 같은 RPC·테이블.
 * 유형별 요약은 point_type 별 RPC 호출이라 60초 메모리 캐시를 두고, `?fresh=1` 이면 새로 읽는다.
 * 미인증 401 · Cache-Control: no-store · X-Robots-Tag: noindex, nofollow.
 */
const CACHE_MS = 60_000
let cache: { at: number; payload: TarotAdsTab } | null = null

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
    const data = await loadTarotAdsTab()
    cache = { at: Date.now(), payload: data }
    return unifiedJson(data)
  } catch (err) {
    console.error('[admin/all/tarot/ads] failed', err instanceof Error ? err.message : 'error')
    return unifiedJson({ ok: false, error: 'load_failed' }, 500)
  }
}
