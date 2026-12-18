/**
 * Google Play 인앱 결제(Billing) 브리지 — Play 스토어 빌드 전용.
 *
 * 웹 화면은 결제창을 직접 띄울 수 없으므로, Android 껍데기(TWA/Capacitor)가
 * `window.PlayBillingBridge` 를 주입하고 웹은 그 다리만 호출한다.
 * 다리가 없으면(일반 브라우저) 결제를 "할 수 없다"고 정직하게 알리고,
 * 광고로 포인트를 모으는 길만 남긴다. 가짜 구매 성공은 만들지 않는다.
 *
 * ── Android 쪽이 구현해야 하는 계약 (버전 1) ─────────────────────────────
 *   window.PlayBillingBridge = {
 *     version: 1,
 *     getProducts(ids: string[]): Promise<Array<{
 *       productId: string
 *       priceText: string        // 예: "₩4,900" (Play Console이 정한 실제 표시가)
 *       currencyCode: string     // 예: "KRW"
 *       title?: string
 *     }>>,
 *     purchase(productId: string): Promise<{
 *       status: 'purchased' | 'pending' | 'cancelled' | 'unavailable' | 'failed'
 *       purchaseToken?: string
 *       orderId?: string
 *       message?: string
 *     }>,
 *     finishTransaction(args: {
 *       productId: string
 *       purchaseToken: string
 *       consume: boolean         // 포인트(소모품)=true, 구독=false
 *     }): Promise<{ ok: boolean; message?: string }>
 *   }
 *
 * 자세한 연결 순서는 docs/playstore-build.md 참고.
 */

import type { PlanId } from '@/lib/premium-plans'

export type PlayBillingProductKind = 'subs' | 'inapp'

export type PlayBillingProduct = {
  /** Google Play Console 에 등록할 상품 ID */
  productId: string
  kind: PlayBillingProductKind
  /** 구독 상품이면 어느 프리미엄 기간인지 */
  planId?: PlanId
  /** 소모품(포인트) 상품이면 지급 포인트 */
  points?: number
  /** 소모품 보너스 포인트 */
  bonusPoints?: number
  badge?: 'popular' | 'best'
  /**
   * Play Console 상품이 아직 만들어지기 전 화면에 보여 줄 제안가.
   * 실제 표시가는 콘솔이 정한 값(브리지 getProducts)이 우선한다.
   */
  defaultPriceKrw: number
  defaultPriceUsd: number
}

/** 구독 상품 — 기간은 lib/premium-plans.ts 의 PlanId 와 1:1로 맞춘다. */
export const PLAY_PREMIUM_PRODUCTS: readonly PlayBillingProduct[] = [
  {
    productId: 'premium_monthly',
    kind: 'subs',
    planId: 'monthly',
    defaultPriceKrw: 4900,
    defaultPriceUsd: 3.99,
  },
  {
    productId: 'premium_quarterly',
    kind: 'subs',
    planId: 'quarterly',
    badge: 'popular',
    defaultPriceKrw: 13000,
    defaultPriceUsd: 9.99,
  },
  {
    productId: 'premium_yearly',
    kind: 'subs',
    planId: 'yearly',
    badge: 'best',
    defaultPriceKrw: 39000,
    defaultPriceUsd: 29.99,
  },
]

/** 소모품 상품 — 포인트 충전. 10P 로 한 번 분석하는 앱이라 100P부터 시작한다. */
export const PLAY_POINTS_PRODUCTS: readonly PlayBillingProduct[] = [
  {
    productId: 'points_100',
    kind: 'inapp',
    points: 100,
    defaultPriceKrw: 1200,
    defaultPriceUsd: 0.99,
  },
  {
    productId: 'points_300',
    kind: 'inapp',
    points: 300,
    bonusPoints: 30,
    defaultPriceKrw: 3300,
    defaultPriceUsd: 2.99,
  },
  {
    productId: 'points_600',
    kind: 'inapp',
    points: 600,
    bonusPoints: 90,
    defaultPriceKrw: 5900,
    defaultPriceUsd: 5.99,
  },
  {
    productId: 'points_1200',
    kind: 'inapp',
    points: 1200,
    bonusPoints: 300,
    badge: 'popular',
    defaultPriceKrw: 12000,
    defaultPriceUsd: 10.99,
  },
]

export const PLAY_ALL_PRODUCTS: readonly PlayBillingProduct[] = [
  ...PLAY_PREMIUM_PRODUCTS,
  ...PLAY_POINTS_PRODUCTS,
]

export function findPlayProduct(productId: string): PlayBillingProduct | null {
  const id = productId.trim()
  if (!id) return null
  return PLAY_ALL_PRODUCTS.find((p) => p.productId === id) ?? null
}

export function findPlayPremiumProduct(planId: PlanId): PlayBillingProduct {
  return (
    PLAY_PREMIUM_PRODUCTS.find((p) => p.planId === planId) ?? PLAY_PREMIUM_PRODUCTS[0]
  )
}

export function totalPointsOfPlayProduct(product: PlayBillingProduct): number {
  return (product.points ?? 0) + (product.bonusPoints ?? 0)
}

/** 브리지가 정한 실제 표시가를 우선 쓰고, 없으면 제안가를 쓴다. */
export function formatPlayPrice(
  product: PlayBillingProduct,
  language: string,
  priceText?: string | null
): string {
  const live = priceText?.trim()
  if (live) return live
  if (language === 'ko') {
    return `₩${product.defaultPriceKrw.toLocaleString('ko-KR')}`
  }
  return `$${product.defaultPriceUsd.toFixed(2)}`
}

