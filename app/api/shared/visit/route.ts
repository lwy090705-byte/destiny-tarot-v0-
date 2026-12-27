import type { NextRequest } from 'next/server'
import { createSupabaseAdmin, hasSupabaseServiceRole } from '@/lib/supabase-admin'
import { IS_PLAYSTORE } from '@/lib/platform'
import { langFromAcceptLanguage, normalizeCountry, normalizeLang } from '@/lib/visit-geo-lite'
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
  /** 방문자가 앱에서 고른 언어 (예: ko / en / zh-CN). 없으면 accept-language 첫 태그. */
  lang?: string
}

/** visitor_key — visit_logs 통계와 같은 기준(code 우선, 없으면 nickname). */
function visitorIdentityKey(userCode: string, nickname: string): string | null {
  if (userCode) return `code:${userCode.toUpperCase()}`
  if (nickname) return `nick:${nickname.toLowerCase()}`
  return null
}

/** country / lang 컬럼이 아직 없는 DB(42703) · 스키마 캐시 미반영(PGRST204) 판별. */
function isMissingGeoColumnError(error: { code?: string; message?: string }): boolean {
  if (error.code === '42703' || error.code === 'PGRST204') return true
  const message = error.message ?? ''
  return /column|schema cache/i.test(message) && /country|lang/i.test(message)
}

let sourceLogWarned = false

/**
 * Play 판 방문 출처 기록 — visit_source_logs 에 source='play' 행을 하루 1명당 1행 남긴다.
 * (visit_logs 는 지금까지처럼 그대로 기록한다. 출처 기록은 최선 노력 — 실패해도 방문 기록은 유지.)
 */
async function insertPlaySourceLog(
  admin: ReturnType<typeof createSupabaseAdmin>,
  row: { visitDate: string; visitorKey: string; country: string | null; lang: string | null }
): Promise<'recorded' | 'duplicate' | 'skipped'> {
  const { error } = await admin.from('visit_source_logs').insert({
    visit_date: row.visitDate,
    visitor_key: row.visitorKey,
    source: 'play',
    country: row.country,
    lang: row.lang,
  })
  if (!error) return 'recorded'
  if (error.code === '23505') return 'duplicate'
  if (isMissingGeoColumnError(error)) {
    const { error: legacyError } = await admin.from('visit_source_logs').insert({
      visit_date: row.visitDate,
      visitor_key: row.visitorKey,
      source: 'play',
    })
    if (!legacyError) return 'recorded'
    if (legacyError.code === '23505') return 'duplicate'
    if (!sourceLogWarned) {
      sourceLogWarned = true
      console.warn('[shared/visit] play source log skipped', legacyError.code ?? legacyError.message)
    }
    return 'skipped'
  }
  if (!sourceLogWarned) {
    sourceLogWarned = true
    console.warn('[shared/visit] play source log skipped', error.code ?? error.message)
  }
  return 'skipped'
}

/**
 * POST /api/shared/visit — record one visit_logs row per visitor per KST day.
 * These are the same rows www.destiny-tarot.kr uses for its visitor statistics.
 *
 * Play 빌드(IS_PLAYSTORE)는 같은 방문을 `visit_source_logs` 에 source='play' 로도 남겨
 * /admin 대시보드가 Play 채널(play / 7161 / 2286 / web)을 구분해 집계할 수 있게 한다.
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

    let sourceRecorded = false
    if (IS_PLAYSTORE) {
      const visitorKey = visitorIdentityKey(userCode, nickname)
      if (visitorKey) {
        const country = normalizeCountry(request.headers.get('x-vercel-ip-country'))
        const lang =
          normalizeLang(body.lang) ?? langFromAcceptLanguage(request.headers.get('accept-language'))
        try {
          const outcome = await insertPlaySourceLog(admin, { visitDate, visitorKey, country, lang })
          sourceRecorded = outcome === 'recorded'
        } catch (sourceErr) {
          if (!sourceLogWarned) {
            sourceLogWarned = true
            console.warn(
              '[shared/visit] play source log error',
              sourceErr instanceof Error ? sourceErr.message : 'error'
            )
          }
        }
      }
    }

    return sharedJson({ ok: true, alreadyRecorded: error?.code === '23505', sourceRecorded })
  } catch (err) {
    console.error('[shared/visit] error', err instanceof Error ? err.message : 'error')
    return sharedError(500, 'Failed to record visit')
  }
}

export async function OPTIONS() {
  return sharedPreflight()
}
