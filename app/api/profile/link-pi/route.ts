import { NextRequest, NextResponse } from 'next/server'
import { masterPiUidsFromEnv, requirePiSession } from '@/lib/operator-auth-server'
import { createSupabaseAdmin, hasSupabaseServiceRole } from '@/lib/supabase-admin'
import { isMasterNickname, MASTER_LEVEL_TITLE, MASTER_ROLE } from '@/lib/master-role'
import { isUidInMasterList } from '@/lib/community-mutate-auth'
import { assertTrustedMutationRequest } from '@/lib/request-origin'

export const runtime = 'nodejs'

/**
 * POST /api/profile/link-pi
 * Body: { nickname: string, createIfMissing?: boolean }
 *
 * Binds the verified Pi session uid to an app profile (P0-3).
 *
 * Allowed only when one of these holds:
 *  - the profile is already linked to this uid (idempotent), or
 *  - no profile exists yet and `createIfMissing` is set → a NEW profile row is
 *    created for this uid, or
 *  - the profile has no pi_uid, carries no operator/master flags, and has no
 *    point history (a bare nickname row created by this same onboarding), or
 *  - the profile is the operator profile and this uid was approved in
 *    MASTER_PI_UIDS on the server.
 *
 * Anything else is refused: a nickname string alone is never proof of
 * ownership. Operator/master flags are only written for uids approved in
 * MASTER_PI_UIDS; there is no nickname-based escalation.
 */

const PROFILE_SELECT = 'nickname, pi_uid, role, is_master'

type ProfileRow = {
  nickname: string | null
  pi_uid: string | null
  role: string | null
  is_master: boolean | null
}

