import type { NextRequest } from 'next/server'
import { createSupabaseAdmin, hasSupabaseServiceRole } from '@/lib/supabase-admin'
import {
  allowRequest,
  clientIp,
  sharedError,
  sharedJson,
  sharedPreflight,
} from '@/lib/shared-cors'
import { isMasterNickname, MASTER_LEVEL_TITLE, MASTER_ROLE } from '@/lib/master-role'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * POST /api/shared/profile
 *
 * `profiles` is locked down (RLS on, anon/authenticated: SELECT only — see
 * supabase/all_tables_rls_lock.sql). Every write the web app used to send with
 * the anon key now comes through here with the service-role client:
 *
 *   action=save     — first-time profile row (nickname, birthdate, gender).
 *                     Insert-only: an existing nickname is never overwritten.
 *   action=mapping  — nickname ↔ referral code (profiles.referral_code / user_code).
 *   action=master   — master flags for the designated operator nickname only.
 *   action=expire   — flip premium_active to false once premium_expires_at is
 *                     in the past (expiry sync the client used to send).
 */

const NICK_MAX = 32
const CODE_RE = /^[A-Z0-9]{4,24}$/
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const GENDERS = new Set(['male', 'female', 'other'])

type Body = {
  action?: string
  nickname?: string
  birthdate?: string | null
  gender?: string | null
  referralCode?: string
}

/** Escape PostgREST ilike wildcards so a nickname matches exactly (case-insensitive). */
function escapeIlike(value: string): string {
  return value.replace(/[%_\\]/g, '\\$&')
}

function cleanNickname(raw: unknown): string {
  return typeof raw === 'string' ? raw.trim().slice(0, NICK_MAX) : ''
}

function normalizeDate(raw: unknown): string | null | 'invalid' {
  if (raw == null || raw === '') return null
  if (typeof raw !== 'string') return 'invalid'
  const value = raw.trim()
  if (!DATE_RE.test(value)) return 'invalid'
  const parsed = new Date(`${value}T00:00:00Z`)
  if (Number.isNaN(parsed.getTime())) return 'invalid'
  return value
}

function normalizeGender(raw: unknown): string | null | 'invalid' {
  if (raw == null || raw === '') return null
  if (typeof raw !== 'string') return 'invalid'
  const value = raw.trim().toLowerCase()
  return GENDERS.has(value) ? value : 'invalid'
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
  if (!allowRequest(`profile:${clientIp(request)}`, 30, 60_000)) {
    return sharedError(429, 'Too many requests', 'RATE_LIMITED')
  }

  let body: Body
  try {
    body = (await request.json()) as Body
  } catch {
    return sharedError(400, 'Invalid JSON')
  }

  const action = (body.action ?? 'save').trim().toLowerCase()
  const nickname = cleanNickname(body.nickname)
  if (!nickname) return sharedError(400, 'nickname is required')

  try {
    const admin = createSupabaseAdmin()

    if (action === 'save') {
      const birthdate = normalizeDate(body.birthdate)
      if (birthdate === 'invalid') return sharedError(400, 'Invalid birthdate', 'BAD_BIRTHDATE')
      const gender = normalizeGender(body.gender)
      if (gender === 'invalid') return sharedError(400, 'Invalid gender', 'BAD_GENDER')

      const row: Record<string, unknown> = {
        nickname,
        birthdate,
        gender,
      }
      if (isMasterNickname(nickname)) {
        row.role = MASTER_ROLE
        row.is_master = true
        row.level_title = MASTER_LEVEL_TITLE
        row.total_points = 0
      }

      const { error } = await admin.from('profiles').insert(row)
      if (error) {
        // 23505 = nickname already exists. First save wins (same as the anon insert).
        if (error.code === '23505') {
          return sharedJson({ ok: true, created: false })
        }
        console.error('[shared/profile] insert failed', error.message)
        return sharedError(502, 'Failed to save profile', 'PROFILE_SAVE_FAILED')
      }
      return sharedJson({ ok: true, created: true })
    }

    if (action === 'mapping') {
      const code = normalizeCode(body.referralCode)
      if (!code) return sharedError(400, 'Invalid referral code', 'BAD_CODE')

      const pattern = escapeIlike(nickname)
      const { data: updated, error: updateError } = await admin
        .from('profiles')
        .update({ referral_code: code, user_code: code })
        .ilike('nickname', pattern)
        .select('nickname')

      if (updateError) {
        console.error('[shared/profile] mapping update failed', updateError.message)
        return sharedError(502, 'Failed to save mapping', 'PROFILE_MAPPING_FAILED')
      }
      if ((updated?.length ?? 0) > 0) {
        return sharedJson({ ok: true, updated: true })
      }

      const { error: insertError } = await admin.from('profiles').insert({
        nickname,
        birthdate: null,
        gender: null,
        referral_code: code,
        user_code: code,
      })
      if (insertError) {
        if (insertError.code === '23505') {
          return sharedJson({ ok: true, updated: false })
        }
        console.error('[shared/profile] mapping insert failed', insertError.message)
        return sharedError(502, 'Failed to save mapping', 'PROFILE_MAPPING_FAILED')
      }
      return sharedJson({ ok: true, updated: false })
    }

    if (action === 'master') {
      // Never trust a nickname in the body for privileges: only the built-in
      // operator nickname may carry master flags.
      if (!isMasterNickname(nickname)) {
        return sharedError(403, 'Not a master nickname', 'FORBIDDEN')
      }

      const payload = {
        role: MASTER_ROLE,
        is_master: true,
        level_title: MASTER_LEVEL_TITLE,
      }
      const pattern = escapeIlike(nickname)

      const { data: updated, error: updateError } = await admin
        .from('profiles')
        .update(payload)
        .ilike('nickname', pattern)
        .select('nickname')

      if (updateError) {
        console.error('[shared/profile] master update failed', updateError.message)
        return sharedError(502, 'Failed to update master profile', 'MASTER_UPDATE_FAILED')
      }
      if ((updated?.length ?? 0) > 0) {
        return sharedJson({ ok: true, updated: true })
      }

      const { error: insertError } = await admin.from('profiles').insert({
        nickname,
        birthdate: null,
        gender: null,
        ...payload,
        total_points: 0,
      })
      if (insertError) {
        if (insertError.code === '23505') {
          return sharedJson({ ok: true, updated: false })
        }
        console.error('[shared/profile] master insert failed', insertError.message)
        return sharedError(502, 'Failed to insert master profile', 'MASTER_UPDATE_FAILED')
      }
      return sharedJson({ ok: true, updated: false })
    }

    if (action === 'expire') {
      // Only ever turns premium OFF for rows whose paid period already ended.
      const { error } = await admin
        .from('profiles')
        .update({ premium_active: false })
        .ilike('nickname', escapeIlike(nickname))
        .lt('premium_expires_at', new Date().toISOString())

      if (error) {
        console.error('[shared/profile] premium expiry sync failed', error.message)
        return sharedError(502, 'Failed to sync premium', 'PREMIUM_SYNC_FAILED')
      }
      return sharedJson({ ok: true })
    }

    return sharedError(400, 'Unknown action')
  } catch (err) {
    console.error('[shared/profile] error', err instanceof Error ? err.message : 'error')
    return sharedError(500, 'Failed to save profile')
  }
}

export async function OPTIONS() {
  return sharedPreflight()
}
