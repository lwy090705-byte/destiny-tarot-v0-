import type { NextRequest } from 'next/server'
import { createSupabaseAdmin, hasSupabaseServiceRole } from '@/lib/supabase-admin'
import {
  allowRequest,
  clientIp,
  sharedError,
  sharedJson,
  sharedPreflight,
} from '@/lib/shared-cors'
import { langFromAcceptLanguage, normalizeCountry, normalizeLang } from '@/lib/visit-geo'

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
  /** 2286(정식 메인넷) 세부 구분 — '2286_popup'(팝업 경유) | '2286_direct'(직접 진입). */
  detail?: string
  /** 방문자가 앱에서 고른 언어 (최대 10자 영문/하이픈, 예: ko / en / zh-CN). 없으면 accept-language 첫 태그. */
  lang?: string
  /**
   * true 면, 오늘 같은 방문자·같은 출처 행이 이미 있을 때 새 행을 넣지 않고
   * 그 자기 행의 lang 컬럼만 바꿔 단다(온보딩에서 언어를 고른 뒤 1회 갱신).
   */
  updateLang?: boolean
}

type VisitSource = '7161' | '2286' | 'web'
type MainnetDetailSource = '2286_popup' | '2286_direct'

function normalizeSource(raw: unknown): VisitSource {
  return raw === '7161' || raw === '2286' ? raw : 'web'
}

/** 2286 방문에만 붙는 세부 구분. 그 밖의 출처·값은 null. */
function normalizeDetail(raw: unknown, source: VisitSource): MainnetDetailSource | null {
  if (source !== '2286') return null
  return raw === '2286_popup' || raw === '2286_direct' ? raw : null
}

/** visitor_key — 기존 방문자 통계(visit_logs)와 같은 기준(code 우선, 없으면 nickname). */
function visitorIdentityKey(userCode: string, nickname: string): string | null {
  if (userCode) return `code:${userCode.toUpperCase()}`
  if (nickname) return `nick:${nickname.toLowerCase()}`
  return null
}

let sourceLogUnavailableWarned = false
let sourceDetailLogUnavailableWarned = false
let langUpdateUnavailableWarned = false

/** country / lang 컬럼이 아직 없는 DB(42703) · 스키마 캐시 미반영(PGRST204) 판별. */
function isMissingGeoColumnError(error: { code?: string; message?: string }): boolean {
  if (error.code === '42703' || error.code === 'PGRST204') return true
  const message = error.message ?? ''
  return /column|schema cache/i.test(message) && /country|lang/i.test(message)
}

type SourceLogInsertRow = {
  visit_date: string
  visitor_key: string
  source: string
  country: string | null
  lang: string | null
}

/**
 * visit_source_logs 한 행 저장 — country/lang 를 함께 남긴다.
 * 두 컬럼이 아직 없는 DB에서도 기존 방문 기록이 실패하지 않도록, 컬럼 누락 오류이면
 * country/lang 없이 한 번 더 시도한다(기존 동작 그대로).
 */
async function insertSourceLog(
  admin: ReturnType<typeof createSupabaseAdmin>,
  row: SourceLogInsertRow
): Promise<{ duplicate: boolean; error: { code?: string; message?: string } | null }> {
  const { error } = await admin.from('visit_source_logs').insert(row)
  if (!error) return { duplicate: false, error: null }
  if (error.code === '23505') return { duplicate: true, error: null }
  if (!isMissingGeoColumnError(error)) return { duplicate: false, error }

  const { error: legacyError } = await admin.from('visit_source_logs').insert({
    visit_date: row.visit_date,
    visitor_key: row.visitor_key,
    source: row.source,
  })
  if (!legacyError) return { duplicate: false, error: null }
  if (legacyError.code === '23505') return { duplicate: true, error: null }
  return { duplicate: false, error: legacyError }
}

/**
 * 같은 날 · 같은 방문자 · 같은 출처의 '자기 행' 하나에서 lang 컬럼만 바꾼다.
 * 새 행을 넣지 않으므로 행 수·고유 방문자 수는 그대로다(중복 집계 없음).
 * 조건에 visitor_key(호출한 방문자의 키)가 들어가 있어 다른 사람 행은 건드리지 않는다.
 * 권한·컬럼 문제로 실패해도 기존 기록에는 영향이 없다(다음 줄에서 경고 1회).
 */
