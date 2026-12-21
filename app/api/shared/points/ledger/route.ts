import type { NextRequest } from 'next/server'
import { createSupabaseAdmin, hasSupabaseServiceRole } from '@/lib/supabase-admin'
import {
  allowRequest,
  clientIp,
  sharedError,
  sharedJson,
  sharedPreflight,
} from '@/lib/shared-cors'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * POST /api/shared/points/ledger — append one row to the `points` ledger.
 *
 * `points` is locked (RLS on, anon/authenticated: SELECT only — see
 * supabase/all_tables_rls_lock.sql), so the web app awards/spends points
 * through this route with the service-role client.
 *
 * Guards (a public write route must not become a mint):
 *   * point_type must be one of the types the web app itself produces.
 *     `purchase` / `donation` belong to Pi payments and `master_grant` to
 *     /api/operator/grant-points — both are server-only and rejected here.
 *   * |amount| <= 5000 per request (the largest real reward is the 20P
 *     attendance / roulette and fortune prices are single digits).
 *   * a negative amount cannot take the nickname's balance below zero.
 *
 * Play 판 프리미엄 차감 타입
 *   fortune_past_life(20) · fortune_auspicious(20) · fortune_palm(30) ·
 *   fortune_face(30) · fortune_zodiac(10) · talisman_purchase(50/100)
 *
 * 신규 가입 보너스(`signup_bonus`)는 특별 규칙을 지킨다:
 *   * 금액은 +30P 로 고정(다른 금액 거절).
 *   * 같은 닉네임에 `signup_bonus` 행이 이미 있으면 거절(409 SIGNUP_BONUS_ALREADY_PAID).
 *   * 같은 기기(지급 성공 시 심는 `dt_signup_bonus=1` 쿠키)에서 또 요청하면 거절
 *     (409 SIGNUP_BONUS_DEVICE_USED).
 *   * profiles 에 실제로 존재하는 닉네임만 지급한다(400 PROFILE_NOT_FOUND).
 *
 * 보상형 광고 보상(`ad_reward` · `ad_shop`) 가드 — 2026-12-21 광고 시청 보상 10P→20P 상향:
 *   * `ad_shop`(Play 포인트 상점): 금액은 +20P 고정(다른 금액 거절, BAD_AD_REWARD_AMOUNT).
 *   * `ad_reward`(포인트 부족 팝업 광고 시청 보상 +20P · 보너스 룰렛/뽑기 당첨액):
 *     +20P 또는 룰렛·뽑기 당첨 금액(10·20·40·50P)만 허용한다. 룰렛 확률 보상은 바꾸지 않는다.
 */

const NICK_MAX = 32
const DESCRIPTION_MAX = 200
const MAX_ABS_AMOUNT = 5_000
const PAGE_SIZE = 1_000
const MAX_BALANCE_ROWS = 50_000

const SIGNUP_BONUS_POINTS = 30
const SIGNUP_BONUS_COOKIE = 'dt_signup_bonus'
const SIGNUP_BONUS_COOKIE_MAX_AGE = 60 * 60 * 24 * 365

/** 보상형 광고 1회 시청 보상 — 포인트 부족 팝업(ad_reward)·Play 포인트 상점(ad_shop) 모두 +20P. */
const AD_WATCH_REWARD_POINTS = 20
/** 보너스 룰렛·뽑기(광고 시청 후 하루 3회)의 확률 당첨 금액 — 2026-12-21 지시로 룰렛은 그대로 둔다. */
const ROULETTE_AD_REWARD_POINTS = new Set([10, 20, 40, 50])

const CLIENT_POINT_TYPES = new Set([
  'reward',
  'spend',
  'attendance',
  'ad_reward',
  'ad_shop',
  'fortune_myungli',
  'fortune_compatibility',
  'fortune_daily',
  'fortune_newyear',
  'fortune_mbti',
  'fortune_mbti_feature',
  'fortune_mbti_premium',
  'fortune_tarot',
  'fortune_zodiac',
  'fortune_past_life',
  'fortune_auspicious',
  'fortune_palm',
  'fortune_face',
  'talisman_purchase',
  'signup_bonus',
  'referral_bonus',
  'referral_reward',
  'achievement_reward',
])

function escapeIlike(value: string): string {
  return value.replace(/[%_\\]/g, '\\$&')
}

type Body = {
  nickname?: string
  pointType?: string
  amount?: number
  description?: string | null
}

async function readBalance(
  admin: ReturnType<typeof createSupabaseAdmin>,
  nickname: string
): Promise<number> {
  let total = 0
  for (let from = 0; from < MAX_BALANCE_ROWS; from += PAGE_SIZE) {
    const { data, error } = await admin
      .from('points')
      .select('amount')
      .eq('nickname', nickname)
      .range(from, from + PAGE_SIZE - 1)
    if (error) throw new Error(error.message)
    const page = (data ?? []) as { amount?: number | string | null }[]
    for (const row of page) total += Number(row.amount) || 0
    if (page.length < PAGE_SIZE) break
  }
  return total
}

