import type { NextRequest } from 'next/server'
import { requireUnifiedAdmin, unifiedJson } from '@/lib/unified-admin-api'
import { hasSupabaseServiceRole } from '@/lib/supabase-admin'
import {
  loadTarotCommunityTab,
  loadTarotPostComments,
  mutateTarotCommunity,
} from '@/lib/unified-admin-detail'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * GET /api/admin/all/tarot/community
 *   · ?filter=all|visible|hidden&q=검색어 → 본진 커뮤니티(community_posts) 목록 + 건수
 *   · ?postId=<uuid> → 그 글의 댓글 목록(숨김 포함 · community_comments)
 *
 * POST /api/admin/all/tarot/community  { action: 'hide' | 'unhide', targetType: 'post' | 'comment', id }
 *   · Play /admin/community 의 숨김/해제와 같은 DB 컬럼(is_hidden·hidden_by·hidden_at)과
 *     본진 service_role RPC(admin_hide_community_post / admin_hide_community_comment)를 사용.
 *   · 성공 시 서버 감사 로그(누가·무엇을·언제)를 남긴다.
 * 미인증 401 · Cache-Control: no-store · X-Robots-Tag: noindex, nofollow.
 */
export async function GET(request: NextRequest) {
  const denied = requireUnifiedAdmin(request)
  if (denied) return denied
  if (!hasSupabaseServiceRole()) {
    return unifiedJson({ ok: false, error: 'supabase_service_role_missing' }, 503)
  }

  const url = new URL(request.url)
  const postId = (url.searchParams.get('postId') ?? '').trim()
  const filter = (url.searchParams.get('filter') ?? 'all').trim()
  const q = (url.searchParams.get('q') ?? '').trim()

  try {
    if (postId) {
      const res = await loadTarotPostComments(postId)
      if (!res.ok) return unifiedJson({ ok: false, error: res.error }, res.status)
      return unifiedJson(res)
    }
    const data = await loadTarotCommunityTab(filter, q)
    return unifiedJson(data)
  } catch (err) {
    console.error('[admin/all/tarot/community] GET failed', err instanceof Error ? err.message : 'error')
    return unifiedJson({ ok: false, error: 'load_failed' }, 500)
  }
}

export async function POST(request: NextRequest) {
  const denied = requireUnifiedAdmin(request)
  if (denied) return denied
  if (!hasSupabaseServiceRole()) {
    return unifiedJson({ ok: false, error: 'supabase_service_role_missing' }, 503)
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return unifiedJson({ ok: false, error: 'invalid_json' }, 400)
  }

  try {
    const res = await mutateTarotCommunity(body)
    if (!res.ok) return unifiedJson({ ok: false, error: res.error }, res.status)
    console.log('[admin/all/tarot/community] audit', {
      action: res.action,
      targetType: res.targetType,
      id: res.id,
      by: 'unified-admin',
      at: new Date().toISOString(),
    })
    return unifiedJson(res)
  } catch (err) {
    console.error('[admin/all/tarot/community] POST failed', err instanceof Error ? err.message : 'error')
    return unifiedJson({ ok: false, error: 'action_failed' }, 500)
  }
}