async function updateSourceLogLang(
  admin: ReturnType<typeof createSupabaseAdmin>,
  params: { visitDate: string; visitorKey: string; source: string; lang: string }
): Promise<boolean> {
  const { error } = await admin
    .from('visit_source_logs')
    .update({ lang: params.lang })
    .eq('visit_date', params.visitDate)
    .eq('visitor_key', params.visitorKey)
    .eq('source', params.source)
  if (!error) return true
  if (!langUpdateUnavailableWarned) {
    langUpdateUnavailableWarned = true
    console.warn('[shared/visit] lang update skipped', error.code ?? error.message)
  }
  return false
}

/**
 * POST /api/shared/visit — record one visit_logs row per visitor per KST day.
 * These are the same rows www.destiny-tarot.kr uses for its visitor statistics.
 *
 * Also records the visit's source (7161 / 2286 / web) in `visit_source_logs`
 * (unique per visit_date + visitor_key + source, so one visitor can be counted
 * once for 7161 and once for 2286 on the same day). The source insert is
 * best-effort: if the table has not been created yet or fails, the existing
 * visit_logs behaviour is unchanged.
 *
 * For a 2286 (정식 메인넷) visit, a second row with `source = '2286_popup'`
 * (팝업 경유) or `'2286_direct'` (직접 진입) is written alongside the plain
 * `2286` row, so the overall 2286 count stays intact while the master screen
 * can split it. This detail insert is best-effort too: until the CHECK
 * constraint includes the new values, the plain 2286 row still lands.
 *
 * `updateLang: true` (언어 온보딩·언어 변경 뒤 1회) — 오늘 같은 방문자·같은 출처 행이
 * 이미 있으면 새 행을 넣지 않고(중복 집계 없음) 그 자기 행의 lang 컬럼만 바꿔 단다.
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
  const detail = normalizeDetail(body.detail, source)
  const updateLang = body.updateLang === true
  // 국가 — Vercel 이 붙이는 요청 헤더(대문자 2글자 ISO 코드만). 없으면 null.
  const country = normalizeCountry(request.headers.get('x-vercel-ip-country'))
  // 언어 — 클라이언트가 보낸 선택 언어(body.lang) 우선, 없으면 accept-language 첫 태그.
  const lang =
    normalizeLang(body.lang) ?? langFromAcceptLanguage(request.headers.get('accept-language'))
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
    // 방문자 키 — 기존 방문자 통계(visit_logs)와 같은 기준(code 우선, 없으면 nickname).
    let sourceRecorded = false
    let langUpdated = false
    const visitorKey = visitorIdentityKey(userCode, nickname)
    if (visitorKey) {
      try {
        const { duplicate: sourceDuplicate, error: sourceError } = await insertSourceLog(admin, {
          visit_date: visitDate,
          visitor_key: visitorKey,
          source,
          country,
          lang,
        })
        if (!sourceError) {
          sourceRecorded = true
          // 오늘 행이 이미 있고 클라이언트가 언어 변경을 알려 왔으면 lang 만 갱신한다.
          if (sourceDuplicate && updateLang && lang) {
            langUpdated = await updateSourceLogLang(admin, {
              visitDate,
              visitorKey,
              source,
              lang,
            })
          }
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

    // 2286 세부 구분 행 — 기존 '2286' 행은 그대로 두고 '2286_popup' 또는 '2286_direct' 를 한 줄 더 남긴다.
    let detailRecorded = false
    if (visitorKey && detail) {
      try {
        const { duplicate: detailDuplicate, error: detailError } = await insertSourceLog(admin, {
          visit_date: visitDate,
          visitor_key: visitorKey,
          source: detail,
          country,
          lang,
        })
        if (!detailError) {
          detailRecorded = true
          if (detailDuplicate && updateLang && lang) {
            const detailUpdated = await updateSourceLogLang(admin, {
              visitDate,
              visitorKey,
              source: detail,
              lang,
            })
            langUpdated = langUpdated || detailUpdated
          }
        } else if (!sourceDetailLogUnavailableWarned) {
          sourceDetailLogUnavailableWarned = true
          console.warn(
            '[shared/visit] source detail log skipped',
            detailError.code ?? detailError.message
          )
        }
      } catch (detailErr) {
        if (!sourceDetailLogUnavailableWarned) {
          sourceDetailLogUnavailableWarned = true
          console.warn(
            '[shared/visit] source detail log error',
            detailErr instanceof Error ? detailErr.message : 'error'
          )
        }
      }
    }

    return sharedJson({
      ok: true,
      alreadyRecorded: error?.code === '23505',
      source,
      sourceDetail: detail,
      sourceRecorded,
      detailRecorded,
      langUpdated,
      country,
      lang,
    })
  } catch (err) {
    console.error('[shared/visit] error', err instanceof Error ? err.message : 'error')
    return sharedError(500, 'Failed to record visit')
  }
}

export async function OPTIONS() {
  return sharedPreflight()
}
