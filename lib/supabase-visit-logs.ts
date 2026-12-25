import { safeStorage } from '@/lib/safe-storage'
import { supabase } from '@/lib/supabase'
import {
  getKstDateString,
  getKstMonthStartDateString,
  getKstWeekStartDateString,
  kstRangeLabel,
  KST_TIMEZONE,
} from '@/lib/kst-date'
import { cachedFetch, invalidateCachedFetch } from '@/lib/supabase-request-cache'
import { piAuthHeaders } from '@/lib/pi-session-client'
import {
  MAINNET_DETAIL_SOURCES,
  VISIT_SOURCES,
  type MainnetDetailSource,
  type VisitSource,
} from '@/lib/visit-source'
import {
  VISIT_DAILY_SOURCES,
  type VisitDailyPoint,
} from '@/lib/visit-daily-series'
import {
  VISIT_GEO_WINDOWS,
  type VisitGeoRow,
  type VisitGeoStats,
} from '@/lib/visit-geo'

export type { VisitDailyPoint, VisitGeoRow, VisitGeoStats }

export type VisitLogRow = {
  user_code: string | null
  nickname: string | null
  visit_date: string
}

export type VisitSourceStats = {
  daily: number
  weekly: number
  monthly: number
  total: number
}

export type VisitStatsBySource = Record<VisitSource, VisitSourceStats> &
  Partial<Record<MainnetDetailSource, VisitSourceStats>>

export type VisitStats = {
  daily: number
  weekly: number
  monthly: number
  total: number
  /**
   * 출처별(7161 / 2286 / web) 고유 방문자. 출처 SQL 미적용·구버전 응답이면 없을 수 있다.
   * 2286 세부 구분(2286_popup 팝업 경유 / 2286_direct 직접 진입)은 선택 키다 —
   * 세부 SQL 적용 전·구버전 서버 응답에는 없을 수 있다.
   */
  bySource?: VisitStatsBySource
  /**
   * 일별 추이(첫 집계일부터 오늘 KST까지, 빠진 날짜도 0으로 채워 연속·오래된 순).
   * 일별 시리즈를 모르는 구버전 서버 응답이면 없을 수 있다.
   */
  dailySeries?: VisitDailyPoint[]
  /**
   * 국가별(country) · 언어별(lang) 고유 방문자 순위 — 오늘/최근 7일/이번 주/이번 달/전체.
   * 국가·언어 수집 이전 서버 응답이면 없을 수 있다.
   */
  countries?: VisitGeoStats
  languages?: VisitGeoStats
}

const EMPTY_STATS: VisitStats = { daily: 0, weekly: 0, monthly: 0, total: 0 }

export const EMPTY_SOURCE_STATS: VisitSourceStats = { daily: 0, weekly: 0, monthly: 0, total: 0 }

/** ---------------------------------------------------------------------------
 * 방문자 수 안정화
 * 네트워크 실패·타임아웃 때 0/0/0/0 으로 화면을 덮어쓰지 않도록,
 * 마지막으로 성공한 통계(total > 0)를 저장해 두고 그 값을 되살린다.
 * ------------------------------------------------------------------------- */

const LAST_GOOD_STATS_KEY = 'fortune-visit-stats-last-good'

function isUsableStats(stats: VisitStats | null | undefined): stats is VisitStats {
  return !!stats && Number.isFinite(stats.total) && stats.total > 0
}

/** 마지막으로 성공한(0이 아닌) 방문자 통계 */
export function readLastGoodVisitStats(): VisitStats | null {
  if (typeof window === 'undefined') return null
  const saved = safeStorage.getItem<VisitStats>(LAST_GOOD_STATS_KEY, null)
  const parsed = parseVisitStatsPayload(saved)
  return isUsableStats(parsed) ? parsed : null
}

function rememberVisitStats(stats: VisitStats): void {
  if (typeof window === 'undefined') return
  if (!isUsableStats(stats)) return
  safeStorage.setItem(LAST_GOOD_STATS_KEY, stats)
}

