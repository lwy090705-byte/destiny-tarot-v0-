import { NextRequest, NextResponse } from 'next/server'
import {
  completePiPayment,
  getPiPayment,
  isPiPaymentsConfigured,
  isValidPiPaymentId,
  readPiPaymentMetadata,
} from '@/lib/pi-payments-server'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const TXID_PATTERN = /^[A-Za-z0-9]{16,160}$/

/**
 * POST /pi-test/complete — /pi-test 순수 진단 페이지의 1 Pi 결제 테스트 전용.
 * "1 Pi · metadata.test === 'pi-test'" 결제만 Pi Platform 에서 완료 처리한다.
 * 포인트·프리미엄 등 어떤 것도 지급하지 않는다. /pi-test 폴더와 함께 제거 예정.
 */
export async function POST(request: NextRequest) {
  if (!isPiPaymentsConfigured()) {
    return NextResponse.json(
      { ok: false, code: 'PI_API_KEY_MISSING', error: 'PI_API_KEY is missing' },
      { status: 503 }
    )
  }

  let paymentId = ''
  let txid = ''
  try {
    const body = (await request.json()) as { paymentId?: string; txid?: string }
    paymentId = body.paymentId?.trim() ?? ''
    txid = body.txid?.trim() ?? ''
  } catch {
    return NextResponse.json({ ok: false, code: 'INVALID_BODY', error: 'Invalid JSON' }, { status: 400 })
  }

  if (!isValidPiPaymentId(paymentId)) {
    return NextResponse.json(
      { ok: false, code: 'INVALID_PAYMENT_ID', error: 'paymentId is invalid' },
      { status: 400 }
    )
  }
  if (!TXID_PATTERN.test(txid)) {
    return NextResponse.json({ ok: false, code: 'INVALID_TXID', error: 'txid is invalid' }, { status: 400 })
  }

  const lookup = await getPiPayment(paymentId)
  if (!lookup.ok) {
    return NextResponse.json(
      { ok: false, code: 'PAYMENT_LOOKUP_FAILED', error: lookup.error },
      { status: 502 }
    )
  }

  const payment = lookup.data
  const meta = readPiPaymentMetadata(payment)
  const amount = Number(payment.amount)

  if (meta.test !== 'pi-test' || amount !== 1) {
    return NextResponse.json(
      { ok: false, code: 'NOT_PI_TEST', error: 'Only the 1 Pi pi-test payment can be completed here' },
      { status: 400 }
    )
  }

  if (payment.status?.developer_completed === true) {
    return NextResponse.json({ ok: true, paymentId, alreadyCompleted: true })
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
    return NextResponse.json(
      { ok: false, code: 'TXID_MISMATCH', error: 'txid does not match the Pi payment' },
      { status: 400 }
    )
  }
  if (payment.transaction.verified === false) {
    return NextResponse.json(
      { ok: false, code: 'TRANSACTION_NOT_VERIFIED', error: 'Pi has not verified the transaction yet' },
      { status: 409 }
    )
  }

  const completed = await completePiPayment(paymentId, txid)
  if (!completed.ok) {
    console.error('[pi-test/complete] Pi complete failed', completed.status, completed.error)
    return NextResponse.json(
      { ok: false, code: 'COMPLETE_FAILED', error: completed.error },
      { status: 502 }
    )
  }

  console.log('[pi-test/complete] completed', { paymentId, txid })
  return NextResponse.json({ ok: true, paymentId, txid, alreadyCompleted: false })
}

export function GET() {
  return NextResponse.json({ ok: false, code: 'METHOD_NOT_ALLOWED' }, { status: 405 })
}
