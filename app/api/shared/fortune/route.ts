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
 * POST /api/shared/fortune — upsert one cached fortune into `fortune_results`.
 *
 * `fortune_results` is locked (RLS on, anon/authenticated: SELECT only — see
 * supabase/all_tables_rls_lock.sql). The web app used to upsert the generated
 * result with the anon key; it now posts it here.
 *
 * Validation keeps the public route from becoming arbitrary storage:
 *   seed_key <= 300 chars, fortune_type in the known set, result payload
 *   serialized <= 200 KB.
 */

const SEED_KEY_MAX = 300
const FORTUNE_TYPES = new Set(['daily', 'yearly', 'monthly', 'lifetime', 'compatibility', 'tarot'])
const MAX_RESULT_BYTES = 200 * 1024
const LANGUAGE_MAX = 8

type Body = {
  seedKey?: string
  userCode?: string | null
  profileId?: string | null
  fortuneType?: string
  category?: string | null
  periodKey?: string | null
  language?: string
  data?: unknown
}

function shortText(raw: unknown, max: number): string | null {
  if (raw == null) return null
  if (typeof raw !== 'string') return null
  const value = raw.trim()
  if (!value) return null
  return value.slice(0, max)
}

export async function POST(request: NextRequest) {
  if (!hasSupabaseServiceRole()) {
    return sharedError(503, 'Shared API is not configured', 'SERVICE_ROLE_MISSING')
  }
  if (!allowRequest(`fortune:${clientIp(request)}`, 60, 60_000)) {
    return sharedError(429, 'Too many requests', 'RATE_LIMITED')
  }

  let body: Body
  try {
    body = (await request.json()) as Body
  } catch {
    return sharedError(400, 'Invalid JSON')
  }

  const seedKey = shortText(body.seedKey, SEED_KEY_MAX)
  if (!seedKey) return sharedError(400, 'seedKey is required')
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u001f\u007f]/.test(seedKey)) {
    return sharedError(400, 'Invalid seedKey', 'BAD_SEED_KEY')
  }

  const fortuneType = shortText(body.fortuneType, 32)
  if (!fortuneType || !FORTUNE_TYPES.has(fortuneType)) {
    return sharedError(400, 'Unsupported fortune type', 'BAD_FORTUNE_TYPE')
  }

  const language = shortText(body.language, LANGUAGE_MAX)
  if (!language) return sharedError(400, 'language is required')

  if (body.data === undefined) return sharedError(400, 'data is required')

  const payload = { language, data: body.data }
  let serialized: string
  try {
    serialized = JSON.stringify(payload)
  } catch {
    return sharedError(400, 'Result is not serializable', 'BAD_RESULT')
  }
  if (serialized.length > MAX_RESULT_BYTES) {
    return sharedError(413, 'Result too large', 'RESULT_TOO_LARGE')
  }

  try {
    const admin = createSupabaseAdmin()
    const { error } = await admin.from('fortune_results').upsert(
      {
        seed_key: seedKey,
        user_code: shortText(body.userCode, 64),
        profile_id: shortText(body.profileId, 64),
        fortune_type: fortuneType,
        category: shortText(body.category, 64),
        period_key: shortText(body.periodKey, 32),
        result: payload,
      },
      { onConflict: 'seed_key' }
    )

    if (error) {
      console.error('[shared/fortune] upsert failed', error.message)
      return sharedError(502, 'Failed to save fortune result', 'FORTUNE_UPSERT_FAILED')
    }

    return sharedJson({ ok: true })
  } catch (err) {
    console.error('[shared/fortune] error', err instanceof Error ? err.message : 'error')
    return sharedError(500, 'Failed to save fortune result')
  }
}

export async function OPTIONS() {
  return sharedPreflight()
}