/**
 * 새로고침 결과가 0/0/0/0 이거나 비어 있을 때 기존에 보이던 숫자를 유지한다.
 * (일시적 네트워크 실패로 화면 숫자가 사라졌다 나타나는 현상 방지)
 */
export function keepVisitorNumbers(
  prev: VisitStats | null | undefined,
  next: VisitStats | null | undefined
): VisitStats {
  const previous = prev ?? { ...EMPTY_STATS }
  if (!next) return previous
  if (next.total > 0) {
    const merged: VisitStats = { ...next }
    // 새 응답에 일별 시리즈·국가·언어가 빠져 있으면(구버전·일시 실패) 직전 값으로 지킨다.
    if (next.dailySeries === undefined && previous.dailySeries !== undefined) {
      merged.dailySeries = previous.dailySeries
    }
    if (next.countries === undefined && previous.countries !== undefined) {
      merged.countries = previous.countries
    }
    if (next.languages === undefined && previous.languages !== undefined) {
      merged.languages = previous.languages
    }
    return merged
  }
  if (previous.total > 0) return previous
  return next
}

const VISIT_STATS_TTL_MS = 5 * 60 * 1000
const VISITOR_ID_STORAGE_KEY = 'fortune-anonymous-visitor-id'

const isDev =
  typeof process !== 'undefined' && process.env.NODE_ENV === 'development'

function logVisitStatsError(context: string, err: unknown): void {
  if (!isDev) {
    console.error(`[visit_logs] ${context}`)
    return
  }
  console.error(`[visit_logs] ${context}`, err)
}

