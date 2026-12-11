import type { NextRequest } from 'next/server'
import { createHash, timingSafeEqual } from 'node:crypto'
import { createSupabaseAdmin, hasSupabaseServiceRole } from '@/lib/supabase-admin'
import { MASTER_GRANT_KEY_SHA256 } from '@/lib/master-grant-key'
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
 *
 * Authorization is a shared secret held only by the master (P0 security fix):
 *   - `x-master-secret: <secret>` header, or
 *   - `Authorization: Bearer <secret>`
 * The secret must match ADMIN_MASTER_SECRET (fallback: DESTINY_TAROT_MASTER_SECRET)
 * when that env var is set; otherwise it must match the SHA-256 fingerprint in
 * lib/master-grant-key.ts. Either way the plaintext key exists only in the
 * master's vault, never in source.
 *
 * A nickname in the request body (`grantedBy`) is NEVER accepted as proof of
 * identity — the previous nickname-only shortcut let anyone grant points by
 * sending `grantedBy: "대질주"`. Missing/invalid secret → 401, no key configured
 * at all → 503 (fail closed).
 */

function sha256Hex(value: string): string {
  return createHash('sha256').update(value, 'utf8').digest('hex')
}

/** Fingerprint of the configured key: env secret if set, else built-in. */
function expectedFingerprint(): { fingerprint: string; source: 'env' | 'builtin' } {
  const raw = (
    process.env.ADMIN_MASTER_SECRET ??
    process.env.DESTINY_TAROT_MASTER_SECRET ??
    ''
  ).trim()
  if (raw.length > 0) return { fingerprint: sha256Hex(raw), source: 'env' }
  return { fingerprint: MASTER_GRANT_KEY_SHA256, source: 'builtin' }
}

function presentedSecret(request: NextRequest): string | null {
  const header = request.headers.get('x-master-secret')?.trim()
  if (header) return header

  const auth = request.headers.get('authorization')?.trim() ?? ''
  const bearer = /^bearer\s+(.+)$/i.exec(auth)
  if (bearer?.[1]) return bearer[1].trim()

  return null
}

/** Constant-time comparison of two SHA-256 hex digests. */
function fingerprintMatches(presented: string, expected: string): boolean {
  const a = Buffer.from(sha256Hex(presented), 'utf8')
  const b = Buffer.from(expected.toLowerCase(), 'utf8')
  if (a.length !== b.length) return false
  return timingSafeEqual(a, b)
}

export async function POST(request: NextRequest) {
  const ip = clientIp(request)

  const expected = expectedFingerprint()
  if (!expected.fingerprint) {
    console.error('[shared/grant] no master grant key configured — denying')
    return sharedError(
      503,
      'Master grant is not configured',
      'MASTER_SECRET_MISSING'
    )
  }

  if (!allowRequest(`grant-auth-fail:${ip}`, 10, 60_000)) {
    return sharedError(429, 'Too many requests', 'RATE_LIMITED')
  }

  const presented = presentedSecret(request)
  if (!presented || !fingerprintMatches(presented, expected.fingerprint)) {
    console.warn('[shared/grant] denied — master secret missing or invalid', {
      ip,
      hadSecret: Boolean(presented),
      keySource: expected.source,
    })
    return sharedError(401, 'Master secret required', 'UNAUTHORIZED')
  }

  if (!hasSupabaseServiceRole()) {
    return sharedError(503, 'Shared API is not configured', 'SERVICE_ROLE_MISSING')
  }
  if (!allowRequest(`grant:${ip}`, 20, 60_000)) {
    return sharedError(429, 'Too many requests', 'RATE_LIMITED')
  }

  let body: GrantBody
  try {
    body = (await request.json()) as GrantBody
  } catch {
    return sharedError(400, 'Invalid JSON')
  }

  const grantedBy = ((body.grantedBy ?? '').trim() || 'master').slice(0, 40)
  const target = (body.targetNickname ?? '').trim()
  const amount = Math.floor(Number(body.amount))
  const reason = ((body.reason ?? '').trim() || '마스터 포인트 지급').slice(0, 200)

  if (!target || !Number.isFinite(amount) || amount <= 0 || amount > 100000) {
    return sharedError(400, 'Invalid target or amount')
  }

  try {
    const admin = createSupabaseAdmin()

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

    console.log('[shared/grant] granted', { target: nick, amount, grantedBy, ip })
    return sharedJson({ ok: true, targetNickname: nick, amount, grantedBy })
  } catch (err) {
    console.error('[shared/grant] error', err instanceof Error ? err.message : 'error')
    return sharedError(500, 'Grant failed')
  }
}

export async function OPTIONS() {
  return sharedPreflight()
}
