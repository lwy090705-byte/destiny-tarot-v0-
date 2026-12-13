import { NextRequest, NextResponse } from 'next/server'
import { rejectPiRouteOnPlaystore } from '@/lib/pi-disabled-guard'
import { masterPiUidsFromEnv, requirePiSession } from '@/lib/operator-auth-server'
import { createSupabaseAdmin, hasSupabaseServiceRole } from '@/lib/supabase-admin'
import { isUidInMasterList } from '@/lib/community-mutate-auth'
import { assertTrustedMutationRequest } from '@/lib/request-origin'
import { resolveProfileForPiSession } from '@/lib/pi-profile-link-server'

export const runtime = 'nodejs'

/**
 * POST /api/profile/link-pi
 * Body: { nickname?: string, createIfMissing?: boolean }
 *
 * Binds the verified Pi session uid to an app profile (P0-3).
 *
 * A nickname string alone is never proof of ownership, so the route never lets
 * a nickname take a profile away from another Pi account. But it also never
 * blocks a signed-in Pi user: Pi hands out a different uid per app/network, and
 * someone who is already linked on Testnet arrives on Mainnet with a fresh uid
 * while their browser still holds the old nickname. `resolveProfileForPiSession`
 * walks uid → recorded pi_username → nickname → verified Pi username and always
 * finds or creates a profile the uid really owns (see lib/pi-profile-link-server.ts).
 *
 * Operator/master flags are only written for uids approved in MASTER_PI_UIDS;
 * there is no nickname-based escalation.
 */

type ProfileRow = {
  nickname: string | null
  role: string | null
  is_master: boolean | null
}

function linkResponse(
  profile: ProfileRow,
  extra?: Record<string, unknown>
): NextResponse {
  return NextResponse.json({
    ok: true,
    nickname: profile.nickname != null ? String(profile.nickname) : null,
    is_master: profile.is_master === true,
    role: profile.role != null ? String(profile.role) : null,
    ...extra,
  })
}

export async function POST(request: NextRequest) {
  const piDisabled = rejectPiRouteOnPlaystore()
  if (piDisabled) return piDisabled

  const origin = assertTrustedMutationRequest(request)
  if (!origin.ok) {
    return NextResponse.json(
      { error: origin.error, code: 'ORIGIN_REJECTED' },
      { status: origin.status }
    )
  }

  if (!hasSupabaseServiceRole()) {
    console.error('[link-pi] service role key is not configured')
    return NextResponse.json(
      { error: 'Profile linking is temporarily unavailable', code: 'SERVICE_UNAVAILABLE' },
      { status: 503 }
    )
  }

  const session = requirePiSession(request)
  if (!session) {
    return NextResponse.json(
      { error: 'Pi session required', code: 'PI_SESSION_REQUIRED' },
      { status: 401 }
    )
  }

  let nickname = ''
  let createIfMissing = false
  try {
    const body = (await request.json()) as {
      nickname?: string
      createIfMissing?: boolean
    }
    nickname = body.nickname?.trim() ?? ''
    createIfMissing = body.createIfMissing === true
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  if (nickname.length > 40) {
    return NextResponse.json({ error: 'nickname too long' }, { status: 400 })
  }

  const uidApprovedAsOperator = isUidInMasterList(
    session.uid,
    masterPiUidsFromEnv()
  )

  const resolution = await resolveProfileForPiSession({
    uid: session.uid,
    username: session.username,
    requestedNickname: nickname,
    createIfMissing,
    uidApprovedAsOperator,
  })

  if (!resolution.ok) {
    console.warn('[link-pi] resolve refused', resolution.status, resolution.code)
    return NextResponse.json(
      { error: resolution.error, code: resolution.code },
      { status: resolution.status }
    )
  }

  const alreadyLinked =
    resolution.source === 'pi_uid' || resolution.source === 'pi_username'

  if (resolution.requestedNicknameIgnored) {
    console.warn('[link-pi] client nickname differs from the linked profile — using the linked one', {
      requested: resolution.requestedNickname,
      linked: resolution.profile.nickname,
      uid_prefix: `${session.uid.slice(0, 6)}…`,
    })
  }

  return linkResponse(resolution.profile, {
    pi_uid: session.uid,
    already_linked: alreadyLinked,
    created: resolution.source === 'created',
    operator_approved: uidApprovedAsOperator,
    requested_nickname_ignored: resolution.requestedNicknameIgnored,
    link_source: resolution.source,
  })
}

/**
 * GET /api/profile/link-pi
 * Returns the current session's Pi uid and its linked profile / operator state.
 */
export async function GET(request: NextRequest) {
  const piDisabled = rejectPiRouteOnPlaystore()
  if (piDisabled) return piDisabled

  const session = requirePiSession(request)
  if (!session) {
    return NextResponse.json({
      authenticated: false,
      pi_uid: null,
      pi_username: null,
      linked_nickname: null,
      is_operator: false,
      reason: 'missing_pi_session',
    })
  }

  if (!hasSupabaseServiceRole()) {
    return NextResponse.json({
      authenticated: true,
      pi_uid: session.uid,
      pi_username: session.username,
      linked_nickname: null,
      is_operator: isUidInMasterList(session.uid, masterPiUidsFromEnv()),
      service_available: false,
    })
  }

  try {
    const admin = createSupabaseAdmin()
    const { data } = await admin
      .from('profiles')
      .select('nickname, role, is_master')
      .eq('pi_uid', session.uid)
      .limit(1)
      .maybeSingle()

    const profile = (data ?? null) as ProfileRow | null
    const operatorApproved = isUidInMasterList(
      session.uid,
      masterPiUidsFromEnv()
    )
    const role = String(profile?.role ?? '').toLowerCase().trim()

    return NextResponse.json({
      authenticated: true,
      pi_uid: session.uid,
      pi_username: session.username,
      linked_nickname:
        profile?.nickname != null ? String(profile.nickname) : null,
      is_master: profile?.is_master === true,
      role: profile?.role != null ? String(profile.role) : null,
      is_operator:
        operatorApproved ||
        profile?.is_master === true ||
        role === 'master' ||
        role === 'operator',
      operator_approved: operatorApproved,
      service_available: true,
    })
  } catch (err) {
    console.error('[link-pi GET]', err instanceof Error ? err.message : 'error')
    return NextResponse.json({
      authenticated: true,
      pi_uid: session.uid,
      pi_username: session.username,
      linked_nickname: null,
      is_operator: false,
      error: 'Lookup failed',
    })
  }
}
