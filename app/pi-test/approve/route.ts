import { NextRequest, NextResponse } from 'next/server'
import {
  approvePiPayment,
  getPiPayment,
  isPiPaymentsConfigured,
  isValidPiPaymentId,
  readPiPaymentMetadata,
} from '@/lib/pi-payments-server'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * POST /pi-test/approve — /pi-test 순수 진단 페이지의 1 Pi 결제 테스트 전용.
 * `/api/pi/approve` 의 상품 카탈로그·세션·포인트 지급 검증과 무관하게, Pi Platform
 * 에서 읽은 결제가 "1 Pi · metadata.test === 'pi-test'" 인 경우에만 승인한다.
 * 어떤 상품·포인트도 지급하지 않는다. /pi-test 폴더와 함께 제거 예정.
 */
export async function POST(request: NextRequest) {
  if (!isPiPaymentsConfigured()) {
    return NextResponse.json(
      { ok: false, code: 'PI_API_KEY_MISSING', error: 'PI_API_KEY is missing' },
      { status: 503 }
    )
  }

  let paymentId = ''
  try {
    const body = (await request.json()) as { paymentId?: string }
    paymentId = body.paymentId?.trim() ?? ''
  } catch {
    return NextResponse.json({ ok: false, code: 'INVALID_BODY', error: 'Invalid JSON' }, { status: 400 })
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
      { ok: false, code: 'PAYMENT_LOOKUP_FAILED', error: lookup.error },
      { status: 502 }
    )
  }

  const payment = lookup.data
  const meta = readPiPaymentMetadata(payment)
  const amount = Number(payment.amount)

  if (meta.test !== 'pi-test' || amount !== 1) {
    return NextResponse.json(
      {
        ok: false,
        code: 'NOT_PI_TEST',
        error: 'Only the 1 Pi pi-test payment can be approved here',
        amount: payment.amount,
        metadata: meta,
      },
      { status: 400 }
    )
  }

  if (payment.status?.cancelled || payment.status?.user_cancelled) {
    return NextResponse.json(
      { ok: false, code: 'PAYMENT_CANCELLED', error: 'Payment is cancelled' },
      { status: 409 }
    )
  }

  if (payment.direction && payment.direction !== 'user_to_app') {
    return NextResponse.json(
      { ok: false, code: 'DIRECTION_INVALID', error: 'Only user-to-app payments are accepted' },
      { status: 400 }
    )
  }

  if (payment.status?.developer_approved === true) {
    return NextResponse.json({ ok: true, paymentId, alreadyApproved: true })
  }

  const approved = await approvePiPayment(paymentId)
  if (!approved.ok) {
    console.error('[pi-test/approve] Pi approve failed', approved.status, approved.error)
    return NextResponse.json(
      { ok: false, code: 'APPROVE_FAILED', error: approved.error },
      { status: 502 }
    )
  }

  console.log('[pi-test/approve] approved', { paymentId })
  return NextResponse.json({ ok: true, paymentId, alreadyApproved: false })
}

export function GET() {
  return NextResponse.json({ ok: false, code: 'METHOD_NOT_ALLOWED' }, { status: 405 })
}
