import type { NextRequest } from 'next/server'
import { createSupabaseAdmin, hasSupabaseServiceRole } from '@/lib/supabase-admin'
import { adminJson, requirePlayAdmin } from '@/lib/play-admin-http'
import { PLAY_ALL_PRODUCTS } from '@/lib/play-billing'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

type PlayPurchaseRow = {
  id: string
  created_at: string
  nickname: string | null
  product_id: string
  product_kind: string | null
  order_key: string | null
  points_added: number | null
  premium_type: string | null
  status: string | null
}

type PiPaymentRow = {
  identifier: string
  nickname: string | null
  product_id: string | null
  kind: string | null
  amount: number | null
  status: string | null
  network: string | null
  created_at: string | null
  completed_at: string | null
}

function productPriceKrw(productId: string): number | null {
  const p = PLAY_ALL_PRODUCTS.find((x) => x.productId === productId)
  return p ? p.defaultPriceKrw : null
}

/** GET /api/play/admin/payments — Play 인앱 결제(play_purchases) + Pi 결제(pi_payments, 참고). */
export async function GET(request: NextRequest) {
  const denied = requirePlayAdmin(request)
  if (denied) return denied
  if (!hasSupabaseServiceRole()) return adminJson({ error: 'SERVICE_ROLE_MISSING' }, 503)

  try {
    const admin = createSupabaseAdmin()

    // 1) Play 인앱 결제 지급 기록 (play_purchases)
    let play = {
      tableReady: true,
      total: 0,
      totalKrw: 0,
      recent: [] as (PlayPurchaseRow & { priceKrw: number | null })[],
    }
    try {
      const { count, error } = await admin
        .from('play_purchases')
        .select('id', { count: 'exact', head: true })
      if (error) throw new Error(error.message)
      const { data, error: listErr } = await admin
        .from('play_purchases')
        .select('id, created_at, nickname, product_id, product_kind, order_key, points_added, premium_type, status')
        .order('created_at', { ascending: false })
        .limit(50)
      if (listErr) throw new Error(listErr.message)
      const rows = (data ?? []) as PlayPurchaseRow[]
      const recent = rows.map((r) => ({ ...r, priceKrw: productPriceKrw(r.product_id) }))
      // 금액 합계 — 전체 행이 50건 이하일 때만 정확히 계산(그 이상이면 최근 50건 합계로 안내).
      const totalKrw = recent.reduce((sum, r) => sum + (r.priceKrw ?? 0), 0)
      play = { tableReady: true, total: count ?? rows.length, totalKrw, recent }
    } catch (err) {
      play.tableReady = false
      console.warn('[play/admin/payments] play_purchases read failed', err instanceof Error ? err.message : 'error')
    }

    // 2) Pi 결제 (참고 — 본진 Pi Network 결제, pi_payments)
    let pi = {
      total: 0,
      approved: 0,
      approvedPi: 0,
      byKind: [] as { kind: string; count: number; pi: number }[],
      recent: [] as PiPaymentRow[],
    }
    try {
      const { data, error } = await admin
        .from('pi_payments')
        .select('identifier, nickname, product_id, kind, amount, status, network, created_at, completed_at')
        .order('created_at', { ascending: false })
        .limit(200)
      if (error) throw new Error(error.message)
      const rows = (data ?? []) as PiPaymentRow[]
      const kindMap = new Map<string, { kind: string; count: number; pi: number }>()
      let approved = 0
      let approvedPi = 0
      for (const r of rows) {
        const kind = String(r.kind ?? 'other')
        const amount = Number(r.amount) || 0
        const cur = kindMap.get(kind) ?? { kind, count: 0, pi: 0 }
        cur.count += 1
        if (String(r.status ?? '').toLowerCase() === 'approved') {
          approved += 1
          approvedPi += amount
          cur.pi += amount
        }
        kindMap.set(kind, cur)
      }
      pi = {
        total: rows.length,
        approved,
        approvedPi: Math.round(approvedPi * 1000) / 1000,
        byKind: Array.from(kindMap.values()).sort((a, b) => b.count - a.count),
        recent: rows.slice(0, 20),
      }
    } catch (err) {
      console.warn('[play/admin/payments] pi_payments read failed', err instanceof Error ? err.message : 'error')
    }

    return adminJson({
      generatedAt: new Date().toISOString(),
      play,
      pi,
      note:
        'Play 인앱 결제는 Google Play 영수증 검증(POST /api/play/billing/verify)을 통과해 지급된 기록만 쌓입니다. 금액(₩)은 Play Console 등록가 기준의 참고값입니다. Pi 결제는 Pi 본진(Pi Network) 결제 내역으로 참고용입니다.',
    })
  } catch (err) {
    console.error('[play/admin/payments] error', err instanceof Error ? err.message : 'error')
    return adminJson({ error: 'Failed to load payments' }, 500)
  }
}