export async function POST(request: NextRequest) {
  if (!hasSupabaseServiceRole()) {
    return sharedError(503, 'Shared API is not configured', 'SERVICE_ROLE_MISSING')
  }
  if (!allowRequest(`points-ledger:${clientIp(request)}`, 60, 60_000)) {
    return sharedError(429, 'Too many requests', 'RATE_LIMITED')
  }

  let body: Body
  try {
    body = (await request.json()) as Body
  } catch {
    return sharedError(400, 'Invalid JSON')
  }

  const nickname = typeof body.nickname === 'string' ? body.nickname.trim().slice(0, NICK_MAX) : ''
  const pointType = typeof body.pointType === 'string' ? body.pointType.trim() : ''
  const amount = Math.trunc(Number(body.amount))
  const description =
    typeof body.description === 'string' && body.description.trim()
      ? body.description.trim().slice(0, DESCRIPTION_MAX)
      : null

  if (!nickname) return sharedError(400, 'nickname is required')
  if (!CLIENT_POINT_TYPES.has(pointType)) {
    return sharedError(400, 'Unsupported point type', 'BAD_POINT_TYPE')
  }
  if (!Number.isFinite(amount) || amount === 0) {
    return sharedError(400, 'Invalid amount', 'BAD_AMOUNT')
  }
  if (Math.abs(amount) > MAX_ABS_AMOUNT) {
    return sharedError(400, 'Amount too large', 'AMOUNT_TOO_LARGE')
  }

  // ── 보상형 광고 보상 가드 (+20P 고정 · 2026-12-21) ─────────────────────
  if (pointType === 'ad_shop' && amount !== AD_WATCH_REWARD_POINTS) {
    return sharedError(
      400,
      `Ad reward must be +${AD_WATCH_REWARD_POINTS}P`,
      'BAD_AD_REWARD_AMOUNT'
    )
  }
  if (pointType === 'ad_reward') {
    // 포인트 부족 팝업 광고 시청 보상(+20P)과 보너스 룰렛·뽑기 당첨액(10/20/40/50P)만 허용한다.
    if (amount !== AD_WATCH_REWARD_POINTS && !ROULETTE_AD_REWARD_POINTS.has(amount)) {
      return sharedError(
        400,
        `Ad reward must be +${AD_WATCH_REWARD_POINTS}P or a roulette payout (10/20/40/50P)`,
        'BAD_AD_REWARD_AMOUNT'
      )
    }
  }

  try {
    const admin = createSupabaseAdmin()

    let setSignupCookie = false
    let signupDescription = description

    if (pointType === 'signup_bonus') {
      // ── 신규 가입 보너스(+30P · 1회) 전용 가드 ──────────────────────────
      if (amount !== SIGNUP_BONUS_POINTS) {
        return sharedError(400, 'Signup bonus must be +30P', 'BAD_SIGNUP_BONUS_AMOUNT')
      }
      if (request.cookies.get(SIGNUP_BONUS_COOKIE)?.value === '1') {
        return sharedError(409, 'Signup bonus already granted on this device', 'SIGNUP_BONUS_DEVICE_USED')
      }

      const { data: profiles, error: profileError } = await admin
        .from('profiles')
        .select('nickname')
        .ilike('nickname', escapeIlike(nickname))
        .limit(1)
      if (profileError) {
        console.error('[shared/points/ledger] signup profile check failed', profileError.message)
        return sharedError(502, 'Failed to verify profile', 'PROFILE_CHECK_FAILED')
      }
      if ((profiles?.length ?? 0) === 0) {
        return sharedError(400, 'Profile not found', 'PROFILE_NOT_FOUND')
      }

      const { count, error: dupError } = await admin
        .from('points')
        .select('id', { count: 'exact', head: true })
        .ilike('nickname', escapeIlike(nickname))
        .eq('point_type', 'signup_bonus')
      if (dupError) {
        console.error('[shared/points/ledger] signup duplicate check failed', dupError.message)
        return sharedError(502, 'Failed to check signup bonus', 'SIGNUP_BONUS_CHECK_FAILED')
      }
      if ((count ?? 0) > 0) {
        return sharedError(409, 'Signup bonus already granted', 'SIGNUP_BONUS_ALREADY_PAID')
      }

      signupDescription = description ?? `Sign-up bonus (+${SIGNUP_BONUS_POINTS}P)`
      setSignupCookie = true
    }

    if (amount < 0) {
      const balance = await readBalance(admin, nickname)
      if (balance + amount < 0) {
        return sharedError(409, 'Not enough points', 'INSUFFICIENT_POINTS')
      }
    }

    const { error } = await admin.from('points').insert({
      nickname,
      point_type: pointType,
      amount,
      description: signupDescription,
    })

    if (error) {
      console.error('[shared/points/ledger] insert failed', error.message)
      return sharedError(502, 'Failed to record points', 'POINTS_INSERT_FAILED')
    }

    if (setSignupCookie) {
      const isHttps = request.nextUrl.protocol === 'https:' || request.headers.get('x-forwarded-proto') === 'https'
      const cookie = `${SIGNUP_BONUS_COOKIE}=1; Path=/; Max-Age=${SIGNUP_BONUS_COOKIE_MAX_AGE}; SameSite=Lax; HttpOnly${isHttps ? '; Secure' : ''}`
      return sharedJson({ ok: true, granted: true }, { headers: { 'Set-Cookie': cookie } })
    }

    return sharedJson({ ok: true })
  } catch (err) {
    console.error('[shared/points/ledger] error', err instanceof Error ? err.message : 'error')
    return sharedError(500, 'Failed to record points')
  }
}

export async function OPTIONS() {
  return sharedPreflight()
}
