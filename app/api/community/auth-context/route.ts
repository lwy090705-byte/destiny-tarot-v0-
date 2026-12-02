import { NextRequest, NextResponse } from 'next/server'
import {
  assertOperatorSession,
  assertServiceRoleConfigured,
  fetchProfileByPiUid,
  masterPiUidsFromEnv,
  requirePiSession,
} from '@/lib/operator-auth-server'
import { isUidInMasterList } from '@/lib/community-mutate-auth'

export const runtime = 'nodejs'

/**
 * GET /api/community/auth-context
 * Operator UI context for the verified Pi session (P0-1).
 * A `nickname` query parameter is ignored — nicknames are not credentials.
 */
export async function GET(request: NextRequest) {
  const session = requirePiSession(request)
  if (!session) {
    return NextResponse.json({
      authenticated: false,
      isOperator: false,
      linkedNickname: null,
      piUid: null,
      authKind: null,
      reason: 'pi_session_required',
    })
  }

  const operatorApproved = isUidInMasterList(
    session.uid,
    masterPiUidsFromEnv()
  )

  const service = assertServiceRoleConfigured()
  if (!service.ok) {
    return NextResponse.json({
      authenticated: true,
      isOperator: operatorApproved,
      linkedNickname: null,
      piUid: session.uid,
      authKind: operatorApproved ? 'pi' : null,
      serviceRoleConfigured: false,
      warning: service.error,
    })
  }

  const operator = await assertOperatorSession(request)
  const profile = await fetchProfileByPiUid(session.uid)

  return NextResponse.json({
    authenticated: true,
    isOperator: operator.ok,
    authKind: operator.ok ? 'pi' : null,
    linkedNickname: profile?.nickname ?? null,
    piUid: session.uid,
    piUsername: session.username,
    operatorApproved,
    serviceRoleConfigured: true,
  })
}
