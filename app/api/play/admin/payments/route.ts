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
  txid: string | null
}

/** 실제 정산 완료로 인정하는 유일한 조합 — Pi 메인넷(Pi Network) + status 'completed'. */
const PI_MAINNET = 'Pi Network'
const PI_PAGE_SIZE = 1000
const PI_MAX_ROWS = 5000

function piNetworkOf(row: PiPaymentRow): string {
  return String(row.network ?? '').trim()
}

function piStatusOf(row: PiPaymentRow): string {
  return String(row.status ?? '').trim().toLowerCase()
}

/** 메인넷(Pi Network)에서 실제로 완료된 건만. 미완료·취소(approved/cancelled 등)와 테스트넷은 제외. */
function isMainnetCompleted(row: PiPaymentRow): boolean {
  return piNetworkOf(row) === PI_MAINNET && piStatusOf(row) === 'completed'
}

function completedTimeMs(row: PiPaymentRow): number {
  const t = Date.parse(String(row.completed_at ?? row.created_at ?? ''))
  return Number.isNaN(t) ? 0 : t
}

/**
 * pi_payments 전체 행을 1000행씩 끝까지 읽는다 (Supabase/PostgREST 기본 상한 1000행).
 * 200건에서 잘려 합계가 틀어지는 일이 없도록 identifier 기준 고정 정렬로 페이지네이션한다.
 */
async function loadAllPiPayments(
  admin: ReturnType<typeof createSupabaseAdmin>
): Promise<{ rows: PiPaymentRow[]; truncated: boolean }> {
  const rows: PiPaymentRow[] = []
  for (let from = 0; from < PI_MAX_ROWS; from += PI_PAGE_SIZE) {
    const { data, error } = await admin
      .from('pi_payments')
      .select('identifier, nickname, product_id, kind, amount, status, network, created_at, completed_at, txid')
      .order('identifier', { ascending: true })
      .range(from, from + PI_PAGE_SIZE - 1)
    if (error) throw new Error(error.message)
    const page = (data ?? []) as PiPaymentRow[]
    rows.push(...page)
    if (page.length < PI_PAGE_SIZE) return { rows, truncated: false }
  }
  return { rows, truncated: true }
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

    // 2) Pi 결제 — Pi 본진 메인넷(Pi Network)에서 실제 정산 완료(completed)된 건만 집계·표시.
    //    미완료·취소(approved/cancelled 등, txid 없음)와 테스트넷(Pi Testnet)은
    //    합계·목록에서 완전히 제외하고 건수만 참고로 분리 표기한다.
    let pi = {
      tableReady: true,
      total: 0,
      completed: 0,
      completedPi: 0,
      byKind: [] as { kind: string; count: number; pi: number }[],
      recent: [] as PiPaymentRow[],
      excluded: { mainnetIncomplete: 0, testnet: 0, other: 0 },
      truncated: false,
    }
    try {
      const { rows, truncated } = await loadAllPiPayments(admin)
      const completedRows = rows.filter(isMainnetCompleted).sort((a, b) => {
        const diff = completedTimeMs(b) - completedTimeMs(a)
        return diff !== 0 ? diff : String(b.created_at ?? '').localeCompare(String(a.created_at ?? ''))
      })
      const kindMap = new Map<string, { kind: string; count: number; pi: number }>()
      let completedPi = 0
      for (const r of completedRows) {
        const kind = String(r.kind ?? 'other')
        const amount = Number(r.amount) || 0
        const cur = kindMap.get(kind) ?? { kind, count: 0, pi: 0 }
        cur.count += 1
        cur.pi += amount
        completedPi += amount
        kindMap.set(kind, cur)
      }
      let mainnetIncomplete = 0
      let testnet = 0
      let other = 0
      for (const r of rows) {
        if (isMainnetCompleted(r)) continue
        const network = piNetworkOf(r)
        if (network === PI_MAINNET) mainnetIncomplete += 1
        else if (network === 'Pi Testnet') testnet += 1
        else other += 1
      }
      pi = {
        tableReady: true,
        total: rows.length,
        completed: completedRows.length,
        completedPi: Math.round(completedPi * 1000) / 1000,
        byKind: Array.from(kindMap.values())
          .map((k) => ({ ...k, pi: Math.round(k.pi * 1000) / 1000 }))
          .sort((a, b) => b.count - a.count),
        recent: completedRows.slice(0, 20),
        excluded: { mainnetIncomplete, testnet, other },
        truncated,
      }
    } catch (err) {
      pi.tableReady = false
      console.warn('[play/admin/payments] pi_payments read failed', err instanceof Error ? err.message : 'error')
    }

    return adminJson({
      generatedAt: new Date().toISOString(),
      play,
      pi,
      note:
        'Play 인앱 결제는 Google Play 영수증 검증(POST /api/play/billing/verify)을 통과해 지급된 기록만 쌓입니다. 금액(₩)은 Play Console 등록가 기준의 참고값입니다. Pi 결제는 Pi 본진 메인넷(Pi Network)에서 실제 정산 완료(completed)된 건만 집계·표시하며, 미완료·취소 건과 테스트넷(Pi Testnet)은 합계·목록에서 제외합니다.',
    })
  } catch (err) {
    console.error('[play/admin/payments] error', err instanceof Error ? err.message : 'error')
    return adminJson({ error: 'Failed to load payments' }, 500)
  }
}
