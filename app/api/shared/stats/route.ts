import type { NextRequest } from 'next/server'
import { createSupabaseAdmin, hasSupabaseServiceRole } from '@/lib/supabase-admin'
import { sharedError, sharedJson, sharedPreflight } from '@/lib/shared-cors'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * GET /api/shared/stats — unique visitor counts (Asia/Seoul) for the Pi app.
 * Aggregates only; raw visit_logs rows are never exposed.
 */
export async function GET(_request: NextRequest) {
  if (!hasSupabaseServiceRole()) {
    return sharedError(503, 'Shared API is not configured', 'SERVICE_ROLE_MISSING')
  }

  try {
    const admin = createSupabaseAdmin()
    const { data, error } = await admin.rpc('get_visitor_stats', {
      p_requester_nickname: '대질주',
    })

    if (error) {
      console.error('[shared/stats] rpc failed', error.message)
      return sharedError(502, 'Visitor statistics are unavailable', 'STATS_UNAVAILABLE')
    }

    const o = (data ?? {}) as Record<string, unknown>
    return sharedJson({
      daily: Number(o.daily) || 0,
      weekly: Number(o.weekly) || 0,
      monthly: Number(o.monthly) || 0,
      total: Number(o.total) || 0,
      timezone: o.timezone ?? 'Asia/Seoul',
      today: o.today ?? null,
    })
  } catch (err) {
    console.error('[shared/stats] error', err instanceof Error ? err.message : 'error')
    return sharedError(500, 'Visitor statistics are unavailable')
  }
}

export async function OPTIONS() {
  return sharedPreflight()
}