/* ------------------------------------------------------------------ */
/* 브리지                                                              */
/* ------------------------------------------------------------------ */

export type PlayBillingBridgeProduct = {
  productId: string
  priceText: string
  currencyCode: string
  title?: string
}

export type PlayBillingPurchaseStatus =
  | 'purchased'
  | 'pending'
  | 'cancelled'
  | 'unavailable'
  | 'failed'

export type PlayBillingPurchaseResult = {
  status: PlayBillingPurchaseStatus
  purchaseToken?: string
  orderId?: string
  message?: string
}

type PlayBillingBridge = {
  version?: number
  getProducts?: (ids: string[]) => Promise<PlayBillingBridgeProduct[]>
  purchase?: (productId: string) => Promise<PlayBillingPurchaseResult>
  finishTransaction?: (args: {
    productId: string
    purchaseToken: string
    consume: boolean
  }) => Promise<{ ok: boolean; message?: string }>
}

function getBridge(): PlayBillingBridge | null {
  if (typeof window === 'undefined') return null
  const bridge = (window as Window & { PlayBillingBridge?: PlayBillingBridge })
    .PlayBillingBridge
  if (!bridge || typeof bridge.purchase !== 'function') return null
  return bridge
}

/** Android 껍데기가 결제 다리를 넣었는가 (일반 브라우저면 false). */
export function isPlayBillingAvailable(): boolean {
  return getBridge() !== null
}

/**
 * Play Console에 등록된 상품의 실제 표시가를 가져온다.
 * 다리가 없거나 실패하면 빈 Map — 화면은 제안가를 그대로 보여 준다.
 */
export async function loadPlayBillingPrices(
  ids: string[] = PLAY_ALL_PRODUCTS.map((p) => p.productId)
): Promise<Map<string, string>> {
  const bridge = getBridge()
  const prices = new Map<string, string>()
  if (!bridge?.getProducts) return prices
  try {
    const list = await bridge.getProducts(ids)
    for (const item of list ?? []) {
      if (item?.productId && item.priceText) {
        prices.set(item.productId, item.priceText)
      }
    }
  } catch (err) {
    console.warn('[play-billing] getProducts failed', err)
  }
  return prices
}

/**
 * 결제창을 연다. 화면(웹)에서 만든 구매 성공은 없고, Android가 확인한 결과만 돌려준다.
 * 다리가 없으면 `unavailable` — UI는 "Google Play 앱에서만 결제할 수 있어요"를 보여 준다.
 */
export async function purchasePlayBillingProduct(
  productId: string
): Promise<PlayBillingPurchaseResult> {
  const bridge = getBridge()
  if (!bridge?.purchase) return { status: 'unavailable' }
  try {
    const result = await bridge.purchase(productId)
    if (!result || typeof result.status !== 'string') {
      return { status: 'failed', message: 'Empty billing response' }
    }
    return result
  } catch (err) {
    return {
      status: 'failed',
      message: err instanceof Error ? err.message : 'Billing error',
    }
  }
}

/** 소모품은 소비(consume), 구독은 확인(acknowledge) — Android 쪽에서 처리한다. */
export async function finishPlayTransaction(
  productId: string,
  purchaseToken: string
): Promise<boolean> {
  const bridge = getBridge()
  if (!bridge?.finishTransaction || !purchaseToken) return false
  const product = findPlayProduct(productId)
  try {
    const res = await bridge.finishTransaction({
      productId,
      purchaseToken,
      consume: product?.kind === 'inapp',
    })
    return Boolean(res?.ok)
  } catch (err) {
    console.warn('[play-billing] finishTransaction failed', err)
    return false
  }
}

/* ------------------------------------------------------------------ */
/* 서버 검증 (영수증 확인)                                             */
/* ------------------------------------------------------------------ */

export type PlayPurchaseVerifyResult = {
  ok: boolean
  code?:
    | 'NOT_CONFIGURED'
    | 'INVALID_BODY'
    | 'GOOGLE_REJECTED'
    | 'NETWORK'
    | 'SERVER_ERROR'
  productId?: string
  purchaseState?: number
  message?: string
  /** 서버가 지급까지 마쳤는가(포인트 적립 / 구독 활성화) */
  granted?: boolean
  pointsAdded?: number
  premiumType?: string
  premiumExpiresAt?: string | null
  alreadyGranted?: boolean
}

/**
 * Google Play 영수증을 서버에서 확인하고, 유효하면 서버가 바로 지급한다
 * (`/api/play/billing/verify` — 포인트 원장 적립 / profiles 프리미엄 활성화).
 * `nickname` 은 지급 대상 프로필이다.
 */
export async function verifyPlayPurchaseOnServer(args: {
  productId: string
  purchaseToken: string
  nickname: string
}): Promise<PlayPurchaseVerifyResult> {
  try {
    const res = await fetch('/api/play/billing/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(args),
    })
    const body = (await res.json().catch(() => null)) as PlayPurchaseVerifyResult | null
    if (!body) return { ok: false, code: 'SERVER_ERROR' }
    return body
  } catch (err) {
    return {
      ok: false,
      code: 'NETWORK',
      message: err instanceof Error ? err.message : 'Network error',
    }
  }
}
