import { NextRequest, NextResponse } from 'next/server'
import { assertOperatorAccess } from '@/lib/operator-auth-server'
import { createSupabaseAdmin, hasSupabaseServiceRole } from '@/lib/supabase-admin'
import {
  buildVisitDailySeries,
  isValidVisitDate,
  shiftVisitDate,
  VISIT_DAILY_SERIES_MAX_DAYS,
  type VisitDailyPoint,
  type VisitDailyRawRow,
} from '@/lib/visit-daily-series'
import {
  buildVisitGeoStats,
  emptyVisitGeoStats,
  type VisitGeoRawRow,
  type VisitGeoStats,
} from '@/lib/visit-geo'

export const runtime = 'nodejs'

type SourceStats = { daily: number; weekly: number; monthly: number; total: number }
type BySource = {
  '7161': SourceStats
  '2286': SourceStats
  web: SourceStats
  /** 2286(정식 메인넷) 세부 — 8위 앱 신버전 안내 팝업을 타고 온 방문 */
  '2286_popup': SourceStats
  /** 2286(정식 메인넷) 세부 — 팝업 없이 직접 들어온 방문 */
  '2286_direct': SourceStats
}
type VisitSourceKey = keyof BySource
type StatsWindow = keyof SourceStats

const VISIT_SOURCES: VisitSourceKey[] = [
  '7161',
  '2286',
  'web',
  '2286_popup',
  '2286_direct',
]

/** PostgREST(db-max-rows) 응답 상한은 1000행이라 페이지로 나눠 읽는다. */
const PAGE_SIZE = 1000
const PAGE_CONCURRENCY = 5

type KstBounds = { today: string; weekStart: string; monthStart: string }

type PageResponse = {
  data: unknown[] | null
  error: { message?: string; code?: string } | null
}

type SourceStatsResult = {
  bySource: BySource
  dailySeries: VisitDailyPoint[]
  countries: VisitGeoStats
  languages: VisitGeoStats
}

/** country / lang 컬럼이 아직 없는 DB(42703)·스키마 캐시 미반영(PGRST204) 판별. */
function isMissingGeoColumnError(code: string | undefined, message: string | undefined): boolean {
  if (code === '42703' || code === 'PGRST204') return true
  const text = message ?? ''
  return /column|schema cache/i.test(text) && /country|lang/i.test(text)
}

/** RPC 와 같은 기준: Asia/Seoul 날짜, 주는 월요일 시작(ISODOW), 월은 1일 시작. */
function kstBounds(now: Date = new Date()): KstBounds {
  const kst = new Date(now.getTime() + 9 * 60 * 60 * 1000)
  const today = kst.toISOString().slice(0, 10)
  const day = kst.getUTCDay() // 0=Sun
  const isoDow = day === 0 ? 7 : day
  const weekStart = new Date(kst.getTime() - (isoDow - 1) * 86400000)
    .toISOString()
    .slice(0, 10)
  const monthStart = `${today.slice(0, 7)}-01`
  return { today, weekStart, monthStart }
}

function toCount(value: unknown): number {
  const n = Number(value)
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0
}

function parseSourceStats(raw: unknown): SourceStats {
  const o = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>
  return {
    daily: toCount(o.daily),
    weekly: toCount(o.weekly),
    monthly: toCount(o.monthly),
    total: toCount(o.total),
  }
}

function emptyBySource(): BySource {
  return {
    '7161': { daily: 0, weekly: 0, monthly: 0, total: 0 },
    '2286': { daily: 0, weekly: 0, monthly: 0, total: 0 },
    web: { daily: 0, weekly: 0, monthly: 0, total: 0 },
    '2286_popup': { daily: 0, weekly: 0, monthly: 0, total: 0 },
    '2286_direct': { daily: 0, weekly: 0, monthly: 0, total: 0 },
  }
}

function emptyWindowSets(): Record<StatsWindow, Set<string>> {
  return {
    daily: new Set<string>(),
    weekly: new Set<string>(),
    monthly: new Set<string>(),
    total: new Set<string>(),
  }
}

