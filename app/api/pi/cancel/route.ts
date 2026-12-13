import { NextRequest, NextResponse } from 'next/server'
import { rejectPiRouteOnPlaystore } from '@/lib/pi-disabled-guard'
import { requirePiSession } from '@/lib/operator-auth-server'
import { assertTrustedMutationRequest } from '@/lib/request-origin'
import { hasSupabaseServiceRole } from '@/lib/supabase-admin'
import {
  cancelPiPayment,
  getPiPayment,
  isPiPaymentsConfigured,
  isValidPiPaymentId,
  piPaymentProductId,
  savePiPaymentRecord,
} from '@/lib/pi-payments-server'

export const runtime = 'nodejs'

/**
 * POST /api/pi/cancel
 * Body: { paymentId: string }
 *
 * Cancels an incomplete payment that was never submitted to the blockchain
 * (used by the SDK's `onIncompletePaymentFound` handler). A payment that this
 * Pi user does not own, or one that already completed, is never cancelled.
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
    return NextResponse.json(
      { ok: false, code: 'PI_API_KEY_MISSING', error: 'Pi payments are not configured on the server' },
      { status: 503 }
    )
  }

  if (!hasSupabaseServiceRole()) {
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
    return NextResponse.json(
      { ok: false, code: 'PAYMENT_LOOKUP_FAILED', error: 'Could not read the payment from Pi' },
      { status: 502 }
    )
  }

  const payment = lookup.data
  if (!payment.user_uid || String(payment.user_uid) !== session.uid) {
    return NextResponse.json(
      { ok: false, code: 'UID_MISMATCH', error: 'Payment belongs to a different Pi user' },
      { status: 403 }
    )
  }

  if (payment.status?.developer_completed === true) {
    return NextResponse.json(
      { ok: false, code: 'PAYMENT_ALREADY_COMPLETED', error: 'Payment is already completed' },
      { status: 409 }
    )
  }

  if (payment.status?.cancelled || payment.status?.user_cancelled) {
    return NextResponse.json({ ok: true, paymentId, alreadyCancelled: true })
  }

  const cancelled = await cancelPiPayment(paymentId)
  if (!cancelled.ok) {
    console.error('[pi/cancel] Pi cancel failed', cancelled.status, cancelled.error)
    return NextResponse.json(
      { ok: false, code: 'CANCEL_FAILED', error: 'Pi cancellation failed' },
      { status: 502 }
    )
  }

  const productId = piPaymentProductId(payment) || 'unknown'
  await savePiPaymentRecord(
    {
      identifier: payment.identifier,
      pi_uid: session.uid,
      nickname: null,
      product_id: productId,
      kind: 'unknown',
      amount: Number(payment.amount) || 0,
      txid: payment.transaction?.txid ?? null,
      status: 'cancelled',
      network: payment.network ?? null,
      error: null,
      completed_at: null,
    },
    { ignoreExisting: true }
  )

  return NextResponse.json({ ok: true, paymentId, alreadyCancelled: false })
}
