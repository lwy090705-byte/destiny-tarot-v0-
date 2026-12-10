import type { NextRequest } from 'next/server'
import { createSupabaseAdmin, hasSupabaseServiceRole } from '@/lib/supabase-admin'
import {
  allowRequest,
  clientIp,
  sharedError,
  sharedJson,
  sharedPreflight,
} from '@/lib/shared-cors'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

type GrantBody = {
  grantedBy?: string
  targetNickname?: string
  amount?: number
  reason?: string
}

/**
 * POST /api/shared/master/grant — master (대질주) point grant from the Pi app.
 * The grantor must be flagged as master/operator in the shared profiles table.
 */
export async function POST(request: NextRequest) {
  if (!hasSupabaseServiceRole()) {
    return sharedError(503, 'Shared API is not configured', 'SERVICE_ROLE_MISSING')
  }
  if (!allowRequest(`grant:${clientIp(request)}`, 20, 60_000)) {
    return sharedError(429, 'Too many requests', 'RATE_LIMITED')
  }

  let body: GrantBody
  try {
    body = (await request.json()) as GrantBody
  } catch {
    return sharedError(400, 'Invalid JSON')
  }

  const grantedBy = (body.grantedBy ?? '').trim()
  const target = (body.targetNickname ?? '').trim()
  const amount = Math.floor(Number(body.amount))
  const reason = ((body.reason ?? '').trim() || '마스터 포인트 지급').slice(0, 200)

  if (!grantedBy || !target || !Number.isFinite(amount) || amount <= 0 || amount > 100000) {
    return sharedError(400, 'Invalid grantor, target or amount')
  }

  try {
    const admin = createSupabaseAdmin()

    const { data: grantor, error: grantorErr } = await admin
      .from('profiles')
      .select('nickname, is_master, role')
      .ilike('nickname', grantedBy)
      .limit(1)
      .maybeSingle()

    if (grantorErr) {
      console.error('[shared/grant] grantor lookup failed', grantorErr.message)
      return sharedError(502, 'Lookup failed', 'LOOKUP_FAILED')
    }

    const role = String(grantor?.role ?? '').toLowerCase().trim()
    const isMaster =
      grantor != null &&
      (grantor.is_master === true || role === 'master' || role === 'operator')
    if (!isMaster) {
      return sharedError(403, 'Master permission required', 'FORBIDDEN')
    }

    const { data: profile, error: targetErr } = await admin
      .from('profiles')
      .select('nickname, total_points')
      .ilike('nickname', target)
      .limit(1)
      .maybeSingle()

    if (targetErr) {
      console.error('[shared/grant] target lookup failed', targetErr.message)
      return sharedError(502, 'Lookup failed', 'LOOKUP_FAILED')
    }
    if (!profile?.nickname) return sharedError(404, 'Profile not found', 'PROFILE_NOT_FOUND')

    const nick = String(profile.nickname)
    const current = Number(profile.total_points) || 0

    const { error: txErr } = await admin.from('points').insert({
      nickname: nick,
      point_type: 'master_grant',
      amount,
      description: reason,
    })
    if (txErr) console.warn('[shared/grant] points insert failed', txErr.message)

    const { error: updErr } = await admin
      .from('profiles')
      .update({ total_points: current + amount })
      .eq('nickname', nick)

    if (updErr) {
      console.error('[shared/grant] total update failed', updErr.message)
      return sharedError(502, 'Grant failed', 'GRANT_FAILED')
    }

    return sharedJson({ ok: true, targetNickname: nick, amount, grantedBy })
  } catch (err) {
    console.error('[shared/grant] error', err instanceof Error ? err.message : 'error')
    return sharedError(500, 'Grant failed')
  }
}

export async function OPTIONS() {
  return sharedPreflight()
}
