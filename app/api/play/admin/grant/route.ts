import type { NextRequest } from 'next/server'
import { createSupabaseAdmin, hasSupabaseServiceRole } from '@/lib/supabase-admin'
import { adminJson, requirePlayAdmin } from '@/lib/play-admin-http'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

type GrantBody = {
  nickname?: string
  amount?: number
  reason?: string
}

function escapeIlike(pattern: string): string {
  return pattern.replace(/[\\%_]/g, '\\$&')
}

/**
 * POST /api/play/admin/grant  { nickname, amount, reason }
 * Play 마스터(관리자 세션)가 특정 닉네임에 테스트/CS 포인트를 지급한다.
 *  - points 원장에 point_type='master_grant' · description 'play-admin · …' 행을 넣고
 *  - profiles.total_points 를 같은 만큼 올린다.
 *  - 닉네임만으로는 절대 호출 불가(관리자 쿠키/시크릿 필수).
 */
export async function POST(request: NextRequest) {
  const denied = requirePlayAdmin(request)
  if (denied) return denied
  if (!hasSupabaseServiceRole()) return adminJson({ error: 'SERVICE_ROLE_MISSING' }, 503)

  let body: GrantBody
  try {
    body = (await request.json()) as GrantBody
  } catch {
    return adminJson({ error: 'Invalid JSON' }, 400)
  }

  const target = (body.nickname ?? '').trim().slice(0, 40)
  const amount = Math.floor(Number(body.amount))
  const reason = ((body.reason ?? '').trim() || '테스트/CS 포인트 지급').slice(0, 160)

  if (!target) return adminJson({ error: 'nickname is required' }, 400)
  if (!Number.isFinite(amount) || amount <= 0 || amount > 100000) {
    return adminJson({ error: 'amount must be 1~100000' }, 400)
  }

  try {
    const admin = createSupabaseAdmin()

    const { data: profile, error: targetErr } = await admin
      .from('profiles')
      .select('nickname, total_points')
      .ilike('nickname', escapeIlike(target))
      .limit(1)
      .maybeSingle()

    if (targetErr) {
      console.error('[play/admin/grant] lookup failed', targetErr.message)
      return adminJson({ error: 'Lookup failed' }, 502)
    }
    if (!profile?.nickname) return adminJson({ error: 'Profile not found', code: 'PROFILE_NOT_FOUND' }, 404)

    const nick = String(profile.nickname)
    const current = Number(profile.total_points) || 0

    const { error: txErr } = await admin.from('points').insert({
      nickname: nick,
      point_type: 'master_grant',
      amount,
      description: `play-admin · ${reason}`,
    })
    if (txErr) {
      console.error('[play/admin/grant] points insert failed', txErr.message)
      return adminJson({ error: 'Grant failed (ledger)' }, 502)
    }

    const { error: updErr } = await admin
      .from('profiles')
      .update({ total_points: current + amount })
      .eq('nickname', nick)
    if (updErr) {
      console.error('[play/admin/grant] total update failed', updErr.message)
      return adminJson({ error: 'Grant failed (total)' }, 502)
    }

    console.log('[play/admin/grant] granted', { target: nick, amount })
    return adminJson({ ok: true, targetNickname: nick, amount, grantedBy: 'play-admin', before: current, after: current + amount })
  } catch (err) {
    console.error('[play/admin/grant] error', err instanceof Error ? err.message : 'error')
    return adminJson({ error: 'Grant failed' }, 500)
  }
}
