import type { NextRequest } from 'next/server'
import { requireUnifiedAdmin, unifiedJson } from '@/lib/unified-admin-api'
import { hasSupabaseServiceRole } from '@/lib/supabase-admin'
import { getTarotUserDetail, searchTarotUsers } from '@/lib/unified-admin-detail'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * GET /api/admin/all/tarot/user
 *   · ?q=닉네임·Pi username·추천 코드·ID → 사용자 검색(최대 15명)
 *   · ?nickname=<정확한 닉네임> → 프로필(가입일·Pi username·코드 등) + 원장 합계 잔액 + 최근 원장 30건
 * 포인트 지급 전 원장·가입일 확인용. 미인증 401 · no-store · noindex.
 */
export async function GET(request: NextRequest) {
  const denied = requireUnifiedAdmin(request)
  if (denied) return denied
  if (!hasSupabaseServiceRole()) {
    return unifiedJson({ ok: false, error: 'supabase_service_role_missing' }, 503)
  }

  const url = new URL(request.url)
  const nickname = (url.searchParams.get('nickname') ?? '').trim()
  const q = (url.searchParams.get('q') ?? '').trim()

  try {
    if (nickname) {
      const detail = await getTarotUserDetail(nickname)
      if (!detail) return unifiedJson({ ok: false, error: 'profile_not_found' }, 404)
      return unifiedJson(detail)
    }
    if (q) {
      const res = await searchTarotUsers(q)
      if (!res.ok) return unifiedJson({ ok: false, error: res.error }, res.status)
      return unifiedJson(res)
    }
    return unifiedJson({ ok: false, error: 'query_required' }, 400)
  } catch (err) {
    console.error('[admin/all/tarot/user] failed', err instanceof Error ? err.message : 'error')
    return unifiedJson({ ok: false, error: 'load_failed' }, 500)
  }
}