function addToWindows(
  sets: Record<StatsWindow, Set<string>>,
  key: string,
  visitDate: string,
  bounds: KstBounds
): void {
  sets.total.add(key)
  if (visitDate >= bounds.monthStart && visitDate <= bounds.today) {
    sets.monthly.add(key)
  }
  if (visitDate >= bounds.weekStart && visitDate <= bounds.today) {
    sets.weekly.add(key)
  }
  if (visitDate === bounds.today) {
    sets.daily.add(key)
  }
}

function windowCounts(sets: Record<StatsWindow, Set<string>>): SourceStats {
  return {
    daily: sets.daily.size,
    weekly: sets.weekly.size,
    monthly: sets.monthly.size,
    total: sets.total.size,
  }
}

/**
 * `.range(from, from + 999)` 로 모든 행을 읽는다. 여러 페이지를 묶어 병렬로
 * 요청하되(순서는 visit_date, id 로 고정), 1000행보다 짧은 페이지가 나오면 끝난다.
 */
async function fetchAllRowsPaged(
  fetchPage: (from: number, to: number) => PromiseLike<PageResponse>
): Promise<unknown[]> {
  const rows: unknown[] = []
  let from = 0
  for (;;) {
    const pages = await Promise.all(
      Array.from({ length: PAGE_CONCURRENCY }, (_, i) => {
        const start = from + i * PAGE_SIZE
        return fetchPage(start, start + PAGE_SIZE - 1)
      })
    )
    let reachedEnd = false
    for (const page of pages) {
      if (page.error) {
        const err = new Error(page.error.message ?? 'paged query failed') as Error & {
          code?: string
        }
        err.code = page.error.code
        throw err
      }
      const data = page.data ?? []
      rows.push(...data)
      if (data.length < PAGE_SIZE) reachedEnd = true
    }
    if (reachedEnd) break
    from += PAGE_CONCURRENCY * PAGE_SIZE
  }
  return rows
}

const SOURCE_LOG_COLUMNS_WITH_GEO = 'visitor_key, source, visit_date, country, lang'
const SOURCE_LOG_COLUMNS_LEGACY = 'visitor_key, source, visit_date'

/**
 * visit_source_logs 를 페이지로 모두 읽는다. country / lang 컬럼이 아직 없어
 * select 가 42703 을 내면(또는 스키마 캐시 미반영 PGRST204) 두 컬럼을 뺀 select 로 다시 읽고
 * hasGeo=false 를 돌려준다 — 기존 통계(출처·일별 시리즈)가 그대로 동작한다.
 */
async function fetchSourceLogRowsWithGeo(
  admin: ReturnType<typeof createSupabaseAdmin>,
  range: { fromDate?: string; toDate?: string }
): Promise<{ rows: unknown[]; hasGeo: boolean }> {
  const queryFor = (columns: string) => (from: number, to: number) => {
    let query = admin.from('visit_source_logs').select(columns)
    if (range.fromDate) query = query.gte('visit_date', range.fromDate)
    if (range.toDate) query = query.lte('visit_date', range.toDate)
    return query
      .order('visit_date', { ascending: true })
      .order('id', { ascending: true })
      .range(from, to)
  }
  try {
    const rows = await fetchAllRowsPaged(queryFor(SOURCE_LOG_COLUMNS_WITH_GEO))
    return { rows, hasGeo: true }
  } catch (err) {
    const e = err as Error & { code?: string }
    if (!isMissingGeoColumnError(e.code, e.message)) throw err
    const rows = await fetchAllRowsPaged(queryFor(SOURCE_LOG_COLUMNS_LEGACY))
    return { rows, hasGeo: false }
  }
}

