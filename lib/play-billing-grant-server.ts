/**
 * Google Play 인앱 결제 지급 (서버 전용 · service role).
 *
 * `POST /api/play/billing/verify` 가 Google Play 영수증을 확인한 **뒤에만** 호출한다.
 *
 * - 포인트 상품(points_*): `points` 원장에 지급 행을 넣고 `profiles.total_points` 도 맞춘다.
 * - 구독 상품(premium_*): `profiles.premium_active/type/started_at/expires_at` 를 갱신한다.
 * - 멱등성: 같은 주문(`orderId`, 없으면 구매 토큰)으로는 두 번 지급하지 않는다.
 *   지급 기록은 기존 `points` 원장을 그대로 쓴다(새 테이블 없이 동작):
 *     - 포인트: 지급 행 자체의 description 에 주문 키가 들어 있다.
 *     - 구독: amount 0 · point_type 'play_subscription' 인 확인 행으로 기록한다(합계에 영향 없음).
 */

import { createSupabaseAdmin } from '@/lib/supabase-admin'
import {
  totalPointsOfPlayProduct,
  type PlayBillingProduct,
} from '@/lib/play-billing'
import { computePremiumExpiresAtFromExisting } from '@/lib/premium-plans'

export type PlayGrantResult =
  | {
      ok: true
      alreadyGranted: boolean
      nickname: string
      pointsAdded?: number
      premiumType?: string
      premiumExpiresAt?: string | null
    }
  | { ok: false; code: string; message: string }

type ProfileRow = {
  nickname: string | null
  premium_started_at: string | null
  premium_expires_at: string | null
  total_points: number | null
}

/** 화면(useUser)의 닉네임과 같은 규칙 — 공백 정리·길이 제한. */
export function sanitizePlayNickname(raw: unknown): string {
  if (typeof raw !== 'string') return ''
  return raw.trim().replace(/\s+/g, ' ').slice(0, 40)
}

function escapeIlike(pattern: string): string {
  return pattern.replace(/[\\%_]/g, '\\$&')
}

async function readProfileByNickname(
  admin: ReturnType<typeof createSupabaseAdmin>,
  nickname: string
): Promise<{ ok: boolean; profile: ProfileRow | null; error?: string }> {
  const { data, error } = await admin
    .from('profiles')
    .select('nickname, premium_started_at, premium_expires_at, total_points')
    .ilike('nickname', escapeIlike(nickname))
    .limit(1)
    .maybeSingle()

  if (error) return { ok: false, profile: null, error: error.message }
  return { ok: true, profile: (data as ProfileRow | null) ?? null }
}

