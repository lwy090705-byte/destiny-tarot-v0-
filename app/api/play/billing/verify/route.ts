import { NextRequest, NextResponse } from 'next/server'
import crypto from 'node:crypto'
import { ANDROID_PACKAGE_NAME } from '@/lib/platform'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * POST /api/play/billing/verify
 * Body: { productId: string, purchaseToken: string }
 *
 * Google Play 영수증을 **확인만** 한다(지급 없음).
 *
 * 지급(포인트 적립·프리미엄 기간 부여)은 확인 결과를 받은 뒤 서버에서만 해야 하므로,
 * 이 라우트는 확인 결과(purchaseState/expiry)만 돌려주고 지급은 하지 않는다.
 * 지급을 켜려면 Play Console 상품·서비스 계정이 준비된 뒤 아래 `GRANT HOOK` 자리에
 * 포인트 원장/프리미엄 갱신을 붙이고 PLAY_BILLING_GRANT=on 으로 배포한다.
 *
 * 필요한 환경변수:
 *   PLAY_BILLING_ENABLED=true
 *   GOOGLE_PLAY_SERVICE_ACCOUNT_JSON=<서비스 계정 JSON 전체 문자열>
 *   NEXT_PUBLIC_ANDROID_PACKAGE_NAME=<패키지 이름>  (기본 com.appworksstudio.destinytarot)
 */
type Body = { productId?: string; purchaseToken?: string }

type ServiceAccount = { client_email?: string; private_key?: string }

const TOKEN_URL = 'https://oauth2.googleapis.com/token'
const SCOPE = 'https://www.googleapis.com/auth/androidpublisher'

function base64url(input: Buffer | string): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
}

async function getAccessToken(account: ServiceAccount): Promise<string | null> {
  if (!account.client_email || !account.private_key) return null
  const now = Math.floor(Date.now() / 1000)
  const header = base64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))
  const claim = base64url(
    JSON.stringify({
      iss: account.client_email,
      scope: SCOPE,
      aud: TOKEN_URL,
      iat: now,
      exp: now + 3600,
    })
  )
  const signer = crypto.createSign('RSA-SHA256')
  signer.update(`${header}.${claim}`)
  const signature = base64url(signer.sign(account.private_key))
  const assertion = `${header}.${claim}.${signature}`

  const res = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion,
    }),
  })
  if (!res.ok) {
    console.error('[play/verify] token exchange failed', res.status)
    return null
  }
  const data = (await res.json()) as { access_token?: string }
  return data.access_token ?? null
}

export async function POST(request: NextRequest) {
  let body: Body
  try {
    body = (await request.json()) as Body
  } catch {
    return NextResponse.json({ ok: false, code: 'INVALID_BODY' }, { status: 400 })
  }

  const productId = body.productId?.trim() ?? ''
  const purchaseToken = body.purchaseToken?.trim() ?? ''
  if (!productId || !purchaseToken) {
    return NextResponse.json({ ok: false, code: 'INVALID_BODY' }, { status: 400 })
  }

  if (process.env.PLAY_BILLING_ENABLED !== 'true') {
    // 아직 Play Console 상품·서비스 계정이 없다 — 결제는 됐지만 지급은 대기 상태.
    return NextResponse.json({
      ok: false,
      code: 'NOT_CONFIGURED',
      productId,
      message: 'Google Play billing verification is not configured yet.',
    })
  }

  let account: ServiceAccount
  try {
    account = JSON.parse(process.env.GOOGLE_PLAY_SERVICE_ACCOUNT_JSON ?? '{}') as ServiceAccount
  } catch {
    return NextResponse.json({ ok: false, code: 'NOT_CONFIGURED' }, { status: 503 })
  }

  const accessToken = await getAccessToken(account)
  if (!accessToken) {
    return NextResponse.json({ ok: false, code: 'NOT_CONFIGURED' }, { status: 503 })
  }

  const isSubscription = productId.startsWith('premium_')
  const url = isSubscription
    ? `https://androidpublisher.googleapis.com/androidpublisher/v3/applications/${encodeURIComponent(
        ANDROID_PACKAGE_NAME
      )}/purchases/subscriptions/${encodeURIComponent(productId)}/tokens/${encodeURIComponent(
        purchaseToken
      )}`
    : `https://androidpublisher.googleapis.com/androidpublisher/v3/applications/${encodeURIComponent(
        ANDROID_PACKAGE_NAME
      )}/purchases/products/${encodeURIComponent(productId)}/tokens/${encodeURIComponent(
        purchaseToken
      )}`

  try {
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: 'no-store',
    })

    if (!res.ok) {
      console.warn('[play/verify] google rejected', res.status)
      return NextResponse.json(
        { ok: false, code: 'GOOGLE_REJECTED', productId, message: `HTTP ${res.status}` },
        { status: 200 }
      )
    }

    const data = (await res.json()) as {
      purchaseState?: number
      paymentState?: number
      expiryTimeMillis?: string
      acknowledgementState?: number
      orderId?: string
    }

    const purchased = isSubscription
      ? data.paymentState === 1 || data.paymentState === 2
      : data.purchaseState === 0

    if (!purchased) {
      return NextResponse.json({
        ok: false,
        code: 'GOOGLE_REJECTED',
        productId,
        purchaseState: data.purchaseState,
        message: 'Purchase is not in a paid state.',
      })
    }

    /*
     * GRANT HOOK — 여기서만 지급한다.
     *   if (process.env.PLAY_BILLING_GRANT === 'on') {
     *     await grantPlayBillingProduct({ productId, orderId: data.orderId, nickname })
     *   }
     * 지금은 확인만 하고 지급은 하지 않는다(중복 지급·가짜 영수증 사고를 막기 위해).
     */

    return NextResponse.json({
      ok: true,
      productId,
      purchaseState: isSubscription ? data.paymentState : data.purchaseState,
      expiryTimeMillis: data.expiryTimeMillis,
      orderId: data.orderId,
    })
  } catch (err) {
    console.error('[play/verify] request failed', err instanceof Error ? err.message : err)
    return NextResponse.json({ ok: false, code: 'NETWORK' }, { status: 502 })
  }
}