/** Prefer login referral code, then anonymous visitor id (never empty). */
export function getOrCreateAnonymousVisitorId(): string {
  if (typeof window === 'undefined') return ''
  try {
    const existing = localStorage.getItem(VISITOR_ID_STORAGE_KEY)?.trim()
    if (existing) return existing
    const id =
      typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? `V:${crypto.randomUUID()}`
        : `V:${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
    localStorage.setItem(VISITOR_ID_STORAGE_KEY, id)
    return id
  } catch {
    return ''
  }
}

export function visitorIdentityKey(row: VisitLogRow): string | null {
  const code = row.user_code?.trim().toUpperCase()
  if (code) return `code:${code}`
  const nick = row.nickname?.trim()
  if (nick) return `nick:${nick.toLowerCase()}`
  return null
}

export function countUniqueVisitors(rows: VisitLogRow[]): number {
  const set = new Set<string>()
  for (const row of rows) {
    const key = visitorIdentityKey(row)
    if (key) set.add(key)
  }
  return set.size
}

function visitLogCacheKey(params: { user_code: string; nickname: string; visit_date: string; source: VisitSource }): string {
  const id = params.user_code.trim() || params.nickname.trim().toLowerCase()
  return `fortune-visit-log:${id}:${params.visit_date}:${params.source}`
}

/**
 * 오늘 기록을 보낼 때 함께 남긴 언어 — 지금 저장하는 값은 `{"lang":"zh"|"ko"|null}` JSON.
 * 예전 버전이 남긴 '1' 은 "기록은 있으나 보낸 언어는 모름"(lang: null)으로 읽는다.
 */
type VisitLogCache = { lang: string | null }

function readVisitLogCache(cacheKey: string): VisitLogCache | null {
  if (typeof window === 'undefined') return null
  let raw: string | null = null
  try {
    raw = localStorage.getItem(cacheKey)
  } catch {
    return null
  }
  if (!raw) return null
  if (raw === '1') return { lang: null }
  try {
    const parsed = JSON.parse(raw) as { lang?: unknown }
    return { lang: typeof parsed.lang === 'string' && parsed.lang ? parsed.lang : null }
  } catch {
    return { lang: null }
  }
}

function writeVisitLogCache(cacheKey: string, lang: string | null): void {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(cacheKey, JSON.stringify({ lang }))
  } catch {
    /* 저장소를 못 쓰면 다음 방문에 다시 시도한다(서버 중복 방지가 최종 방어) */
  }
}

/** 'zh-CN' 과 'zh' 는 같은 언어로 본다 — 불필요한 갱신 요청을 막는다. */
function sameVisitLang(a: string | null, b: string | null): boolean {
  if (!a || !b) return a === b
  return a.trim().toLowerCase().split('-')[0] === b.trim().toLowerCase().split('-')[0]
}

function visitStatsCacheKey(todayKst: string = getKstDateString()): string {
  return `visit-stats:${todayKst}`
}

/** Drop today’s visit-stats cache (call after a successful visit insert). */
export function invalidateTodayVisitStatsCache(): void {
  invalidateCachedFetch(visitStatsCacheKey())
}

/**
 * Record one visit per KST calendar day per user_code (or nickname if no code).
 * Table: visit_logs — see supabase/visit_logs.sql
 * Relies on unique indexes for dedupe (no SELECT — RLS may block table reads).
 *
 * `lang` 은 방문자가 실제로 고른 언어가 있을 때만 보낸다. 없으면 null 로 보내
 * 서버가 브라우저 Accept-Language 로 판별한다(첫 방문을 'ko' 로 고정하지 않는다).
 *
 * `updateLang: true` — 오늘 기록이 이미 있는데 온보딩·언어 변경으로 언어가 바뀐 경우.
 * 새 행을 넣지 않고 서버가 오늘 자기 행의 lang 컬럼만 바꿔 달라고 요청한다
 * (행 수·고유 방문자 수는 그대로 — 중복 집계 없음).
 */
export async function recordDailyVisit(params: {
  nickname: string
  user_code: string
  source?: VisitSource
  /** 2286(정식 메인넷) 방문일 때의 세부 구분 — 팝업 경유(2286_popup) / 직접 진입(2286_direct). */
  detail?: MainnetDetailSource | null
  /** 방문자가 앱에서 고른 언어 (예: ko / en / zh). 서버가 최대 10자·영문/하이픈만 받는다. */
  lang?: string | null
  /** 오늘 이미 기록했으면 새 행 대신 오늘 행의 lang 만 갱신해 달라는 표시. */
  updateLang?: boolean
}): Promise<void> {
  const nick = params.nickname.trim()
  const code = params.user_code.trim().toUpperCase()
  const visit_date = getKstDateString()
  const source: VisitSource = params.source ?? 'web'
  // 세부 구분은 2286 방문에만, 정해진 두 값만 보낸다.
  const detail: MainnetDetailSource | null =
    source === '2286' && params.detail != null && MAINNET_DETAIL_SOURCES.includes(params.detail)
      ? params.detail
      : null
  const lang = params.lang?.trim() || null

  if (!code && !nick) {
    if (isDev) console.log('[visit_logs] skip record — no user_code or nickname')
    return
  }

  // 출처별로 따로 캐시한다 — 같은 날 7161 로 들어왔다가 2286 으로 넘어가면 둘 다 기록해야 한다.
  const cacheKey = visitLogCacheKey({ user_code: code, nickname: nick, visit_date, source })
  const cached = readVisitLogCache(cacheKey)

  const sendVisit = async (updateLang: boolean): Promise<boolean> => {
    // `visit_logs` is locked for anon writes (see supabase/all_tables_rls_lock.sql),
    // so the row is written by POST /api/shared/visit with the service role.
    const res = await fetch('/api/shared/visit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nickname: nick || null,
        userCode: code || null,
        source,
        detail,
        lang,
        updateLang,
      }),
    })

    if (!res.ok) {
      logVisitStatsError('insert API failed', res.status)
      return false
    }
    return true
  }

  if (cached) {
    // 오늘 기록은 이미 있다. 언어가 바뀐 경우에만 오늘 행의 lang 만 갱신한다.
    if (!params.updateLang || !lang || sameVisitLang(cached.lang, lang)) {
      if (isDev) {
        console.log('[visit_logs] already recorded today (cache)', {
          visit_date,
          timezone: KST_TIMEZONE,
          source,
        })
      }
      return
    }
    try {
      if (!(await sendVisit(true))) return
      writeVisitLogCache(cacheKey, lang)
      invalidateTodayVisitStatsCache()
    } catch (err) {
      logVisitStatsError('lang update error', err)
    }
    return
  }

  try {
    if (!(await sendVisit(params.updateLang === true))) return

    writeVisitLogCache(cacheKey, lang)
    invalidateTodayVisitStatsCache()
    if (isDev) {
      console.log('[visit_logs] insert success (api)', {
        visit_date,
        timezone: KST_TIMEZONE,
      })
    }
  } catch (err) {
    logVisitStatsError('insert error', err)
  }
}

function parseVisitSourceStats(raw: unknown): VisitSourceStats | null {
  if (!raw || typeof raw !== 'object') return null
  const o = raw as Record<string, unknown>
  const daily = Number(o.daily)
  const weekly = Number(o.weekly)
  const monthly = Number(o.monthly)
  const total = Number(o.total)
  if (![daily, weekly, monthly, total].every((n) => Number.isFinite(n))) return null
  return {
    daily: Math.max(0, Math.floor(daily)),
    weekly: Math.max(0, Math.floor(weekly)),
    monthly: Math.max(0, Math.floor(monthly)),
    total: Math.max(0, Math.floor(total)),
  }
}

function parseVisitStatsBySource(raw: unknown): VisitStatsBySource | null {
  if (!raw || typeof raw !== 'object') return null
  const o = raw as Record<string, unknown>
  const bySource = {} as VisitStatsBySource
  for (const source of VISIT_SOURCES) {
    const parsed = parseVisitSourceStats(o[source])
    if (!parsed) return null
    bySource[source] = parsed
  }
  // 2286 세부 구분(팝업 경유 / 직접 진입) — 있으면 함께 읽고, 없으면(구버전 서버) 생략한다.
  for (const detailSource of MAINNET_DETAIL_SOURCES) {
    const parsed = parseVisitSourceStats(o[detailSource])
    if (parsed) bySource[detailSource] = parsed
  }
  return bySource
}

function parseVisitDailySeries(raw: unknown): VisitDailyPoint[] | undefined {
  if (!Array.isArray(raw)) return undefined
  const toCount = (value: unknown): number => {
    const n = Number(value)
    return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0
  }
  const byDate = new Map<string, VisitDailyPoint>()
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue
    const o = item as Record<string, unknown>
    const date = typeof o.date === 'string' ? o.date.slice(0, 10) : ''
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) continue
    const point = {} as VisitDailyPoint
    point.date = date
    for (const source of VISIT_DAILY_SOURCES) {
      point[source] = toCount(o[source])
    }
    const rate = o.conversionRate
    point.conversionRate =
      typeof rate === 'number' && Number.isFinite(rate)
        ? Math.round(rate * 10) / 10
        : null
    byDate.set(date, point)
  }
  return Array.from(byDate.values()).sort((a, b) => a.date.localeCompare(b.date))
}

function parseVisitGeoRow(raw: unknown): VisitGeoRow | null {
  if (!raw || typeof raw !== 'object') return null
  const o = raw as Record<string, unknown>
  const key = typeof o.key === 'string' ? o.key.trim() : ''
  const name = typeof o.name === 'string' ? o.name.trim() : ''
  const count = Number(o.count)
  const pct = Number(o.pct)
  if (!key || !name) return null
  if (!Number.isFinite(count) || !Number.isFinite(pct)) return null
  return {
    key,
    name,
    flag: typeof o.flag === 'string' ? o.flag : '',
    count: Math.max(0, Math.floor(count)),
    pct: Math.max(0, Math.round(pct * 10) / 10),
  }
}

function parseVisitGeoStats(raw: unknown): VisitGeoStats | undefined {
  if (!raw || typeof raw !== 'object') return undefined
  const o = raw as Record<string, unknown>
  const out = {} as VisitGeoStats
  for (const window of VISIT_GEO_WINDOWS) {
    const list = o[window]
    if (!Array.isArray(list)) return undefined
    out[window] = list
      .map(parseVisitGeoRow)
      .filter((row): row is VisitGeoRow => row !== null)
  }
  return out
}

function parseVisitStatsPayload(raw: unknown): VisitStats | null {
  if (!raw || typeof raw !== 'object') return null
  const o = raw as Record<string, unknown>
  const daily = Number(o.daily)
  const weekly = Number(o.weekly)
  const monthly = Number(o.monthly)
  const total = Number(o.total)
  if (![daily, weekly, monthly, total].every((n) => Number.isFinite(n))) return null
  const bySource = parseVisitStatsBySource(o.bySource)
  const dailySeries = parseVisitDailySeries(o.dailySeries)
  const countries = parseVisitGeoStats(o.countries)
  const languages = parseVisitGeoStats(o.languages)
  return {
    daily: Math.max(0, Math.floor(daily)),
    weekly: Math.max(0, Math.floor(weekly)),
    monthly: Math.max(0, Math.floor(monthly)),
    total: Math.max(0, Math.floor(total)),
    ...(bySource ? { bySource } : {}),
    ...(dailySeries !== undefined ? { dailySeries } : {}),
    ...(countries ? { countries } : {}),
    ...(languages ? { languages } : {}),
  }
}

/** Server API: verified Pi operator session only (uid-based, no nickname query). */
async function fetchVisitStatsViaServerApi(): Promise<VisitStats | null> {
  if (typeof window === 'undefined') return null
  // 일시적인 실패/타임아웃은 한 번 더 시도한다(숫자가 0으로 사라지는 현상 방지).
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const res = await fetch('/api/operator/visit-stats', {
        method: 'GET',
        credentials: 'include',
        headers: piAuthHeaders(),
        cache: 'no-store',
      })
      if (res.ok) {
        const parsed = parseVisitStatsPayload(await res.json())
        if (parsed) return parsed
      } else if (isDev) {
        console.warn('[visit_stats] server API', res.status)
      }
    } catch (err) {
      logVisitStatsError('server visit-stats failed', err)
    }
    if (attempt === 0) await new Promise((resolve) => setTimeout(resolve, 700))
  }
  return null
}

/** @deprecated Nickname-gated RPC is insecure and disabled in Phase 1/2 SQL. */
async function fetchVisitStatsViaRpc(_requesterNickname: string): Promise<VisitStats | null> {
  return null
}

const VISIT_STATS_PAGE_SIZE = 1000
const VISIT_STATS_MAX_ROWS = 50000

function mapVisitRows(data: unknown[] | null): VisitLogRow[] {
  return (data ?? []).map((row) => {
    const r = row as Record<string, unknown>
    return {
      user_code: r.user_code != null ? String(r.user_code) : null,
      nickname: r.nickname != null ? String(r.nickname) : null,
      visit_date: String(r.visit_date ?? '').slice(0, 10),
    }
  })
}

/**
 * Walk every visit_logs row inside an optional KST date window, PAGE_SIZE rows per request.
 * PostgREST caps one response at 1000 rows (db-max-rows) no matter what `.limit()` asks for,
 * so a single `.limit(10000)` query silently drops rows. Order by (visit_date, id) so that
 * consecutive pages neither overlap nor skip rows.
 */
async function forEachVisitLogPage(
  range: { fromDate: string; toDate: string } | null,
  onPage: (rows: VisitLogRow[]) => void
): Promise<void> {
  let from = 0
  for (;;) {
    let query = supabase
      .from('visit_logs')
      .select('user_code, nickname, visit_date')
      .order('visit_date', { ascending: true })
      .order('id', { ascending: true })

    if (range) {
      query = query.gte('visit_date', range.fromDate).lte('visit_date', range.toDate)
    }

    const { data, error } = await query.range(from, from + VISIT_STATS_PAGE_SIZE - 1)

    if (error) throw error

    const batch = mapVisitRows(data as unknown[] | null)
    onPage(batch)
    if (batch.length < VISIT_STATS_PAGE_SIZE) break
    from += VISIT_STATS_PAGE_SIZE
    if (from >= VISIT_STATS_MAX_ROWS) break
  }
}

/**
 * Fallback when the server API / RPC is not available.
 * Fetches the whole week+month window page by page (never a truncated single query),
 * starting at whichever of week start / month start is earlier — the week often starts
 * in the previous month (e.g. Mon 11-30 vs month start 12-01), and that earlier day
 * used to be cut off from the weekly count.
 */
async function fetchVisitStatsViaDateFilters(): Promise<VisitStats> {
  const now = new Date()
  const todayKst = getKstDateString(now)
  const weekStartKst = getKstWeekStartDateString(now)
  const monthStartKst = getKstMonthStartDateString(now)

  // A week can open before the month does (Mon 11-30 vs 12-01), so fetch from the earlier one.
  const windowStart = weekStartKst < monthStartKst ? weekStartKst : monthStartKst

  if (isDev) {
    console.log('[visit_stats] fallback date filters', {
      timezone: KST_TIMEZONE,
      daily: kstRangeLabel(todayKst, todayKst),
      weekly: kstRangeLabel(weekStartKst, todayKst),
      monthly: kstRangeLabel(monthStartKst, todayKst),
      windowStart,
    })
  }

  const windowRows: VisitLogRow[] = []
  await forEachVisitLogPage({ fromDate: windowStart, toDate: todayKst }, (rows) => {
    windowRows.push(...rows)
  })

  const inRange = (row: VisitLogRow, start: string) =>
    row.visit_date >= start && row.visit_date <= todayKst

  const daily = countUniqueVisitors(windowRows.filter((r) => r.visit_date === todayKst))
  const weekly = countUniqueVisitors(windowRows.filter((r) => inRange(r, weekStartKst)))
  const monthly = countUniqueVisitors(windowRows.filter((r) => inRange(r, monthStartKst)))

  const identity = new Set<string>()
  await forEachVisitLogPage(null, (rows) => {
    for (const row of rows) {
      const key = visitorIdentityKey(row)
      if (key) identity.add(key)
    }
  })

  return { daily, weekly, monthly, total: identity.size }
}

export type FetchVisitStatsOptions = {
  /** Operator nickname for RPC authorization. */
  requesterNickname?: string
  /** Bypass memory cache (manual refresh). */
  forceRefresh?: boolean
}

/**
 * Unique visitor counts for operator dashboard (KST day / week / month / all-time).
 * Prefers get_visitor_stats RPC; falls back to date-filtered queries (never one uncapped dump).
 * Failed fetches are NOT cached. Never throws — falls back to the last known non-zero totals.
 */
export async function fetchVisitStats(options: FetchVisitStatsOptions = {}): Promise<VisitStats> {
  const todayKst = getKstDateString()
  const cacheKey = visitStatsCacheKey(todayKst)

  if (options.forceRefresh) {
    invalidateCachedFetch(cacheKey)
  }

  const result = await cachedFetch(
    cacheKey,
    async () => {
      try {
        const apiStats = await fetchVisitStatsViaServerApi()
        if (apiStats) {
          if (isDev) {
            console.log('[visit_stats] server API totals', { timezone: KST_TIMEZONE, ...apiStats })
          }
          return apiStats
        }

        // Legacy nickname RPC (disabled after Phase 1) — kept for type completeness.
        void fetchVisitStatsViaRpc(options.requesterNickname ?? '')

        // Direct visit_logs SELECT fails after Phase 1 RLS; only useful pre-migration.
        const fallback = await fetchVisitStatsViaDateFilters()
        if (isDev) {
          console.log('[visit_stats] fallback totals', { timezone: KST_TIMEZONE, ...fallback })
        }
        return fallback
      } catch (err) {
        logVisitStatsError('stats error', err)
        // Re-throw so cachedFetch does not store EMPTY_STATS for 5 minutes.
        throw err
      }
    },
    VISIT_STATS_TTL_MS
  ).catch(() => null)

  if (result && result.total > 0) {
    rememberVisitStats(result)
    return result
  }
  const lastGood = readLastGoodVisitStats()
  if (lastGood && (!result || result.total === 0)) {
    // 일시적 실패/빈 응답으로 0/0/0/0 을 보여 주지 않고 마지막 정상 수치를 유지한다.
    if (isDev) console.log('[visit_stats] keep last known totals', { timezone: KST_TIMEZONE, ...lastGood })
    return lastGood
  }
  return result ?? lastGood ?? { ...EMPTY_STATS }
}
