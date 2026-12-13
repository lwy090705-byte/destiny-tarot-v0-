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
 * POST /api/shared/referrals — referral writes with the service-role client.
 *
 * `referrals` and `referral_codes` are locked (RLS on, anon/authenticated:
 * SELECT only — see supabase/all_tables_rls_lock.sql).
 *
 *   action=record — insert one referrals row (referrer_code → referred_code).
 *   action=code   — upsert referral_codes (code → nickname) so a referrer can
 *                   be resolved from another device.
 */

const CODE_RE = /^[A-Z0-9]{4,24}$/
const NICK_MAX = 32
const MAX_REWARD = 1_000
const STATUSES = new Set(['completed', 'pending'])

type Body = {
  action?: string
  referrerCode?: string
  referredCode?: string
  referralCode?: string
  nickname?: string
  rewardPoints?: number
  status?: string
}

function normalizeCode(raw: unknown): string | null {
  if (typeof raw !== 'string') return null
  const code = raw.trim().toUpperCase()
  return CODE_RE.test(code) ? code : null
}

export async function POST(request: NextRequest) {
  if (!hasSupabaseServiceRole()) {
    return sharedError(503, 'Shared API is not configured', 'SERVICE_ROLE_MISSING')
  }
  if (!allowRequest(`referrals:${clientIp(request)}`, 30, 60_000)) {
    return sharedError(429, 'Too many requests', 'RATE_LIMITED')
  }

  let body: Body
  try {
    body = (await request.json()) as Body
  } catch {
    return sharedError(400, 'Invalid JSON')
  }

  const action = (body.action ?? 'record').trim().toLowerCase()

  try {
    const admin = createSupabaseAdmin()

    if (action === 'record') {
      const referrerCode = normalizeCode(body.referrerCode)
      const referredCode = normalizeCode(body.referredCode)
      if (!referrerCode || !referredCode) {
        return sharedError(400, 'Invalid referral code', 'BAD_CODE')
      }
      if (referrerCode === referredCode) {
        return sharedError(400, 'A code cannot refer itself', 'SELF_REFERRAL')
      }

      const rewardRaw = Number(body.rewardPoints)
      const rewardPoints = Number.isFinite(rewardRaw) ? Math.trunc(rewardRaw) : 0
      if (rewardPoints < 0 || rewardPoints > MAX_REWARD) {
        return sharedError(400, 'Invalid reward', 'BAD_REWARD')
      }

      const status = (body.status ?? 'completed').trim().toLowerCase()
      if (!STATUSES.has(status)) {
        return sharedError(400, 'Invalid status', 'BAD_STATUS')
      }

      const { error } = await admin.from('referrals').insert({
        referrer_code: referrerCode,
        referred_code: referredCode,
        reward_points: rewardPoints,
        status,
      })
      if (error) {
        console.error('[shared/referrals] insert failed', error.message)
        return sharedError(502, 'Failed to save referral', 'REFERRAL_INSERT_FAILED')
      }
      return sharedJson({ ok: true })
    }

    if (action === 'code') {
      const code = normalizeCode(body.referralCode)
      const nickname =
        typeof body.nickname === 'string' ? body.nickname.trim().slice(0, NICK_MAX) : ''
      if (!code) return sharedError(400, 'Invalid referral code', 'BAD_CODE')
      if (!nickname) return sharedError(400, 'nickname is required')

      // Production referral_codes has referral_code / nickname / created_at
      // (no updated_at — see supabase/setup-test-db.sql vs the live table), so the
      // upsert only touches the two mapping columns and lets defaults apply.
      const { error } = await admin.from('referral_codes').upsert(
        { referral_code: code, nickname },
        { onConflict: 'referral_code' }
      )
      if (error) {
        console.error('[shared/referrals] code upsert failed', error.message)
        return sharedError(502, 'Failed to save referral code', 'REFERRAL_CODE_FAILED')
      }
      return sharedJson({ ok: true })
    }

    return sharedError(400, 'Unknown action')
  } catch (err) {
    console.error('[shared/referrals] error', err instanceof Error ? err.message : 'error')
    return sharedError(500, 'Failed to save referral')
  }
}

export async function OPTIONS() {
  return sharedPreflight()
}