/** visit_logs 의 visitor_key 기준(SQL 과 동일): code 우선, 없으면 nickname. */
function visitLogVisitorKey(row: Record<string, unknown>): string | null {
  const userCode = row.user_code != null ? String(row.user_code).trim() : ''
  if (userCode) return `code:${userCode.toUpperCase()}`
  const nickname = row.nickname != null ? String(row.nickname).trim() : ''
  if (nickname) return `nick:${nickname.toLowerCase()}`
  return null
}

/**
 * 마스터 프로필의 pi_uid 가 NULL 이라 RPC(profiles.pi_uid 검사)가 42501 로
 * 거절될 때, service_role 로 visit_logs 를 직접 집계한다(get_visitor_stats_for_pi_uid
 * 와 같은 KST 창·visitor_key 기준).
 */
async function fetchVisitStatsFallback(
  admin: ReturnType<typeof createSupabaseAdmin>,
  bounds: KstBounds
): Promise<{ daily: number; weekly: number; monthly: number; total: number }> {
  const rows = await fetchAllRowsPaged((from, to) =>
    admin
      .from('visit_logs')
      .select('user_code, nickname, visit_date')
      .order('visit_date', { ascending: true })
      .order('id', { ascending: true })
      .range(from, to)
  )

  const sets = emptyWindowSets()
  for (const raw of rows) {
    const row = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>
    const key = visitLogVisitorKey(row)
    if (!key) continue
    const visitDate = String(row.visit_date ?? '').slice(0, 10)
    addToWindows(sets, key, visitDate, bounds)
  }
  return windowCounts(sets)
}

/**
 * 일별 시리즈의 시작일 — visit_source_logs 에 가장 먼저 기록된 KST 날짜.
 * (행이 없으면 null)
 */
async function fetchFirstSourceDate(
  admin: ReturnType<typeof createSupabaseAdmin>
): Promise<string | null> {
  const { data, error } = await admin
    .from('visit_source_logs')
    .select('visit_date')
    .order('visit_date', { ascending: true })
    .limit(1)
    .maybeSingle()
  if (error) throw new Error(error.message ?? 'first source date query failed')
  if (!data || typeof data !== 'object') return null
  const raw = String((data as Record<string, unknown>).visit_date ?? '').slice(0, 10)
  return isValidVisitDate(raw) ? raw : null
}

/** 첫 집계일부터 오늘까지의 일별 시리즈(빠진 날 0 채움)를 만들 때 쓰는 시작일. */
function dailySeriesStartDate(firstDate: string, today: string): string {
  const minDate = shiftVisitDate(today, -(VISIT_DAILY_SERIES_MAX_DAYS - 1))
  return firstDate < minDate ? minDate : firstDate
}

/**
 * DB 스키마·RPC 변경 없이 `visit_source_logs` 최근 구간(첫 집계일~오늘)만
 * 페이지 단위로 읽어 날짜별·출처별 고유 방문자 시리즈와 국가별·언어별 집계를 만든다.
 * (1500명/일 수준이면 14일치가 1000행 페이지 몇 장이라 가볍다.)
 */
async function fetchTableSeriesAndGeo(
  admin: ReturnType<typeof createSupabaseAdmin>,
  bounds: KstBounds
): Promise<SourceStatsResult> {
  const empty: SourceStatsResult = {
    bySource: emptyBySource(),
    dailySeries: [],
    ...emptyVisitGeoStats(),
  }
  const firstDate = await fetchFirstSourceDate(admin)
  if (!firstDate) return empty
  const fromDate = dailySeriesStartDate(firstDate, bounds.today)
  if (fromDate > bounds.today) return empty

  const { rows, hasGeo } = await fetchSourceLogRowsWithGeo(admin, {
    fromDate,
    toDate: bounds.today,
  })
  const dailySeries = buildVisitDailySeries(rows as VisitDailyRawRow[], fromDate, bounds.today)
  const geo = hasGeo
    ? buildVisitGeoStats(rows as VisitGeoRawRow[], bounds)
    : emptyVisitGeoStats()
  return { bySource: emptyBySource(), dailySeries, ...geo }
}

