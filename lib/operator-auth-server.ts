import type { NextRequest } from 'next/server'
import { readPiSessionFromRequest, type PiVerifiedUser } from '@/lib/pi-session-server'
import { createSupabaseAdmin, hasSupabaseServiceRole } from '@/lib/supabase-admin'
import {
  isUidInMasterList,
  parseMasterPiUidsEnv,
} from '@/lib/community-mutate-auth'

/**
 * Operator authorization (P0-1).
 *
 * A caller is an operator only when ALL of the following hold:
 *  - the request carries a Pi session signed by this server (cookie or
 *    Authorization / X-Pi-Session header), and
 *  - the session uid is listed in MASTER_PI_UIDS / OPERATOR_PI_UIDS (server
 *    env), or a profiles row looked up BY THAT UID is flagged
 *    is_master === true or role in (master, operator).
 *
 * Nicknames, request-body strings and client-side flags are never accepted as
 * proof of identity. The previous nickname-only master shortcut has been
 * removed entirely.
 */

/** Comma-separated Pi UIDs allowed as operators (server env only). Optional path. */
export function masterPiUidsFromEnv(): string[] {
  return parseMasterPiUidsEnv(
    process.env.MASTER_PI_UIDS ?? process.env.OPERATOR_PI_UIDS
  )
}

export function requirePiSession(request: NextRequest): PiVerifiedUser | null {
  return readPiSessionFromRequest(request)
}

export function assertServiceRoleConfigured():
  | { ok: true }
  | { ok: false; status: 503; error: string } {
  if (!hasSupabaseServiceRole()) {
    return {
      ok: false,
      status: 503,
      error:
        'SUPABASE_SERVICE_ROLE_KEY is not configured on the server (must not be NEXT_PUBLIC_)',
    }
  }
  if (process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY) {
    console.error(
      '[security] NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY must not be set — remove it'
    )
  }
  return { ok: true }
}

export type OperatorAccess =
  | { ok: true; user: PiVerifiedUser; label: string }
  | { ok: false; status: number; error: string; reason: string }

/**
 * Verified Pi session → operator. No nickname path exists.
 */
export async function assertOperatorSession(
  request: NextRequest
): Promise<OperatorAccess> {
  const user = requirePiSession(request)
  if (!user) {
    return {
      ok: false,
      status: 401,
      error: 'Pi session required',
      reason: 'pi_session_required',
    }
  }

  // Server-env allow-list (uid only) — does not need a DB round trip.
  if (isUidInMasterList(user.uid, masterPiUidsFromEnv())) {
    return { ok: true, user, label: user.username }
  }

  const service = assertServiceRoleConfigured()
  if (!service.ok) {
    return {
      ok: false,
      status: service.status,
      error: service.error,
      reason: 'service_role_missing',
    }
  }

  try {
    const admin = createSupabaseAdmin()
    const { data, error } = await admin
      .from('profiles')
      .select('pi_uid, is_master, role')
      .eq('pi_uid', user.uid)
      .limit(1)
      .maybeSingle()

    if (error) {
      console.error('[operator] profile lookup failed', error.message)
      return {
        ok: false,
        status: 500,
        error: 'Operator check failed',
        reason: 'profile_lookup_failed',
      }
    }

    const role = String(data?.role ?? '').toLowerCase().trim()
    const allowed =
      data != null &&
      String(data.pi_uid ?? '') === user.uid &&
      (data.is_master === true || role === 'master' || role === 'operator')

    if (!allowed) {
      console.warn('[operator] denied — no operator flags for session uid', {
        reason: 'not_operator',
        uidPrefix: `${user.uid.slice(0, 6)}…`,
      })
      return {
        ok: false,
        status: 403,
        error: 'Not an operator',
        reason: 'not_operator',
      }
    }

    return { ok: true, user, label: user.username }
  } catch (err) {
    console.error(
      '[operator] assert failed',
      err instanceof Error ? err.message : 'error'
    )
    return {
      ok: false,
      status: 500,
      error: 'Operator check failed',
      reason: 'exception',
    }
  }
}

/**
 * Backwards-compatible entry point. Operator access is Pi-session only;
 * the second argument (nickname) is accepted but ignored so stale callers
 * cannot reintroduce a nickname gate.
 */
export async function assertOperatorAccess(
  request: NextRequest,
  _nickname?: string | null
): Promise<OperatorAccess> {
  return assertOperatorSession(request)
}

/** Load profile linked to a Pi uid (service role). */
export async function fetchProfileByPiUid(piUid: string): Promise<{
  nickname: string | null
  is_master: boolean
  role: string | null
  pi_uid: string | null
} | null> {
  const admin = createSupabaseAdmin()
  const { data, error } = await admin
    .from('profiles')
    .select('nickname, is_master, role, pi_uid')
    .eq('pi_uid', piUid)
    .limit(1)
    .maybeSingle()

  if (error || !data) return null
  return {
    nickname: data.nickname != null ? String(data.nickname) : null,
    is_master: data.is_master === true,
    role: data.role != null ? String(data.role) : null,
    pi_uid: data.pi_uid != null ? String(data.pi_uid) : null,
  }
}

/** Resolve author's linked pi_uid from profiles by author nickname (display name). */
export async function fetchAuthorPiUidByNickname(
  authorNickname: string
): Promise<string | null> {
  const nick = authorNickname.trim()
  if (!nick) return null
  const admin = createSupabaseAdmin()
  const { data, error } = await admin
    .from('profiles')
    .select('pi_uid')
    .ilike('nickname', nick)
    .limit(1)
    .maybeSingle()

  if (error || !data?.pi_uid) return null
  return String(data.pi_uid)
}
