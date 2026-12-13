import { NextRequest, NextResponse } from 'next/server'
import { rejectPiRouteOnPlaystore } from '@/lib/pi-disabled-guard'
import { masterPiUidsFromEnv, requirePiSession } from '@/lib/operator-auth-server'
import { assertTrustedMutationRequest } from '@/lib/request-origin'
import { hasSupabaseServiceRole } from '@/lib/supabase-admin'
import { isUidInMasterList } from '@/lib/community-mutate-auth'
import { ensureProfileForPiSession } from '@/lib/pi-profile-link-server'
import {
  completePiPayment,
  fetchProfileByPiUid,
  findPiPaymentRecord,
  getPiPayment,
  grantPiProduct,
  isPiPaymentsConfigured,
  isValidPiPaymentId,
  productRequiresLinkedProfile,
  savePiPaymentRecord,
  validatePiPayment,
} from '@/lib/pi-payments-server'

export const runtime = 'nodejs'

const TXID_PATTERN = /^[A-Za-z0-9]{16,160}$/

/**
 * POST /api/pi/complete
 * Body: { paymentId: string, txid: string }
 *
 * Phase III of the Pi payment flow. Only after Pi returns 200 for the
 * server-side completion does the purchased product get delivered
 * (premium subscription, points, or donation points), with the service role.
 *
 * Idempotent: a payment that is already completed is never granted twice.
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
    console.error('[pi/complete] PI_API_KEY is missing — refusing to complete payments')
    return NextResponse.json(
      { ok: false, code: 'PI_API_KEY_MISSING', error: 'Pi payments are not configured on the server' },
      { status: 503 }
    )
  }

  if (!hasSupabaseServiceRole()) {
    console.error('[pi/complete] SUPABASE_SERVICE_ROLE_KEY is missing — cannot deliver the product')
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
  let txid = ''
  try {
    const body = (await request.json()) as { paymentId?: string; txid?: string }
    paymentId = body.paymentId?.trim() ?? ''
    txid = body.txid?.trim() ?? ''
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

  if (!TXID_PATTERN.test(txid)) {
    return NextResponse.json(
      { ok: false, code: 'INVALID_TXID', error: 'txid is invalid' },
      { status: 400 }
    )
  }

  const lookup = await getPiPayment(paymentId)
  if (!lookup.ok) {
    console.error('[pi/complete] payment lookup failed', lookup.status, lookup.error)
    return NextResponse.json(
      { ok: false, code: 'PAYMENT_LOOKUP_FAILED', error: 'Could not read the payment from Pi' },
      { status: 502 }
    )
  }

  const payment = lookup.data
  const check = validatePiPayment(payment, session.uid)
  if (!check.ok) {
    console.warn('[pi/complete] payment rejected', {
      code: check.code,
      status: check.status,
      paymentId,
      reason: check.message,
    })
    return NextResponse.json(
      { ok: false, code: check.code, error: check.message },
      { status: check.status }
    )
  }

  const product = check.product
  const amount = Number(payment.amount) || 0
  const baseResponse = {
    paymentId,
    productId: product.id,
    kind: product.kind,
    amount,
  }

  // Already granted in a previous run — never grant twice.
  const record = await findPiPaymentRecord(payment.identifier)
  if (record.status === 'completed') {
    return NextResponse.json({ ok: true, ...baseResponse, alreadyCompleted: true })
  }

  if (payment.status?.developer_completed === true) {
    // Pi already completed this payment (for example a retry after our own
    // delivery failed). A `grant_failed` receipt means the previous attempt
    // never wrote anything, so delivery is safe to retry. Anything else is an
    // unverifiable replay — never grant twice.
    if (record.status !== 'grant_failed') {
      console.warn('[pi/complete] payment already completed without a retryable receipt', {
        paymentId,
      })
      await savePiPaymentRecord({
        identifier: payment.identifier,
        pi_uid: session.uid,
        nickname: null,
        product_id: product.id,
        kind: product.kind,
        amount,
        txid: payment.transaction?.txid ?? txid,
        status: 'needs_review',
        network: payment.network ?? null,
        error: 'developer_completed before local receipt',
        completed_at: null,
      })
      return NextResponse.json(
        {
          ok: false,
          code: 'PAYMENT_ALREADY_COMPLETED',
          error: 'Payment was completed before without a local delivery record — support review required',
          ...baseResponse,
        },
        { status: 409 }
      )
    }

    const retryGrant = await grantPiProduct(payment, product, session.uid)

    if (!retryGrant.ok) {
      console.error('[pi/complete] grant retry failed', {
        paymentId,
        code: retryGrant.code,
        message: retryGrant.message,
      })
      await savePiPaymentRecord({
        identifier: payment.identifier,
        pi_uid: session.uid,
        nickname: null,
        product_id: product.id,
        kind: product.kind,
        amount,
        txid: payment.transaction?.txid ?? txid,
        status: 'grant_failed',
        network: payment.network ?? null,
        error: retryGrant.code,
        completed_at: null,
      })
      return NextResponse.json(
        {
          ok: false,
          code: 'GRANT_FAILED',
          error: 'Payment completed but the product could not be delivered',
          grantCode: retryGrant.code,
          ...baseResponse,
        },
        { status: 500 }
      )
    }

    await savePiPaymentRecord({
      identifier: payment.identifier,
      pi_uid: session.uid,
      nickname: retryGrant.nickname,
      product_id: product.id,
      kind: product.kind,
      amount,
      txid: payment.transaction?.txid ?? txid,
      status: 'completed',
      network: payment.network ?? null,
      error: null,
      completed_at: new Date().toISOString(),
    })

    return NextResponse.json({
      ok: true,
      ...baseResponse,
      alreadyCompleted: false,
      nickname: retryGrant.nickname,
      premiumType: retryGrant.premiumType ?? null,
      premiumExpiresAt: retryGrant.premiumExpiresAt ?? null,
      pointsAdded: retryGrant.pointsAdded ?? null,
    })
  }

  if (payment.status?.developer_approved !== true) {
    return NextResponse.json(
      { ok: false, code: 'PAYMENT_NOT_APPROVED', error: 'Payment has not been approved' },
      { status: 409 }
    )
  }

  if (!payment.transaction?.txid) {
    return NextResponse.json(
      { ok: false, code: 'NO_TRANSACTION', error: 'Payment has no blockchain transaction yet' },
      { status: 409 }
    )
  }

  if (String(payment.transaction.txid) !== txid) {
    console.warn('[pi/complete] txid mismatch', { paymentId })
    return NextResponse.json(
      { ok: false, code: 'TXID_MISMATCH', error: 'txid does not match the Pi payment' },
      { status: 400 }
    )
  }

  if (payment.transaction.verified === false) {
    return NextResponse.json(
      { ok: false, code: 'TRANSACTION_NOT_VERIFIED', error: 'Pi has not verified the transaction' },
      { status: 409 }
    )
  }

  const { ok: profileOk, profile } = await fetchProfileByPiUid(session.uid)
  if (!profileOk) {
    return NextResponse.json(
      { ok: false, code: 'PROFILE_LOOKUP_FAILED', error: 'Could not read the linked profile' },
      { status: 502 }
    )
  }
  let linkedNickname = profile?.nickname ? String(profile.nickname) : null
  if (productRequiresLinkedProfile(product) && !linkedNickname) {
    // Same fallback as approve: a verified Pi account always gets a profile so
    // an already-paid purchase is never lost behind a 409.
    const ensured = await ensureProfileForPiSession({
      uid: session.uid,
      username: session.username,
      uidApprovedAsOperator: isUidInMasterList(session.uid, masterPiUidsFromEnv()),
    })
    if (ensured.ok) {
      linkedNickname = ensured.profile.nickname
      console.log('[pi/complete] linked the verified Pi account to a profile', {
        source: ensured.source,
        nickname: linkedNickname,
      })
    } else {
      return NextResponse.json(
        { ok: false, code: 'PROFILE_NOT_LINKED', error: 'Link a profile to this Pi account first' },
        { status: 409 }
      )
    }
  }

  const completed = await completePiPayment(payment.identifier, txid)
  if (!completed.ok) {
    // The user may not have paid — never deliver before Pi returns 200.
    console.error('[pi/complete] Pi complete failed', completed.status, completed.error)
    return NextResponse.json(
      { ok: false, code: 'COMPLETE_FAILED', error: 'Pi completion failed' },
      { status: 502 }
    )
  }

  const grant = await grantPiProduct(payment, product, session.uid)
  if (!grant.ok) {
    console.error('[pi/complete] grant failed after completion', {
      paymentId,
      code: grant.code,
      message: grant.message,
    })
    await savePiPaymentRecord({
      identifier: payment.identifier,
      pi_uid: session.uid,
      nickname: linkedNickname,
      product_id: product.id,
      kind: product.kind,
      amount,
      txid,
      status: 'grant_failed',
      network: payment.network ?? null,
      error: grant.code,
      completed_at: null,
    })
    return NextResponse.json(
      {
        ok: false,
        code: 'GRANT_FAILED',
        error: 'Payment completed but the product could not be delivered',
        grantCode: grant.code,
        ...baseResponse,
      },
      { status: 500 }
    )
  }

  await savePiPaymentRecord({
    identifier: payment.identifier,
    pi_uid: session.uid,
    nickname: grant.nickname,
    product_id: product.id,
    kind: product.kind,
    amount,
    txid,
    status: 'completed',
    network: payment.network ?? null,
    error: null,
    completed_at: new Date().toISOString(),
  })

  console.log('[pi/complete] completed', {
    paymentId,
    productId: product.id,
    kind: product.kind,
    amount,
    pointsAdded: grant.pointsAdded ?? 0,
    premiumExpiresAt: grant.premiumExpiresAt ?? null,
  })

  return NextResponse.json({
    ok: true,
    ...baseResponse,
    alreadyCompleted: false,
    nickname: grant.nickname,
    premiumType: grant.premiumType ?? null,
    premiumExpiresAt: grant.premiumExpiresAt ?? null,
    pointsAdded: grant.pointsAdded ?? null,
  })
}
