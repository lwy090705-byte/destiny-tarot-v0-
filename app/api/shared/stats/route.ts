import type { NextRequest } from 'next/server'
import { createSupabaseAdmin, hasSupabaseServiceRole } from '@/lib/supabase-admin'
import { sharedError, sharedJson, sharedPreflight } from '@/lib/shared-cors'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

type VisitRow = { visit_date: string | null; user_code: string | null; nickname: string | null }

const PAGE = 1000
const CACHE_MS = 60_000
let cache: { at: number; payload: Record<string, unknown> } | null = null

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

function visitorKey(row: VisitRow): string | null {
  const code = (row.user_code ?? '').trim().toUpperCase()
  if (code) return `code:${code}`
  const nick = (row.nickname ?? '').trim().toLowerCase()
  if (nick) return `nick:${nick}`
  return null
}

/**
 * GET /api/shared/stats — unique visitor counts (Asia/Seoul).
 * Aggregates only; raw visit_logs rows are never exposed. Computed with the
 * service role so the Pi app gets the same numbers as the operator dashboard.
 */
export async function GET(_request: NextRequest) {
  if (!hasSupabaseServiceRole()) {
    return sharedError(503, 'Shared API is not configured', 'SERVICE_ROLE_MISSING')
  }

  if (cache && Date.now() - cache.at < CACHE_MS) {
    return sharedJson({ ...cache.payload, cached: true })
  }

  try {
    const admin = createSupabaseAdmin()
    const { today, weekStart, monthStart } = kstToday()

    const daily = new Set<string>()
    const weekly = new Set<string>()
    const monthly = new Set<string>()
    const total = new Set<string>()

    let from = 0
    for (;;) {
      const { data, error } = await admin
        .from('visit_logs')
        .select('visit_date, user_code, nickname')
        .order('visit_date', { ascending: true })
        .range(from, from + PAGE - 1)

      if (error) {
        console.error('[shared/stats] select failed', error.message)
        return sharedError(502, 'Visitor statistics are unavailable', 'STATS_UNAVAILABLE')
      }

      const rows = (data ?? []) as VisitRow[]
      for (const row of rows) {
        const key = visitorKey(row)
        if (!key) continue
        const date = String(row.visit_date ?? '').slice(0, 10)
        total.add(key)
        if (!date) continue
        if (date === today) daily.add(key)
        if (date >= weekStart && date <= today) weekly.add(key)
        if (date >= monthStart && date <= today) monthly.add(key)
      }

      if (rows.length < PAGE) break
      from += PAGE
      if (from > 200_000) break
    }

    const payload = {
      daily: daily.size,
      weekly: weekly.size,
      monthly: monthly.size,
      total: total.size,
      timezone: 'Asia/Seoul',
      today,
    }
    cache = { at: Date.now(), payload }
    return sharedJson(payload)
  } catch (err) {
    console.error('[shared/stats] error', err instanceof Error ? err.message : 'error')
    return sharedError(500, 'Visitor statistics are unavailable')
  }
}

export async function OPTIONS() {
  return sharedPreflight()
}
