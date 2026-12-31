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
 */

const NICK_MAX = 32
const DESCRIPTION_MAX = 200
const MAX_ABS_AMOUNT = 5_000
const PAGE_SIZE = 1_000
const MAX_BALANCE_ROWS = 50_000

const CLIENT_POINT_TYPES = new Set([
  'reward',
  'spend',
  'attendance',
  'ad_reward',
  'ad_shop',
  'fortune_myungli',
  'fortune_compatibility',
  'fortune_daily',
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
  'referral_bonus',
  'referral_reward',
  'achievement_reward',
])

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

  try {
    const admin = createSupabaseAdmin()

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
      description,
    })

    if (error) {
      console.error('[shared/points/ledger] insert failed', error.message)
      return sharedError(502, 'Failed to record points', 'POINTS_INSERT_FAILED')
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