function profileIsOperator(profile: ProfileRow): boolean {
  const role = String(profile.role ?? '')
    .toLowerCase()
    .trim()
  return profile.is_master === true || role === 'master' || role === 'operator'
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

  if (!nickname) {
    return NextResponse.json({ error: 'nickname required' }, { status: 400 })
  }
  if (nickname.length > 40) {
    return NextResponse.json({ error: 'nickname too long' }, { status: 400 })
  }

  const uidApprovedAsOperator = isUidInMasterList(
    session.uid,
    masterPiUidsFromEnv()
  )

  try {
    const admin = createSupabaseAdmin()

    // 1) Is this uid already bound to a profile?
    const { data: linkedRow, error: uidErr } = await admin
      .from('profiles')
      .select(PROFILE_SELECT)
      .eq('pi_uid', session.uid)
      .limit(1)
      .maybeSingle()

    if (uidErr) {
      console.error('[link-pi] uid lookup failed', uidErr.message)
      return NextResponse.json(
        { error: 'Profile lookup failed', code: 'LOOKUP_FAILED' },
        { status: 502 }
      )
    }

    if (linkedRow?.nickname) {
      const linkedProfile = linkedRow as ProfileRow
      const linkedNickname = String(linkedProfile.nickname)

      if (linkedNickname.trim().toLowerCase() !== nickname.toLowerCase()) {
        // The Pi uid already owns a profile. That profile — not the nickname a
        // client kept in its own storage — is what payments credit, so hand it
        // back instead of blocking the checkout with a 409. (A visitor moving
        // between the App Studio app and the main site can easily carry a
        // different local nickname.)
        console.warn('[link-pi] uid linked to a different nickname — returning linked profile', {
          nickname,
          linked_nickname: linkedNickname,
          uid_prefix: `${session.uid.slice(0, 6)}…`,
        })
        return linkResponse(linkedProfile, {
          pi_uid: session.uid,
          already_linked: true,
          created: false,
          operator_approved: uidApprovedAsOperator,
          requested_nickname_ignored: true,
        })
      }

      return linkResponse(linkedProfile, {
        pi_uid: session.uid,
        already_linked: true,
        created: false,
        operator_approved: uidApprovedAsOperator,
      })
    }

    // 2) Does a profile with this nickname exist?
    const { data: profileData, error: findErr } = await admin
      .from('profiles')
      .select(PROFILE_SELECT)
      .ilike('nickname', nickname)
      .limit(1)
      .maybeSingle()

    if (findErr) {
      console.error('[link-pi] profile lookup failed', findErr.message)
      return NextResponse.json(
        { error: 'Profile lookup failed', code: 'LOOKUP_FAILED' },
        { status: 502 }
      )
    }

    if (!profileData?.nickname) {
      if (!createIfMissing) {
        return NextResponse.json(
          { error: 'Profile not found for nickname', code: 'PROFILE_NOT_FOUND' },
          { status: 404 }
        )
      }

      // New profile owned by this verified uid from the start.
      const insertPayload: Record<string, unknown> = {
        nickname,
        birthdate: null,
        gender: null,
        pi_uid: session.uid,
      }
      if (uidApprovedAsOperator) {
        insertPayload.role = MASTER_ROLE
        insertPayload.is_master = true
        insertPayload.level_title = MASTER_LEVEL_TITLE
        insertPayload.total_points = 0
      }

      const { data: createdData, error: createErr } = await admin
        .from('profiles')
        .insert(insertPayload)
        .select(PROFILE_SELECT)
        .maybeSingle()

      if (createErr || !createdData) {
        console.error(
          '[link-pi] profile create failed',
          createErr?.message ?? 'no row returned'
        )
        return NextResponse.json(
          { error: 'Could not create profile', code: 'PROFILE_CREATE_FAILED' },
          { status: 409 }
        )
      }

      console.log('[link-pi] profile created for verified uid', {
        nickname,
        uid_prefix: `${session.uid.slice(0, 6)}…`,
      })

      return linkResponse(createdData as ProfileRow, {
        pi_uid: session.uid,
        already_linked: false,
        created: true,
        operator_approved: uidApprovedAsOperator,
      })
    }

    const profile = profileData as ProfileRow
    const dbNickname = String(profile.nickname)
    const profileUid = profile.pi_uid != null ? String(profile.pi_uid).trim() : ''

    if (profileUid && profileUid !== session.uid) {
      console.warn('[link-pi] nickname already linked to a different Pi uid', {
        nickname: dbNickname,
        uid_prefix: `${session.uid.slice(0, 6)}…`,
      })
      return NextResponse.json(
        {
          error: 'Nickname is already linked to a different Pi account',
          code: 'NICKNAME_ALREADY_LINKED',
        },
        { status: 409 }
      )
    }

    if (profileUid === session.uid) {
      return linkResponse(profile, {
        pi_uid: session.uid,
        already_linked: true,
        created: false,
        operator_approved: uidApprovedAsOperator,
      })
    }

    // 3) Unclaimed profile. Decide whether this session may own it.
    const protectedProfile =
      profileIsOperator(profile) || isMasterNickname(dbNickname)

    if (protectedProfile) {
      if (!uidApprovedAsOperator) {
        console.warn('[link-pi] refused to claim protected profile', {
          nickname: dbNickname,
          uid_prefix: `${session.uid.slice(0, 6)}…`,
        })
        return NextResponse.json(
          {
            error:
              'This profile belongs to an operator and cannot be linked automatically',
            code: 'PROFILE_PROTECTED',
          },
          { status: 403 }
        )
      }
    } else {
      // A profile with point history belongs to someone; refuse to take it over
      // on a nickname claim alone.
      const { count, error: pointsErr } = await admin
        .from('points')
        .select('id', { count: 'exact', head: true })
        .ilike('nickname', dbNickname)

      if (pointsErr) {
        console.error('[link-pi] points check failed', pointsErr.message)
        return NextResponse.json(
          { error: 'Profile lookup failed', code: 'LOOKUP_FAILED' },
          { status: 502 }
        )
      }

      if ((count ?? 0) > 0) {
        console.warn('[link-pi] refused to claim profile with history', {
          nickname: dbNickname,
          uid_prefix: `${session.uid.slice(0, 6)}…`,
        })
        return NextResponse.json(
          {
            error:
              'This profile has existing activity and needs operator approval to link',
            code: 'PROFILE_CLAIM_REQUIRES_REVIEW',
          },
          { status: 409 }
        )
      }
    }

    const payload: Record<string, unknown> = { pi_uid: session.uid }
    if (uidApprovedAsOperator && protectedProfile) {
      payload.role = MASTER_ROLE
      payload.is_master = true
      payload.level_title = MASTER_LEVEL_TITLE
    }

    const { data: updatedData, error: updErr } = await admin
      .from('profiles')
      .update(payload)
      .eq('nickname', dbNickname)
      .select(PROFILE_SELECT)
      .maybeSingle()

    if (updErr || !updatedData) {
      console.error(
        '[link-pi] update failed',
        updErr?.message ?? 'no row returned'
      )
      return NextResponse.json(
        { error: 'Link failed', code: 'UPDATE_FAILED' },
        { status: 502 }
      )
    }

    const updated = updatedData as ProfileRow
    if (String(updated.pi_uid ?? '') !== session.uid) {
      console.error('[link-pi] update returned unexpected pi_uid', {
        nickname: updated.nickname,
      })
      return NextResponse.json(
        { error: 'Link was not saved', code: 'UPDATE_NO_ROWS' },
        { status: 502 }
      )
    }

    console.log('[link-pi] linked', {
      nickname: updated.nickname,
      uid_prefix: `${session.uid.slice(0, 6)}…`,
      operator_approved: uidApprovedAsOperator,
    })

    return linkResponse(updated, {
      pi_uid: session.uid,
      already_linked: false,
      created: false,
      operator_approved: uidApprovedAsOperator,
    })
  } catch (err) {
    console.error('[link-pi] error', err instanceof Error ? err.message : 'error')
    return NextResponse.json(
      { error: 'Link failed', code: 'EXCEPTION' },
      { status: 500 }
    )
  }
}

/**
 * GET /api/profile/link-pi
 * Returns the current session's Pi uid and its linked profile / operator state.
 */
export async function GET(request: NextRequest) {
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
      .select(PROFILE_SELECT)
      .eq('pi_uid', session.uid)
      .limit(1)
      .maybeSingle()

    const profile = (data ?? null) as ProfileRow | null
    const operatorApproved = isUidInMasterList(
      session.uid,
      masterPiUidsFromEnv()
    )

    return NextResponse.json({
      authenticated: true,
      pi_uid: session.uid,
      pi_username: session.username,
      linked_nickname:
        profile?.nickname != null ? String(profile.nickname) : null,
      is_master: profile?.is_master === true,
      role: profile?.role != null ? String(profile.role) : null,
      is_operator: operatorApproved || (profile ? profileIsOperator(profile) : false),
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
