import { NextRequest, NextResponse } from 'next/server'
import crypto from 'node:crypto'
import { ANDROID_PACKAGE_NAME } from '@/lib/platform'
import { findPlayProduct } from '@/lib/play-billing'
import { grantPlayBillingProduct, sanitizePlayNickname } from '@/lib/play-billing-grant-server'
import { hasSupabaseServiceRole } from '@/lib/supabase-admin'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * POST /api/play/billing/verify
 * Body: { productId: string, purchaseToken: string, nickname: string }
 *
 * Google Play 영수증을 확인하고, 유효한 결제이면 **서버에서만** 지급한다.
 *   - 포인트 상품(points_*): `points` 원장에 적립 + `profiles.total_points` 동기화
 *   - 구독 상품(premium_*): `profiles.premium_active/type/started_at/expires_at` 갱신
 *   - 같은 주문(orderId, 없으면 구매 토큰)으로는 한 번만 지급한다(멱등).
 *
 * 필요한 환경변수 (Vercel 프로젝트 destiny-tarot-playstore, Production + Preview):
 *   PLAY_BILLING_ENABLED=true                 영수증 확인+지급 켜기
 *   GOOGLE_PLAY_SERVICE_ACCOUNT_JSON=<서비스 계정 JSON 전체 문자열>  androidpublisher 권한
 *   NEXT_PUBLIC_ANDROID_PACKAGE_NAME=com.appworksstudio.destinytarot  (코드 기본값과 동일)
 *   NEXT_PUBLIC_SUPABASE_URL · SUPABASE_SERVICE_ROLE_KEY   (지급에 필요 · 이미 설정됨)
 *   PLAY_BILLING_GRANT=off                     (선택) 확인만 하고 지급을 끄는 비상 스위치
 */
type Body = { productId?: string; purchaseToken?: string; nickname?: string }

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
  const nickname = sanitizePlayNickname(body.nickname)
  if (!productId || !purchaseToken || purchaseToken.length > 4096) {
    return NextResponse.json({ ok: false, code: 'INVALID_BODY' }, { status: 400 })
  }

  // 카탈로그(lib/play-billing.ts)에 있는 상품만 확인·지급한다.
  const product = findPlayProduct(productId)
  if (!product) {
    return NextResponse.json(
      { ok: false, code: 'INVALID_BODY', productId, message: 'Unknown productId' },
      { status: 400 }
    )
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

  const grantEnabled = process.env.PLAY_BILLING_GRANT !== 'off'
  if (grantEnabled && !nickname) {
    return NextResponse.json(
      {
        ok: false,
        code: 'INVALID_BODY',
        productId,
        message: 'nickname is required to grant the purchase',
      },
      { status: 400 }
    )
  }
  if (grantEnabled && !hasSupabaseServiceRole()) {
    console.error('[play/verify] SUPABASE_SERVICE_ROLE_KEY missing — cannot grant')
    return NextResponse.json(
      { ok: false, code: 'SERVER_ERROR', productId, message: 'Grant storage is not configured' },
      { status: 503 }
    )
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

  const isSubscription = product.kind === 'subs'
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

    // ── 지급: 검증을 통과한 결제만, 이 서버에서 service role 로만 적립한다 ──
    let granted: {
      pointsAdded?: number
      premiumType?: string
      premiumExpiresAt?: string | null
      alreadyGranted?: boolean
    } | null = null

    if (grantEnabled) {
      const grant = await grantPlayBillingProduct({
        product,
        purchaseToken,
        orderId: data.orderId ?? null,
        nickname,
      })
      if (!grant.ok) {
        console.error('[play/verify] grant failed', grant.code, grant.message)
        return NextResponse.json(
          { ok: false, code: 'SERVER_ERROR', productId, message: grant.message },
          { status: 502 }
        )
      }
      granted = {
        pointsAdded: grant.pointsAdded,
        premiumType: grant.premiumType,
        premiumExpiresAt: grant.premiumExpiresAt,
        alreadyGranted: grant.alreadyGranted,
      }
    }

    return NextResponse.json({
      ok: true,
      productId,
      purchaseState: isSubscription ? data.paymentState : data.purchaseState,
      expiryTimeMillis: data.expiryTimeMillis,
      orderId: data.orderId,
      granted: Boolean(granted),
      ...(granted ?? {}),
    })
  } catch (err) {
    console.error('[play/verify] request failed', err instanceof Error ? err.message : err)
    return NextResponse.json({ ok: false, code: 'NETWORK' }, { status: 502 })
  }
}
