import { NextRequest, NextResponse } from 'next/server'
import { assertOperatorAccess } from '@/lib/operator-auth-server'
import { createSupabaseAdmin, hasSupabaseServiceRole } from '@/lib/supabase-admin'

export const runtime = 'nodejs'

type SourceStats = { daily: number; weekly: number; monthly: number; total: number }
type BySource = { '7161': SourceStats; '2286': SourceStats; web: SourceStats }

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
  }
}

/**
 * 출처별(7161 / 2286 / web) 고유 방문자. `visit_source_logs` 테이블·RPC 가 아직
 * 적용되지 않았거나 일시 오류가 나도 기존 통계 응답은 그대로 내려가도록 0 값으로 대체한다.
 */
async function fetchSourceStats(
  admin: ReturnType<typeof createSupabaseAdmin>,
  piUid: string
): Promise<BySource> {
  const empty = emptyBySource()
  try {
    const { data, error } = await admin.rpc('get_visitor_source_stats_for_pi_uid', {
      p_pi_uid: piUid,
    })
    if (error) {
      console.warn(
        '[visit-stats] source rpc unavailable',
        error.code ?? error.message
      )
      return empty
    }
    const o = (data && typeof data === 'object' ? data : {}) as Record<string, unknown>
    return {
      '7161': parseSourceStats(o['7161']),
      '2286': parseSourceStats(o['2286']),
      web: parseSourceStats(o.web),
    }
  } catch (err) {
    console.warn(
      '[visit-stats] source rpc error',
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

  try {
    const admin = createSupabaseAdmin()
    const { data, error } = await admin.rpc('get_visitor_stats_for_pi_uid', {
      p_pi_uid: gate.user.uid,
    })

    if (error) {
      console.error('[visit-stats] rpc failed', error.message)
      return NextResponse.json(
        {
          error: 'Visitor statistics are unavailable',
          code: 'STATS_UNAVAILABLE',
        },
        { status: 502 }
      )
    }

    const bySource = await fetchSourceStats(admin, gate.user.uid)

    const o = (data ?? {}) as Record<string, unknown>
    return NextResponse.json({
      daily: Number(o.daily) || 0,
      weekly: Number(o.weekly) || 0,
      monthly: Number(o.monthly) || 0,
      total: Number(o.total) || 0,
      bySource,
      timezone: o.timezone ?? 'Asia/Seoul',
      today: o.today ?? null,
    })
  } catch (err) {
    console.error('[visit-stats] error', err instanceof Error ? err.message : 'error')
    return NextResponse.json({ error: 'Stats failed' }, { status: 500 })
  }
}
