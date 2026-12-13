import { NextRequest, NextResponse } from 'next/server'
import { rejectPiRouteOnPlaystore } from '@/lib/pi-disabled-guard'
import { masterPiUidsFromEnv, requirePiSession } from '@/lib/operator-auth-server'
import { assertTrustedMutationRequest } from '@/lib/request-origin'
import { hasSupabaseServiceRole } from '@/lib/supabase-admin'
import { isUidInMasterList } from '@/lib/community-mutate-auth'
import { ensureProfileForPiSession } from '@/lib/pi-profile-link-server'
import {
  approvePiPayment,
  cancelPiPayment,
  fetchProfileByPiUid,
  getPiPayment,
  isPiPaymentsConfigured,
  isValidPiPaymentId,
  productRequiresLinkedProfile,
  savePiPaymentRecord,
  validatePiPayment,
} from '@/lib/pi-payments-server'

export const runtime = 'nodejs'

/**
 * POST /api/pi/approve
 * Body: { paymentId: string }
 *
 * Phase I of the Pi payment flow. The payment id comes from the SDK's
 * `onReadyForServerApproval` callback; nothing about price or product is taken
 * from the client. The payment is re-read from the Pi Platform API and must
 * belong to the signed-in Pi session, match a catalog product and its price.
 *
 * 503 (fail closed) when PI_API_KEY or the Supabase service role is missing.
 */
export async function POST(request: NextRequest) {
  const piDisabled = rejectPiRouteOnPlaystore()
  if (piDisabled) return piDisabled

  const origin = assertTrustedMutationRequest(request)
  if (!origin.ok) {
    return NextResponse.json(
      { ok: false, code: 'ORIGIN_REJECTED', error: origin.error },
      { status: origin.status }
    )
  }

  if (!isPiPaymentsConfigured()) {
    console.error('[pi/approve] PI_API_KEY is missing — refusing to approve payments')
    return NextResponse.json(
      { ok: false, code: 'PI_API_KEY_MISSING', error: 'Pi payments are not configured on the server' },
      { status: 503 }
    )
  }

  if (!hasSupabaseServiceRole()) {
    console.error('[pi/approve] SUPABASE_SERVICE_ROLE_KEY is missing — cannot verify the profile')
    return NextResponse.json(
      { ok: false, code: 'SERVICE_ROLE_MISSING', error: 'Payment delivery is not configured on the server' },
      { status: 503 }
    )
  }

  const session = requirePiSession(request)
  if (!session) {
    return NextResponse.json(
      { ok: false, code: 'PI_SESSION_REQUIRED', error: 'Pi session required' },
      { status: 401 }
    )
  }

  let paymentId = ''
  try {
    const body = (await request.json()) as { paymentId?: string }
    paymentId = body.paymentId?.trim() ?? ''
  } catch {
    return NextResponse.json(
      { ok: false, code: 'INVALID_BODY', error: 'Invalid JSON' },
      { status: 400 }
    )
  }

  if (!isValidPiPaymentId(paymentId)) {
    return NextResponse.json(
      { ok: false, code: 'INVALID_PAYMENT_ID', error: 'paymentId is invalid' },
      { status: 400 }
    )
  }

  const lookup = await getPiPayment(paymentId)
  if (!lookup.ok) {
    console.error('[pi/approve] payment lookup failed', lookup.status, lookup.error)
    return NextResponse.json(
      { ok: false, code: 'PAYMENT_LOOKUP_FAILED', error: 'Could not read the payment from Pi' },
      { status: 502 }
    )
  }

  const payment = lookup.data
  const check = validatePiPayment(payment, session.uid)
  if (!check.ok) {
    console.warn('[pi/approve] payment rejected', {
      code: check.code,
      status: check.status,
      paymentId,
      reason: check.message,
    })

    // A payment that is valid for this user but does not match the catalog can
    // never be approved — cancel it so the wallet flow does not hang.
    if (check.code !== 'UID_MISMATCH' && check.code !== 'PAYMENT_CANCELLED') {
      const cancelled = await cancelPiPayment(paymentId)
      if (!cancelled.ok) {
        console.warn('[pi/approve] cancel after rejection failed', cancelled.error)
      }
    }

    return NextResponse.json(
      { ok: false, code: check.code, error: check.message },
      { status: check.status }
    )
  }

  const { ok: profileOk, profile } = await fetchProfileByPiUid(session.uid)
  if (!profileOk) {
    return NextResponse.json(
      { ok: false, code: 'PROFILE_LOOKUP_FAILED', error: 'Could not read the linked profile' },
      { status: 502 }
    )
  }

  // The uid may have no profile yet even though the Pi account is verified
  // (first visit, or the same person on a new network). Bind it here rather
  // than cancelling a payment the user already started.
  let linkedNickname = profile?.nickname ? String(profile.nickname) : null
  if (productRequiresLinkedProfile(check.product) && !linkedNickname) {
    const ensured = await ensureProfileForPiSession({
      uid: session.uid,
      username: session.username,
      uidApprovedAsOperator: isUidInMasterList(session.uid, masterPiUidsFromEnv()),
    })
    if (ensured.ok) {
      linkedNickname = ensured.profile.nickname
      console.log('[pi/approve] linked the verified Pi account to a profile', {
        source: ensured.source,
        nickname: linkedNickname,
      })
    } else {
      const cancelled = await cancelPiPayment(paymentId)
      if (!cancelled.ok) {
        console.warn('[pi/approve] cancel without profile failed', cancelled.error)
      }
      return NextResponse.json(
        {
          ok: false,
          code: 'PROFILE_NOT_LINKED',
          error: 'Link a profile to this Pi account before paying',
        },
        { status: 409 }
      )
    }
  }

  const product = check.product
  const amount = Number(payment.amount) || 0

  if (payment.status?.developer_approved === true) {
    return NextResponse.json({
      ok: true,
      paymentId,
      productId: product.id,
      kind: product.kind,
      amount,
      alreadyApproved: true,
    })
  }

  const approved = await approvePiPayment(paymentId)
  if (!approved.ok) {
    console.error('[pi/approve] Pi approve failed', approved.status, approved.error)
    return NextResponse.json(
      { ok: false, code: 'APPROVE_FAILED', error: 'Pi approval failed' },
      { status: 502 }
    )
  }

  await savePiPaymentRecord(
    {
      identifier: payment.identifier,
      pi_uid: session.uid,
      nickname: linkedNickname,
      product_id: product.id,
      kind: product.kind,
      amount,
      txid: null,
      status: 'approved',
      network: payment.network ?? null,
      error: null,
      completed_at: null,
    },
    { ignoreExisting: true }
  )

  console.log('[pi/approve] approved', {
    paymentId,
    productId: product.id,
    kind: product.kind,
    amount,
    uid: `${session.uid.slice(0, 6)}…`,
  })

  return NextResponse.json({
    ok: true,
    paymentId,
    productId: product.id,
    kind: product.kind,
    amount,
    alreadyApproved: false,
  })
}
