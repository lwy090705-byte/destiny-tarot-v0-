import type { NextRequest } from 'next/server'
import { createSupabaseAdmin, hasSupabaseServiceRole } from '@/lib/supabase-admin'
import { adminJson, requirePlayAdmin } from '@/lib/play-admin-http'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/** 광고 보상으로 기록되는 points.point_type (포인트 부족 팝업·룰렛 + 포인트 상점 광고) */
const AD_POINT_TYPES = ['ad_reward', 'ad_shop']

type Summary = {
  todayCount: number
  todaySum: number
  weekCount: number
  weekSum: number
  monthCount: number
  monthSum: number
  totalCount: number
  totalSum: number
  firstAt: string | null
  lastAt: string | null
}

function emptySummary(): Summary {
  return {
    todayCount: 0,
    todaySum: 0,
    weekCount: 0,
    weekSum: 0,
    monthCount: 0,
    monthSum: 0,
    totalCount: 0,
    totalSum: 0,
    firstAt: null,
    lastAt: null,
  }
}

function mapSummary(raw: unknown): Summary {
  const o = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>
  const n = (v: unknown) => {
    const x = Number(v)
    return Number.isFinite(x) ? x : 0
  }
  return {
    todayCount: n(o.today_count),
    todaySum: n(o.today_sum),
    weekCount: n(o.week_count),
    weekSum: n(o.week_sum),
    monthCount: n(o.month_count),
    monthSum: n(o.month_sum),
    totalCount: n(o.total_count),
    totalSum: n(o.total_sum),
    firstAt: typeof o.first_at === 'string' ? o.first_at : null,
    lastAt: typeof o.last_at === 'string' ? o.last_at : null,
  }
}

/** GET /api/play/admin/ads — 광고 시청 보상(points) + AdMob 완료 이벤트 로그(play_ad_events). */
export async function GET(request: NextRequest) {
  const denied = requirePlayAdmin(request)
  if (denied) return denied
  if (!hasSupabaseServiceRole()) return adminJson({ error: 'SERVICE_ROLE_MISSING' }, 503)

  try {
    const admin = createSupabaseAdmin()

    // 1) points 광고 보상 집계 (오늘/이번 주/이번 달/전체)
    let pointsSummary = emptySummary()
    let pointsError: string | null = null
    const summaryRes = await admin.rpc('play_admin_points_summary', { p_types: AD_POINT_TYPES })
    if (summaryRes.error) {
      pointsError = summaryRes.error.message
      console.warn('[play/admin/ads] points summary rpc failed', summaryRes.error.message)
    } else {
      pointsSummary = mapSummary(summaryRes.data)
    }

    // 2) AdMob 보상형·전면 완료 이벤트 로그 (play_ad_events, 2026-12-27 부터 기록)
    let events = {
      total: 0,
      rewarded: 0,
      interstitial: 0,
      today: 0,
      firstAt: null as string | null,
      byPlacement: [] as { placement: string; adType: string; count: number }[],
      tableReady: true,
    }
    try {
      const { count: total, error: totalErr } = await admin
        .from('play_ad_events')
        .select('id', { count: 'exact', head: true })
      if (totalErr) throw new Error(totalErr.message)

      const kstTodayStart = new Date(`${new Date(Date.now() + 9 * 3600_000).toISOString().slice(0, 10)}T00:00:00+09:00`).toISOString()
      const [rewarded, interstitial, today, firstRow, recent] = await Promise.all([
        admin.from('play_ad_events').select('id', { count: 'exact', head: true }).eq('ad_type', 'rewarded'),
        admin.from('play_ad_events').select('id', { count: 'exact', head: true }).eq('ad_type', 'interstitial'),
        admin.from('play_ad_events').select('id', { count: 'exact', head: true }).gte('created_at', kstTodayStart),
        admin.from('play_ad_events').select('created_at').order('created_at', { ascending: true }).limit(1),
        admin.from('play_ad_events').select('placement, ad_type').order('created_at', { ascending: false }).limit(2000),
      ])

      const placementMap = new Map<string, { placement: string; adType: string; count: number }>()
      for (const row of (recent.data ?? []) as { placement?: string; ad_type?: string }[]) {
        const placement = String(row.placement ?? '') || '-'
        const adType = String(row.ad_type ?? '') || '-'
        const k = `${adType}:${placement}`
        const cur = placementMap.get(k) ?? { placement, adType, count: 0 }
        cur.count += 1
        placementMap.set(k, cur)
      }

      events = {
        total: total ?? 0,
        rewarded: rewarded.count ?? 0,
        interstitial: interstitial.count ?? 0,
        today: today.count ?? 0,
        firstAt: (firstRow.data?.[0] as { created_at?: string } | undefined)?.created_at ?? null,
        byPlacement: Array.from(placementMap.values()).sort((a, b) => b.count - a.count),
        tableReady: true,
      }
    } catch (err) {
      events.tableReady = false
      console.warn('[play/admin/ads] ad events read failed', err instanceof Error ? err.message : 'error')
    }

    return adminJson({
      generatedAt: new Date().toISOString(),
      pointTypes: AD_POINT_TYPES,
      pointsSummary,
      pointsError,
      events,
      note:
        '광고 보상(points)은 앱 전체(Play·Pi)의 광고 시청 보상 기록입니다. AdMob 완료 이벤트 로그는 이번 버전 배포 시점부터 새로 쌓이며, 그 이전 광고는 points 기록으로만 확인됩니다.',
    })
  } catch (err) {
    console.error('[play/admin/ads] error', err instanceof Error ? err.message : 'error')
    return adminJson({ error: 'Failed to load ads stats' }, 500)
  }
}
