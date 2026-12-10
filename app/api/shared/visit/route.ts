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

function kstDateString(): string {
  return new Date(Date.now() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10)
}

type VisitBody = {
  nickname?: string
  userCode?: string
}

/**
 * POST /api/shared/visit — record one visit_logs row per visitor per KST day.
 * These are the same rows www.destiny-tarot.kr uses for its visitor statistics.
 */
export async function POST(request: NextRequest) {
  if (!hasSupabaseServiceRole()) {
    return sharedError(503, 'Shared API is not configured', 'SERVICE_ROLE_MISSING')
  }
  if (!allowRequest(`visit:${clientIp(request)}`, 30, 60_000)) {
    return sharedError(429, 'Too many requests', 'RATE_LIMITED')
  }

  let body: VisitBody
  try {
    body = (await request.json()) as VisitBody
  } catch {
    return sharedError(400, 'Invalid JSON')
  }

  const nickname = (body.nickname ?? '').trim().slice(0, 32)
  const userCode = (body.userCode ?? '').trim().slice(0, 64)
  if (!nickname && !userCode) {
    return sharedError(400, 'nickname or userCode is required')
  }

  try {
    const admin = createSupabaseAdmin()
    const { error } = await admin.from('visit_logs').insert({
      nickname: nickname || null,
      user_code: userCode || null,
      visit_date: kstDateString(),
    })

    if (error && error.code !== '23505') {
      console.error('[shared/visit] insert failed', error.message)
      return sharedError(502, 'Failed to record visit', 'VISIT_FAILED')
    }

    return sharedJson({ ok: true, alreadyRecorded: error?.code === '23505' })
  } catch (err) {
    console.error('[shared/visit] error', err instanceof Error ? err.message : 'error')
    return sharedError(500, 'Failed to record visit')
  }
}

export async function OPTIONS() {
  return sharedPreflight()
}
