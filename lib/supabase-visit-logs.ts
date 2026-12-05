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

export type VisitLogRow = {
  user_code: string | null
  nickname: string | null
  visit_date: string
}

export type VisitStats = {
  daily: number
  weekly: number
  monthly: number
  total: number
}

const EMPTY_STATS: VisitStats = { daily: 0, weekly: 0, monthly: 0, total: 0 }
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

function visitLogCacheKey(params: { user_code: string; nickname: string; visit_date: string }): string {
  const id = params.user_code.trim() || params.nickname.trim().toLowerCase()
  return `fortune-visit-log:${id}:${params.visit_date}`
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
 */
export async function recordDailyVisit(params: {
  nickname: string
  user_code: string
}): Promise<void> {
  const nick = params.nickname.trim()
  const code = params.user_code.trim().toUpperCase()
  const visit_date = getKstDateString()

  if (!code && !nick) {
    if (isDev) console.log('[visit_logs] skip record — no user_code or nickname')
    return
  }

  const cacheKey = visitLogCacheKey({ user_code: code, nickname: nick, visit_date })
  if (typeof window !== 'undefined' && localStorage.getItem(cacheKey)) {
    if (isDev) {
      console.log('[visit_logs] already recorded today (cache)', {
        visit_date,
        timezone: KST_TIMEZONE,
      })
    }
    return
  }

  try {
    const { error: insertError } = await supabase.from('visit_logs').insert({
      nickname: nick || null,
      user_code: code || null,
      visit_date,
    })

    if (insertError) {
      const duplicate = insertError.code === '23505'
      if (duplicate) {
        if (typeof window !== 'undefined') localStorage.setItem(cacheKey, '1')
        if (isDev) {
          console.log('[visit_logs] already recorded today (unique)', {
            visit_date,
            timezone: KST_TIMEZONE,
          })
        }
        return
      }
      logVisitStatsError('insert failed', insertError)
      return
    }

    if (typeof window !== 'undefined') localStorage.setItem(cacheKey, '1')
    invalidateTodayVisitStatsCache()
    if (isDev) {
      console.log('[visit_logs] insert success', {
        visit_date,
        timezone: KST_TIMEZONE,
      })
    }
  } catch (err) {
    logVisitStatsError('insert error', err)
  }
}

function parseVisitStatsPayload(raw: unknown): VisitStats | null {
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

/** Server API: verified Pi operator session only (uid-based, no nickname query). */
async function fetchVisitStatsViaServerApi(): Promise<VisitStats | null> {
  if (typeof window === 'undefined') return null
  try {
    const res = await fetch('/api/operator/visit-stats', {
      method: 'GET',
      credentials: 'include',
      headers: piAuthHeaders(),
      cache: 'no-store',
    })
    if (!res.ok) {
      if (isDev) {
        console.warn('[visit_stats] server API', res.status)
      }
      return null
    }
    return parseVisitStatsPayload(await res.json())
  } catch (err) {
    logVisitStatsError('server visit-stats failed', err)
    return null
  }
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
 * Failed fetches are NOT cached. Never throws — returns EMPTY_STATS on hard failure.
 */
export async function fetchVisitStats(options: FetchVisitStatsOptions = {}): Promise<VisitStats> {
  const todayKst = getKstDateString()
  const cacheKey = visitStatsCacheKey(todayKst)

  if (options.forceRefresh) {
    invalidateCachedFetch(cacheKey)
  }

  return cachedFetch(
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
  ).catch(() => ({ ...EMPTY_STATS }))
}