/**
 * get_visitor_source_stats_for_pi_uid 가 42501 등으로 거절될 때, service_role 로
 * visit_source_logs 를 직접 집계한다(출처별 고유 visitor_key, 같은 KST 창).
 * 같은 페이징 결과로 dailySeries · 국가별(countries) · 언어별(languages) 도 함께 만든다(추가 쿼리 없음).
 */
async function fetchSourceStatsFallback(
  admin: ReturnType<typeof createSupabaseAdmin>,
  bounds: KstBounds
): Promise<SourceStatsResult> {
  const { rows, hasGeo } = await fetchSourceLogRowsWithGeo(admin, {})

  const bySourceSets = {} as Record<VisitSourceKey, Record<StatsWindow, Set<string>>>
  for (const source of VISIT_SOURCES) {
    bySourceSets[source] = emptyWindowSets()
  }

  let firstDate: string | null = null
  for (const raw of rows) {
    const row = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>
    const visitDate = String(row.visit_date ?? '').slice(0, 10)
    if (firstDate == null && isValidVisitDate(visitDate)) firstDate = visitDate
    const source = String(row.source ?? '') as VisitSourceKey
    if (!VISIT_SOURCES.includes(source)) continue
    const key = row.visitor_key != null ? String(row.visitor_key).trim() : ''
    if (!key) continue
    addToWindows(bySourceSets[source], key, visitDate, bounds)
  }

  const bySource = {} as BySource
  for (const source of VISIT_SOURCES) {
    bySource[source] = windowCounts(bySourceSets[source])
  }

  let dailySeries: VisitDailyPoint[] = []
  if (firstDate) {
    const fromDate = dailySeriesStartDate(firstDate, bounds.today)
    dailySeries = buildVisitDailySeries(
      rows as VisitDailyRawRow[],
      fromDate,
      bounds.today
    )
  }
  const geo = hasGeo
    ? buildVisitGeoStats(rows as VisitGeoRawRow[], bounds)
    : emptyVisitGeoStats()
  return { bySource, dailySeries, ...geo }
}

/**
 * 출처별(7161 / 2286 / web + 2286_popup / 2286_direct) 고유 방문자와
 * 일별 추이(dailySeries: 첫 집계일~오늘, 빠진 날 0 채움), 국가별(countries)·언어별(languages)
 * 고유 방문자 순위(기간별). RPC 가 42501(마스터 profiles.pi_uid NULL 등)로 거절되면 0 값으로
 * 떨어지지 않고 visit_source_logs 를 service_role 로 직접 집계한다.
 * (테이블·RPC 가 아직 없고 직접 집계까지 실패하는 경우에만 0 값으로 대체한다.)
 */
async function fetchSourceStats(
  admin: ReturnType<typeof createSupabaseAdmin>,
  piUid: string,
  bounds: KstBounds
): Promise<SourceStatsResult> {
  const empty: SourceStatsResult = {
    bySource: emptyBySource(),
    dailySeries: [],
    ...emptyVisitGeoStats(),
  }
  try {
    const { data, error } = await admin.rpc('get_visitor_source_stats_for_pi_uid', {
      p_pi_uid: piUid,
    })
    if (!error && data && typeof data === 'object') {
      const o = data as Record<string, unknown>
      const bySource: BySource = {
        '7161': parseSourceStats(o['7161']),
        '2286': parseSourceStats(o['2286']),
        web: parseSourceStats(o.web),
        '2286_popup': parseSourceStats(o['2286_popup']),
        '2286_direct': parseSourceStats(o['2286_direct']),
      }
      let dailySeries: VisitDailyPoint[] = []
      let geo = emptyVisitGeoStats()
      try {
        const table = await fetchTableSeriesAndGeo(admin, bounds)
        dailySeries = table.dailySeries
        geo = { countries: table.countries, languages: table.languages }
      } catch (err) {
        console.warn(
          '[visit-stats] daily series failed',
          err instanceof Error ? err.message : 'error'
        )
      }
      return { bySource, dailySeries, ...geo }
    }
    console.warn(
      '[visit-stats] source rpc rejected, direct fallback',
      error?.code ?? error?.message ?? 'empty result'
    )
  } catch (err) {
    console.warn(
      '[visit-stats] source rpc error, direct fallback',
      err instanceof Error ? err.message : 'error'
    )
  }

  try {
    return await fetchSourceStatsFallback(admin, bounds)
  } catch (err) {
    console.warn(
      '[visit-stats] source fallback failed',
      err instanceof Error ? err.message : 'error'
    )
    return empty
  }
}

