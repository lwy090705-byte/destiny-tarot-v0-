import type { NextRequest } from 'next/server'
import { createSupabaseAdmin, hasSupabaseServiceRole } from '@/lib/supabase-admin'
import { sharedError, sharedJson, sharedPreflight } from '@/lib/shared-cors'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

type StatsPayload = {
  daily: number
  weekly: number
  monthly: number
  total: number
  timezone: string
  today: string
}

/** Serve a value as-is for this long. */
const FRESH_MS = 60_000
/** Serve the last value while refreshing in the background up to this age. */
const STALE_MS = 30 * 60_000

let cache: { at: number; payload: StatsPayload } | null = null
let inflight: Promise<StatsPayload> | null = null

function kstToday(): { today: string; weekStart: string; monthStart: string } {
  const now = new Date()
  const kst = new Date(now.getTime() + 9 * 60 * 60 * 1000)
  const today = kst.toISOString().slice(0, 10)
  const day = kst.getUTCDay() // 0=Sun
  const isoDow = day === 0 ? 7 : day
  const weekStartDate = new Date(kst.getTime() - (isoDow - 1) * 86400000)
  const monthStart = `${today.slice(0, 7)}-01`
  return { today, weekStart: weekStartDate.toISOString().slice(0, 10), monthStart }
}

function toCount(value: unknown): number {
  const n = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(n) && n > 0 ? Math.trunc(n) : 0
}

/**
 * One RPC call. Postgres does the de-duplication with COUNT(DISTINCT ...) over
 * visit_logs (see supabase/shared_visit_stats.sql), so the route never pages
 * through raw rows again. The old row-by-row scan took 48-58 s on a cold cache
 * and silently undercounted because offset pagination over a non-unique
 * ORDER BY visit_date skipped rows as the table grew.
 */
async function computeStats(): Promise<StatsPayload> {
  const admin = createSupabaseAdmin()
  const { today, weekStart, monthStart } = kstToday()

  const { data, error } = await admin.rpc('get_shared_visit_stats', {
    p_today: today,
    p_week_start: weekStart,
    p_month_start: monthStart,
  })

  if (error) throw new Error(error.message)

  const row = (Array.isArray(data) ? data[0] : data) as Record<string, unknown> | null
  if (!row || typeof row !== 'object') {
    throw new Error('get_shared_visit_stats returned no row')
  }

  return {
    daily: toCount(row.daily),
    weekly: toCount(row.weekly),
    monthly: toCount(row.monthly),
    total: toCount(row.total),
    timezone: typeof row.timezone === 'string' ? row.timezone : 'Asia/Seoul',
    today: typeof row.today === 'string' ? row.today : today,
  }
}

function refresh(): Promise<StatsPayload> {
  if (!inflight) {
    inflight = computeStats()
      .then((payload) => {
        cache = { at: Date.now(), payload }
        return payload
      })
      .finally(() => {
        inflight = null
      })
  }
  return inflight
}

/**
 * GET /api/shared/stats — unique visitor counts (Asia/Seoul).
 * Aggregates only; raw visit_logs rows are never exposed. Computed with the
 * service role so the Pi app gets the same numbers as the operator dashboard.
 *
 * Response shape is unchanged for the Pi App Studio build
 * (destinytarot7161.pinet.com): { daily, weekly, monthly, total, timezone,
 * today } plus `cached: true` when served from memory.
 */
export async function GET(_request: NextRequest) {
  if (!hasSupabaseServiceRole()) {
    return sharedError(503, 'Shared API is not configured', 'SERVICE_ROLE_MISSING')
  }

  const age = cache ? Date.now() - cache.at : Infinity

  // Fresh: answer from memory, no database work.
  if (cache && age < FRESH_MS) {
    return sharedJson({ ...cache.payload, cached: true })
  }

  // Stale but usable: answer immediately and refresh in the background.
  if (cache && age < STALE_MS) {
    void refresh().catch((err) => {
      console.error('[shared/stats] background refresh failed', err instanceof Error ? err.message : 'error')
    })
    return sharedJson({ ...cache.payload, cached: true })
  }

  // Cold (or older than the stale window): compute once, sharing concurrent work.
  try {
    const payload = await refresh()
    return sharedJson(payload)
  } catch (err) {
    console.error('[shared/stats] error', err instanceof Error ? err.message : 'error')
    // Never blank out numbers the app already showed; keep the last good value.
    if (cache) {
      return sharedJson({ ...cache.payload, cached: true })
    }
    return sharedError(502, 'Visitor statistics are unavailable', 'STATS_UNAVAILABLE')
  }
}

export async function OPTIONS() {
  return sharedPreflight()
}
