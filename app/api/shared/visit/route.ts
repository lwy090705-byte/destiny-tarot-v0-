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
  /** 방문 유입 출처 — '7161' | '2286' | 'web'. 없으면 'web'. */
  source?: string
}

type VisitSource = '7161' | '2286' | 'web'

function normalizeSource(raw: unknown): VisitSource {
  return raw === '7161' || raw === '2286' ? raw : 'web'
}

/** visitor_key — 기존 방문자 통계(visit_logs)와 같은 기준(code 우선, 없으면 nickname). */
function visitorIdentityKey(userCode: string, nickname: string): string | null {
  if (userCode) return `code:${userCode.toUpperCase()}`
  if (nickname) return `nick:${nickname.toLowerCase()}`
  return null
}

let sourceLogUnavailableWarned = false

/**
 * POST /api/shared/visit — record one visit_logs row per visitor per KST day.
 * These are the same rows www.destiny-tarot.kr uses for its visitor statistics.
 *
 * Also records the visit's source (7161 / 2286 / web) in `visit_source_logs`
 * (unique per visit_date + visitor_key + source, so one visitor can be counted
 * once for 7161 and once for 2286 on the same day). The source insert is
 * best-effort: if the table has not been created yet or fails, the existing
 * visit_logs behaviour is unchanged.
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
  const source = normalizeSource(body.source)
  if (!nickname && !userCode) {
    return sharedError(400, 'nickname or userCode is required')
  }

  try {
    const admin = createSupabaseAdmin()
    const visitDate = kstDateString()
    const { error } = await admin.from('visit_logs').insert({
      nickname: nickname || null,
      user_code: userCode || null,
      visit_date: visitDate,
    })

    if (error && error.code !== '23505') {
      console.error('[shared/visit] insert failed', error.message)
      return sharedError(502, 'Failed to record visit', 'VISIT_FAILED')
    }

    // 출처별 기록 — 같은 방문자라도 7161·2286·web 각각 하루 1회까지 남는다.
    let sourceRecorded = false
    const visitorKey = visitorIdentityKey(userCode, nickname)
    if (visitorKey) {
      try {
        const { error: sourceError } = await admin.from('visit_source_logs').insert({
          visit_date: visitDate,
          visitor_key: visitorKey,
          source,
        })
        if (!sourceError || sourceError.code === '23505') {
          sourceRecorded = true
        } else if (!sourceLogUnavailableWarned) {
          sourceLogUnavailableWarned = true
          console.warn(
            '[shared/visit] source log skipped',
            sourceError.code ?? sourceError.message
          )
        }
      } catch (sourceErr) {
        if (!sourceLogUnavailableWarned) {
          sourceLogUnavailableWarned = true
          console.warn(
            '[shared/visit] source log error',
            sourceErr instanceof Error ? sourceErr.message : 'error'
          )
        }
      }
    }

    return sharedJson({
      ok: true,
      alreadyRecorded: error?.code === '23505',
      source,
      sourceRecorded,
    })
  } catch (err) {
    console.error('[shared/visit] error', err instanceof Error ? err.message : 'error')
    return sharedError(500, 'Failed to record visit')
  }
}

export async function OPTIONS() {
  return sharedPreflight()
}