/**
 * GET /api/operator/visit-stats
 * Operator = verified Pi session only (no nickname query parameter, P0-1).
 * Stats are aggregated by the session's verified pi_uid.
 */
export async function GET(request: NextRequest) {
  const gate = await assertOperatorAccess(request)
  if (!gate.ok) {
    console.warn('[visit-stats] denied', { status: gate.status, reason: gate.reason })
    return NextResponse.json(
      { error: gate.error, reason: gate.reason },
      { status: gate.status }
    )
  }

  if (!hasSupabaseServiceRole()) {
    return NextResponse.json(
      { error: 'Visitor statistics are unavailable' },
      { status: 503 }
    )
  }

  const bounds = kstBounds()

  try {
    const admin = createSupabaseAdmin()
    let stats: {
      daily: number
      weekly: number
      monthly: number
      total: number
      timezone: string
      today: string
    } | null = null

    const { data, error } = await admin.rpc('get_visitor_stats_for_pi_uid', {
      p_pi_uid: gate.user.uid,
    })

    if (!error && data && typeof data === 'object') {
      const o = data as Record<string, unknown>
      stats = {
        daily: Number(o.daily) || 0,
        weekly: Number(o.weekly) || 0,
        monthly: Number(o.monthly) || 0,
        total: Number(o.total) || 0,
        timezone: typeof o.timezone === 'string' ? o.timezone : 'Asia/Seoul',
        today: typeof o.today === 'string' ? o.today : bounds.today,
      }
    } else {
      // 마스터 profiles.pi_uid NULL 등으로 RPC 가 42501 을 내도 502 로 떨어지지 않고
      // service_role 로 visit_logs 를 같은 KST 기준으로 직접 집계해 200 을 돌려준다.
      console.warn(
        '[visit-stats] rpc rejected, direct fallback',
        error?.code ?? error?.message ?? 'empty result'
      )
      try {
        const direct = await fetchVisitStatsFallback(admin, bounds)
        stats = {
          ...direct,
          timezone: 'Asia/Seoul',
          today: bounds.today,
        }
      } catch (fallbackErr) {
        console.error(
          '[visit-stats] fallback failed',
          fallbackErr instanceof Error ? fallbackErr.message : 'error'
        )
        return NextResponse.json(
          {
            error: 'Visitor statistics are unavailable',
            code: 'STATS_UNAVAILABLE',
          },
          { status: 502 }
        )
      }
    }

    const { bySource, dailySeries, countries, languages } = await fetchSourceStats(
      admin,
      gate.user.uid,
      bounds
    )

    return NextResponse.json({
      daily: stats.daily,
      weekly: stats.weekly,
      monthly: stats.monthly,
      total: stats.total,
      bySource,
      // 첫 집계일부터 오늘(Asia/Seoul)까지 — 빠진 날짜도 0 으로 채운 일별 시리즈(오래된 순).
      dailySeries,
      // 국가별(country) · 언어별(lang) 고유 방문자 순위 — 오늘/최근 7일/이번 주/이번 달/전체.
      countries,
      languages,
      timezone: stats.timezone,
      today: stats.today,
    })
  } catch (err) {
    console.error('[visit-stats] error', err instanceof Error ? err.message : 'error')
    return NextResponse.json({ error: 'Stats failed' }, { status: 500 })
  }
}