export async function grantPlayBillingProduct(args: {
  product: PlayBillingProduct
  purchaseToken: string
  orderId?: string | null
  nickname: string
}): Promise<PlayGrantResult> {
  const { product } = args
  const nickname = sanitizePlayNickname(args.nickname)
  if (!nickname) {
    return { ok: false, code: 'NICKNAME_REQUIRED', message: 'A profile nickname is required to grant a purchase' }
  }

  // 주문 식별자: Google 이 준 orderId 우선, 없으면 구매 토큰.
  const orderKey = (args.orderId?.trim() || args.purchaseToken.trim()).slice(0, 260)
  if (!orderKey) {
    return { ok: false, code: 'INVALID_BODY', message: 'Missing purchase identifier' }
  }

  let admin: ReturnType<typeof createSupabaseAdmin>
  try {
    admin = createSupabaseAdmin()
  } catch (err) {
    return {
      ok: false,
      code: 'SERVICE_ROLE_MISSING',
      message: err instanceof Error ? err.message : 'Supabase admin unavailable',
    }
  }

  let { ok: readOk, profile, error: readError } = await readProfileByNickname(admin, nickname)
  if (!readOk) {
    return { ok: false, code: 'PROFILE_LOOKUP_FAILED', message: readError ?? 'Could not read profile' }
  }
  if (!profile) {
    // 닉네임 저장이 아직 DB에 닿지 못한 경우에도 결제를 잃지 않도록 최소 프로필 행을 만든다.
    const { error: insertError } = await admin.from('profiles').insert({
      nickname,
      birthdate: null,
      gender: null,
    })
    if (insertError && insertError.code !== '23505') {
      console.error('[play/grant] profile insert failed', insertError.message)
      return { ok: false, code: 'PROFILE_NOT_FOUND', message: 'Could not find or create the profile' }
    }
    const retry = await readProfileByNickname(admin, nickname)
    if (!retry.ok || !retry.profile) {
      return { ok: false, code: 'PROFILE_NOT_FOUND', message: 'Could not find or create the profile' }
    }
    profile = retry.profile
  }
  const savedNickname = String(profile.nickname ?? nickname)
  const nickPattern = escapeIlike(savedNickname)

  const isPremium = product.kind === 'subs'
  const markerType = isPremium ? 'play_subscription' : 'purchase'
  const markerLike = `%${escapeIlike(orderKey)}%`

  // 멱등성: 같은 주문으로 이미 지급했는지 확인한다.
  const { data: existingRows, error: dupError } = await admin
    .from('points')
    .select('id')
    .ilike('nickname', nickPattern)
    .eq('point_type', markerType)
    .ilike('description', markerLike)
    .limit(1)

  if (dupError) {
    console.error('[play/grant] idempotency check failed', dupError.message)
    return { ok: false, code: 'GRANT_CHECK_FAILED', message: 'Could not check the grant record' }
  }
  if ((existingRows?.length ?? 0) > 0) {
    return { ok: true, alreadyGranted: true, nickname: savedNickname }
  }

  if (isPremium) {
    const premiumType = product.planId
    if (!premiumType) {
      return { ok: false, code: 'PRODUCT_MISCONFIGURED', message: 'Subscription product has no plan' }
    }
    const nowIso = new Date().toISOString()
    const startedAt = profile.premium_started_at ?? nowIso
    const expiresAt = computePremiumExpiresAtFromExisting(premiumType, profile.premium_expires_at)

    const { data: updated, error: updateError } = await admin
      .from('profiles')
      .update({
        premium_active: true,
        premium_type: premiumType,
        premium_started_at: startedAt,
        premium_expires_at: expiresAt,
      })
      .ilike('nickname', nickPattern)
      .select('nickname, premium_expires_at')
      .maybeSingle()

    if (updateError || !updated) {
      console.error('[play/grant] premium update failed', updateError?.message ?? 'no row updated')
      return { ok: false, code: 'PREMIUM_UPDATE_FAILED', message: 'Could not activate premium' }
    }
    const savedExpiry =
      (updated as { premium_expires_at?: string | null }).premium_expires_at ?? expiresAt

    // 구독 지급 확인 행(amount 0 — 잔액 합계에는 영향 없음). 실패해도 지급 자체는 유효하다.
    const { error: markerError } = await admin.from('points').insert({
      nickname: savedNickname,
      point_type: markerType,
      amount: 0,
      description: `Google Play subscription ${product.productId} · ${orderKey}`,
    })
    if (markerError) {
      console.warn('[play/grant] subscription marker insert failed', markerError.message)
    }

    // /admin 대시보드용 Play 결제 기록 (best effort — 실패해도 지급은 유효).
    const { error: purchaseError } = await admin.from('play_purchases').insert({
      nickname: savedNickname,
      product_id: product.productId,
      product_kind: 'subs',
      order_key: orderKey,
      points_added: 0,
      premium_type: premiumType,
      status: 'granted',
    })
    if (purchaseError) {
      console.warn('[play/grant] purchase record failed', purchaseError.code ?? purchaseError.message)
    }

    console.log('[play/grant] premium granted', {
      nickname: savedNickname,
      productId: product.productId,
      premiumType,
      premiumExpiresAt: savedExpiry,
    })

    return {
      ok: true,
      alreadyGranted: false,
      nickname: savedNickname,
      premiumType,
      premiumExpiresAt: savedExpiry ? String(savedExpiry) : null,
    }
  }

  const points = totalPointsOfPlayProduct(product)
  if (points <= 0) {
    return { ok: false, code: 'PRODUCT_MISCONFIGURED', message: 'Points product has no amount' }
  }

  const { error: insertError } = await admin.from('points').insert({
    nickname: savedNickname,
    point_type: markerType,
    amount: points,
    description: `Google Play purchase ${product.productId} · ${orderKey}`,
  })
  if (insertError) {
    console.error('[play/grant] points insert failed', insertError.message)
    return { ok: false, code: 'POINTS_INSERT_FAILED', message: 'Could not add points' }
  }

  // `points` 원장이 잔액의 기준이고, profiles.total_points 는 호환용 합계(실패해도 지급은 유효).
  const currentTotal = Number(profile.total_points) || 0
  const { error: totalError } = await admin
    .from('profiles')
    .update({ total_points: currentTotal + points })
    .ilike('nickname', nickPattern)
  if (totalError) {
    console.warn('[play/grant] total_points update failed', totalError.message)
  }

  // /admin 대시보드용 Play 결제 기록 (best effort — 실패해도 지급은 유효).
  const { error: purchaseError } = await admin.from('play_purchases').insert({
    nickname: savedNickname,
    product_id: product.productId,
    product_kind: 'inapp',
    order_key: orderKey,
    points_added: points,
    status: 'granted',
  })
  if (purchaseError) {
    console.warn('[play/grant] purchase record failed', purchaseError.code ?? purchaseError.message)
  }

  console.log('[play/grant] points granted', {
    nickname: savedNickname,
    productId: product.productId,
    points,
  })

  return { ok: true, alreadyGranted: false, nickname: savedNickname, pointsAdded: points }
}
