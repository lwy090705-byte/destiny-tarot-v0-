import type { NextRequest } from 'next/server'
import { requireUnifiedAdmin, unifiedJson } from '@/lib/unified-admin-api'
import { hasSupabaseServiceRole } from '@/lib/supabase-admin'
import { grantTarotPoints } from '@/lib/unified-admin-detail'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * POST /api/admin/all/tarot/grant  { nickname, amount, reason }
 * Play /admin/grant 와 같은 방식 — points 원장에 point_type='master_grant' 행 추가 +
 * profiles.total_points 증가. 양수 1~100000 P 만 허용(차감은 Play /admin 과 같이 미지원).
 * 성공 시 서버 감사 로그(대상·금액·사유·시각)를 남긴다.
 * 미인증 401 · Cache-Control: no-store · X-Robots-Tag: noindex, nofollow.
 */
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
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return unifiedJson({ ok: false, error: 'invalid_body' }, 400)
  }

  try {
    const res = await grantTarotPoints(body as { nickname?: unknown; amount?: unknown; reason?: unknown })
    if (!res.ok) return unifiedJson({ ok: false, error: res.error }, res.status)
    console.log('[admin/all/tarot/grant] audit', {
      target: res.targetNickname,
      amount: res.amount,
      reason: res.reason,
      before: res.balanceBefore,
      after: res.balanceAfter,
      by: 'unified-admin',
      at: new Date().toISOString(),
    })
    return unifiedJson(res)
  } catch (err) {
    console.error('[admin/all/tarot/grant] failed', err instanceof Error ? err.message : 'error')
    return unifiedJson({ ok: false, error: 'grant_failed' }, 500)
  }
}
