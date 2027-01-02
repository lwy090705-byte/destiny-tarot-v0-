import { createSupabaseAdmin } from '@/lib/supabase-admin'
import { loadShinaerinSummary } from '@/lib/unified-admin-shinaerin'

/**
 * APPWORKS 통합 현황 — 서버 전용 데이터 집계.
 *
 * 모든 수치는 Supabase(service role)에서 실제로 읽은 값만 돌려준다.
 *  - 운명과 타로(www.destiny-tarot.kr): get_shared_visit_stats + pi_payments(메인넷 completed 필터)
 *  - Global Robot Hub: gr_get_stats + gr_pi_payments
 *  - 햄찌팡!: hp_daily_stats + hp_totals (일자 키는 KST — 2026-12-30부터. 그 이전 행은 UTC 기준 그대로)
 *             + hp_pi_payments (완료 Pi 결제 장부 · 2026-12-31 연동)
 *  - 신내린 AI: 공유 Supabase sn_* 장부(2027-01-02 연동) — sn_daily_stats 방문·상담·비급,
 *             sn_ad_events 보상형 광고 완료, sn_subscriptions 구독, sn_purchases 단건 리포트
 *             (원화 결제라 아래 Pi 완료 결제 합계에는 섞지 않는다)
 */

type SupabaseAdmin = ReturnType<typeof createSupabaseAdmin>

export type KstBounds = {
  today: string
  weekStart: string
  monthStart: string
  yesterday: string
}

/** Asia/Seoul 기준 오늘/이번 주(월요일 시작)/이번 달/어제. */
export function kstBounds(now: Date = new Date()): KstBounds {
  const kst = new Date(now.getTime() + 9 * 60 * 60 * 1000)
  const today = kst.toISOString().slice(0, 10)
  const day = kst.getUTCDay() // 0=Sun
  const isoDow = day === 0 ? 7 : day
  const weekStart = new Date(kst.getTime() - (isoDow - 1) * 86400000).toISOString().slice(0, 10)
  const monthStart = `${today.slice(0, 7)}-01`
  const yesterday = new Date(kst.getTime() - 86400000).toISOString().slice(0, 10)
  return { today, weekStart, monthStart, yesterday }
}

export function toCount(value: unknown): number {
  const n = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(n) && n > 0 ? Math.trunc(n) : 0
}

export function toPi(value: unknown): number {
  const n = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(n) && n > 0 ? Math.round(n * 1_000_000) / 1_000_000 : 0
}

export function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null
}

export function errMsg(err: unknown): string {
  return err instanceof Error ? err.message : 'unknown error'
}

export function isMissingRelationError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false
  if (error.code === 'PGRST205' || error.code === '42P01') return true
  const msg = error.message ?? ''
  return /does not exist|schema cache/i.test(msg) && /relation|table|gr_pi_payments/i.test(msg)
}

/* --------------------------------- 운명과 타로 -------------------------------- */

type TarotVisits = { daily: number; weekly: number; monthly: number; total: number; today: string }

async function loadTarotVisits(admin: SupabaseAdmin, bounds: KstBounds): Promise<TarotVisits> {
  const { data, error } = await admin.rpc('get_shared_visit_stats', {
    p_today: bounds.today,
    p_week_start: bounds.weekStart,
    p_month_start: bounds.monthStart,
  })
  if (error) throw new Error(error.message)
  const row = asRecord(Array.isArray(data) ? data[0] : data) ?? {}
  return {
    daily: toCount(row.daily),
    weekly: toCount(row.weekly),
    monthly: toCount(row.monthly),
    total: toCount(row.total),
    today: typeof row.today === 'string' ? row.today : bounds.today,
  }
}

type TarotPaymentRow = {
  identifier: string
  nickname: string | null
  product_id: string | null
  kind: string | null
  amount: number | string | null
  status: string | null
  network: string | null
  created_at: string | null
  completed_at: string | null
  txid: string | null
}

/** 실제 정산 완료로 인정하는 유일한 조합 — Play 판 /admin 과 같은 기준(Pi Network + completed). */
function isTarotMainnetCompleted(row: TarotPaymentRow): boolean {
  return String(row.network ?? '').trim() === 'Pi Network' && String(row.status ?? '').trim().toLowerCase() === 'completed'
}

function completedMs(row: { completed_at?: string | null; created_at?: string | null }): number {
  const t = Date.parse(String(row.completed_at ?? row.created_at ?? ''))
  return Number.isNaN(t) ? 0 : t
}

async function loadTarotPayments(admin: SupabaseAdmin) {
  // PostgREST 응답 상한(1000행) — identifier 고정 정렬로 끝까지 읽는다(Play 판 /admin 과 동일).
  const PAGE = 1000
  const MAX = 5000
  const rows: TarotPaymentRow[] = []
  let truncated = false
  for (let from = 0; from < MAX; from += PAGE) {
    const { data, error } = await admin
      .from('pi_payments')
      .select('identifier, nickname, product_id, kind, amount, status, network, created_at, completed_at, txid')
      .order('identifier', { ascending: true })
      .range(from, from + PAGE - 1)
    if (error) throw new Error(error.message)
    const page = (data ?? []) as TarotPaymentRow[]
    rows.push(...page)
    if (page.length < PAGE) break
    if (from + PAGE >= MAX) truncated = true
  }

  const completed = rows
    .filter(isTarotMainnetCompleted)
    .sort((a, b) => {
      const diff = completedMs(b) - completedMs(a)
      return diff !== 0 ? diff : String(b.created_at ?? '').localeCompare(String(a.created_at ?? ''))
    })

  let totalPi = 0
  const byKind = new Map<string, { kind: string; count: number; pi: number }>()
  for (const r of completed) {
    const amount = toPi(r.amount)
    totalPi = toPi(totalPi + amount)
    const kind = String(r.kind ?? 'other')
    const cur = byKind.get(kind) ?? { kind, count: 0, pi: 0 }
    cur.count += 1
    cur.pi = toPi(cur.pi + amount)
    byKind.set(kind, cur)
  }

  return {
    count: completed.length,
    totalPi: toPi(totalPi),
    byKind: Array.from(byKind.values()).sort((a, b) => b.count - a.count),
    recent: completed.slice(0, 12),
    truncated,
  }
}

/* ------------------------------ Global Robot Hub ----------------------------- */

export type RobotDayPoint = { date: string; uv: number; pv: number }

export type RobotVisits = {
  daily: number
  weekly: number
  monthly: number
  total: number
  pvToday: number
  pvTotal: number
  today: string
  bySource: Record<string, { daily: number; weekly: number; monthly: number; total: number }>
  /** 오늘 포함 최근 14일 [{date, uv, pv}] — gr_get_stats.last14 */
  last14: RobotDayPoint[]
}

export async function loadRobotVisits(admin: SupabaseAdmin, bounds: KstBounds): Promise<RobotVisits> {
  const { data, error } = await admin.rpc('gr_get_stats', { p_today: bounds.today })
  if (error) throw new Error(error.message)
  const row = asRecord(Array.isArray(data) ? data[0] : data) ?? {}
  const rawBySource = asRecord(row.bySource) ?? {}
  const bySource: RobotVisits['bySource'] = {}
  for (const key of ['pi_mainnet', 'pi_testnet', 'pi_browser', 'web']) {
    const s = asRecord(rawBySource[key]) ?? {}
    bySource[key] = {
      daily: toCount(s.daily),
      weekly: toCount(s.weekly),
      monthly: toCount(s.monthly),
      total: toCount(s.total),
    }
  }
  const rawSeries = Array.isArray(row.last14) ? row.last14 : []
  const last14: RobotDayPoint[] = rawSeries
    .map((item) => {
      const r = asRecord(item) ?? {}
      return {
        date: typeof r.date === 'string' ? r.date.slice(0, 10) : '',
        uv: toCount(r.uv),
        pv: toCount(r.pv),
      }
    })
    .filter((p) => p.date)

  return {
    daily: toCount(row.daily),
    weekly: toCount(row.weekly),
    monthly: toCount(row.monthly),
    total: toCount(row.total),
    pvToday: toCount(row.pv_today),
    pvTotal: toCount(row.pv_total),
    today: typeof row.today === 'string' ? row.today : bounds.today,
    bySource,
    last14,
  }
}

type RobotPaymentRow = {
  payment_id: string
  network: string
  host: string | null
  txid: string | null
  amount: number | string | null
  product_id: string
  memo: string | null
  pi_uid: string | null
  pi_created_at: string | null
  completed_at: string | null
  already_completed: boolean | null
}

export async function loadRobotPayments(admin: SupabaseAdmin, bounds: KstBounds, recentLimit: number = 12) {
  const { data, error } = await admin
    .from('gr_pi_payments')
    .select('payment_id, network, host, txid, amount, product_id, memo, pi_uid, pi_created_at, completed_at, already_completed')
    .order('completed_at', { ascending: false })
    .limit(1000)

  if (error) {
    if (isMissingRelationError(error)) {
      return { tableReady: false as const }
    }
    throw new Error(error.message)
  }

  const rows = (data ?? []) as RobotPaymentRow[]
  const dayStart = Date.parse(`${bounds.today}T00:00:00+09:00`)
  const dayEnd = dayStart + 86400000

  const mainnet = { count: 0, totalPi: 0 }
  const testnet = { count: 0, totalPi: 0 }
  const today = { count: 0, totalPi: 0 }
  const byProduct = new Map<string, { productId: string; count: number; totalPi: number }>()
  for (const r of rows) {
    const amount = toPi(r.amount)
    const net = String(r.network ?? '').toLowerCase()
    if (net === 'mainnet') {
      mainnet.count += 1
      mainnet.totalPi = toPi(mainnet.totalPi + amount)
    } else if (net === 'testnet') {
      testnet.count += 1
      testnet.totalPi = toPi(testnet.totalPi + amount)
    } else {
      continue
    }
    const t = Date.parse(String(r.completed_at ?? ''))
    if (Number.isFinite(t) && t >= dayStart && t < dayEnd) {
      today.count += 1
      today.totalPi = toPi(today.totalPi + amount)
    }
    const cur = byProduct.get(r.product_id) ?? { productId: r.product_id, count: 0, totalPi: 0 }
    cur.count += 1
    cur.totalPi = toPi(cur.totalPi + amount)
    byProduct.set(r.product_id, cur)
  }

  // 앱 결제 기록 도입(2026-12-29 20:xx KST) 전에 지갑으로 들어온 것이 확인된 결제.
  // Pi Platform API 에 결제 목록 조회가 없어 payment_id 를 확인할 수 없으므로 DB·합계에는 넣지 않고
  // 안내 배지로만 보여 준다. 같은 시각대의 실제 기록이 생기면 배지를 자동으로 숨긴다.
  const UNRECORDED_WINDOW = [Date.parse('2026-12-28T15:00:00Z'), Date.parse('2026-12-28T15:40:00Z')] // 00:00~00:40 KST
  const hasRecordNearWindow = rows.some((r) => {
    const t = Date.parse(String(r.completed_at ?? r.pi_created_at ?? ''))
    return Number.isFinite(t) && t >= UNRECORDED_WINDOW[0] && t <= UNRECORDED_WINDOW[1]
  })
  const unrecorded = hasRecordNearWindow
    ? []
    : [
        {
          at: '2026-12-29T00:21:14+09:00',
          atLabel: '2026-12-29 00:21:14 KST',
          amount: 2,
          productId: 'premium_pass_2pi',
          label: '프리미엄 패스 (2π)',
          memo: 'Global Robot Hub 프리미엄 패스 (2 Pi)',
          network: 'mainnet',
          sender: 'GD6AI…MRYWL',
          note: '앱 결제 기록 도입 전 결제 · Pi API 로 payment_id 조회 불가 → DB 미기록(합계 제외)',
        },
      ]

  return {
    tableReady: true as const,
    mainnet,
    testnet,
    today,
    byProduct: Array.from(byProduct.values()).sort((a, b) => b.count - a.count),
    recent: rows.slice(0, recentLimit),
    unrecorded,
  }
}

/* ---------------------------------- 햄찌팡! ---------------------------------- */

type HamjjipangStats = {
  dayBasis: 'KST'
  kstSince: string
  today: string
  todayVisitors: number
  todayPlays: number
  weekVisitors: number
  totalVisitors: number
  totalPlays: number
  last7: { day: string; visitors: number; plays: number }[]
}

async function loadHamjjipangStats(admin: SupabaseAdmin): Promise<HamjjipangStats> {
  const todayKst = kstBounds().today
  const todayMs = Date.parse(`${todayKst}T00:00:00Z`)
  const since = new Date(todayMs - 29 * 86400000).toISOString().slice(0, 10)
  const [dailyRes, totalsRes] = await Promise.all([
    admin.from('hp_daily_stats').select('day, visitors, plays').gte('day', since).lte('day', todayKst).order('day', { ascending: false }).limit(40),
    admin.from('hp_totals').select('id, visitors, plays').eq('id', 1).maybeSingle(),
  ])
  if (dailyRes.error) throw new Error(dailyRes.error.message)
  if (totalsRes.error) throw new Error(totalsRes.error.message)

  const rows = (dailyRes.data ?? []) as { day: string | null; visitors: number | null; plays: number | null }[]
  const byDay = new Map<string, { visitors: number; plays: number }>()
  for (const r of rows) {
    const day = String(r.day ?? '').slice(0, 10)
    if (!day) continue
    byDay.set(day, { visitors: toCount(r.visitors), plays: toCount(r.plays) })
  }

  const last7: HamjjipangStats['last7'] = []
  let weekVisitors = 0
  for (let i = 0; i < 7; i += 1) {
    const day = new Date(todayMs - i * 86400000).toISOString().slice(0, 10)
    const v = byDay.get(day) ?? { visitors: 0, plays: 0 }
    weekVisitors += v.visitors
    last7.push({ day, visitors: v.visitors, plays: v.plays })
  }
  const todayRow = byDay.get(todayKst) ?? { visitors: 0, plays: 0 }
  const totals = asRecord(totalsRes.data) ?? {}

  return {
    dayBasis: 'KST',
    kstSince: '2026-12-30',
    today: todayKst,
    todayVisitors: todayRow.visitors,
    todayPlays: todayRow.plays,
    weekVisitors,
    totalVisitors: toCount(totals.visitors),
    totalPlays: toCount(totals.plays),
    last7,
  }
}

/* --------------------------------- 햄찌팡! · Pi 완료 결제 -------------------------------- */

export type HamPaymentRow = {
  payment_id: string
  network: string
  host: string | null
  txid: string | null
  amount: number | string | null
  product_id: string | null
  memo: string | null
  pi_uid: string | null
  username: string | null
  metadata: Record<string, unknown> | null
  completed_at: string | null
  already_completed: boolean | null
}

export const HAM_PRODUCT_LABEL: Record<string, string> = {
  acorn_topup: '도토리 충전',
}

export function hamProductIdOf(row: HamPaymentRow): string {
  const direct = typeof row.product_id === 'string' ? row.product_id.trim() : ''
  if (direct) return direct
  const meta = asRecord(row.metadata)
  const kind = meta && typeof meta.kind === 'string' ? meta.kind.trim() : ''
  return kind || 'unknown'
}

export async function loadHamPayments(admin: SupabaseAdmin, bounds: KstBounds, recentLimit: number = 12) {
  const { data, error } = await admin
    .from('hp_pi_payments')
    .select('payment_id, network, host, txid, amount, product_id, memo, pi_uid, username, metadata, completed_at, already_completed')
    .order('completed_at', { ascending: false })
    .limit(1000)

  if (error) {
    if (isMissingRelationError(error)) {
      return { tableReady: false as const }
    }
    throw new Error(error.message)
  }

  const rows = (data ?? []) as HamPaymentRow[]
  const dayStart = Date.parse(`${bounds.today}T00:00:00+09:00`)
  const dayEnd = dayStart + 86400000

  const mainnet = { count: 0, totalPi: 0 }
  const testnet = { count: 0, totalPi: 0 }
  const today = { count: 0, totalPi: 0 }
  const byProduct = new Map<string, { productId: string; count: number; totalPi: number }>()
  for (const r of rows) {
    const amount = toPi(r.amount)
    const net = String(r.network ?? '').toLowerCase()
    if (net === 'mainnet') {
      mainnet.count += 1
      mainnet.totalPi = toPi(mainnet.totalPi + amount)
    } else if (net === 'testnet') {
      testnet.count += 1
      testnet.totalPi = toPi(testnet.totalPi + amount)
    } else {
      continue
    }
    const t = Date.parse(String(r.completed_at ?? ''))
    if (Number.isFinite(t) && t >= dayStart && t < dayEnd) {
      today.count += 1
      today.totalPi = toPi(today.totalPi + amount)
    }
    const pid = hamProductIdOf(r)
    const cur = byProduct.get(pid) ?? { productId: pid, count: 0, totalPi: 0 }
    cur.count += 1
    cur.totalPi = toPi(cur.totalPi + amount)
    byProduct.set(pid, cur)
  }

  return {
    tableReady: true as const,
    mainnet,
    testnet,
    today,
    byProduct: Array.from(byProduct.values()).sort((a, b) => b.count - a.count),
    recent: rows.slice(0, recentLimit),
  }
}

/* --------------------------------- 통합 응답 --------------------------------- */

export type UnifiedRecentPayment = {
  app: 'tarot' | 'robot' | 'hamjjipang'
  appName: string
  amount: number
  productId: string
  label: string
  detail: string
  network: 'mainnet' | 'testnet'
  at: string
  txid: string | null
}

export const TAROT_KIND_LABEL: Record<string, string> = {
  donation: '후원',
  points: '포인트 충전',
  premium: '프리미엄 이용권',
}

export const ROBOT_PRODUCT_LABEL: Record<string, string> = {
  premium_pass_2pi: '프리미엄 패스',
  supporter_1pi: '후원',
  custom_report_05pi: '맞춤 추천 리포트',
}

export async function loadUnifiedAdminData() {
  const bounds = kstBounds()
  const admin = createSupabaseAdmin()
  const generatedAt = new Date().toISOString()

  const [tarotVisitsRes, tarotPaymentsRes, robotVisitsRes, robotPaymentsRes, hamRes, hamPaymentsRes, shinaerinRes] = await Promise.allSettled([
    loadTarotVisits(admin, bounds),
    loadTarotPayments(admin),
    loadRobotVisits(admin, bounds),
    loadRobotPayments(admin, bounds),
    loadHamjjipangStats(admin),
    loadHamPayments(admin, bounds),
    loadShinaerinSummary(admin, bounds),
  ])

  const tarotVisits = tarotVisitsRes.status === 'fulfilled' ? tarotVisitsRes.value : null
  const tarotPayments = tarotPaymentsRes.status === 'fulfilled' ? tarotPaymentsRes.value : null
  const robotVisits = robotVisitsRes.status === 'fulfilled' ? robotVisitsRes.value : null
  const robotPayments = robotPaymentsRes.status === 'fulfilled' ? robotPaymentsRes.value : null
  const ham = hamRes.status === 'fulfilled' ? hamRes.value : null
  const hamPayments = hamPaymentsRes.status === 'fulfilled' ? hamPaymentsRes.value : null
  const shinaerin = shinaerinRes.status === 'fulfilled' ? shinaerinRes.value : null

  const errors: string[] = []
  if (tarotVisitsRes.status === 'rejected') errors.push(`tarot_visits: ${errMsg(tarotVisitsRes.reason)}`)
  if (tarotPaymentsRes.status === 'rejected') errors.push(`tarot_payments: ${errMsg(tarotPaymentsRes.reason)}`)
  if (robotVisitsRes.status === 'rejected') errors.push(`robot_visits: ${errMsg(robotVisitsRes.reason)}`)
  if (robotPaymentsRes.status === 'rejected') errors.push(`robot_payments: ${errMsg(robotPaymentsRes.reason)}`)
  if (hamRes.status === 'rejected') errors.push(`hamjjipang_visits: ${errMsg(hamRes.reason)}`)
  if (hamPaymentsRes.status === 'rejected') errors.push(`hamjjipang_payments: ${errMsg(hamPaymentsRes.reason)}`)
  if (shinaerinRes.status === 'rejected') errors.push(`shinaerin_visits: ${errMsg(shinaerinRes.reason)}`)
  else if (shinaerin && shinaerin.status !== 'ok') errors.push('shinaerin_visits: sn_daily_stats 조회 실패')

  const tarotCompletedCount = tarotPayments?.count ?? 0
  const tarotCompletedPi = tarotPayments?.totalPi ?? 0
  const robotMainnetCount = robotPayments?.tableReady ? robotPayments.mainnet.count : 0
  const robotMainnetPi = robotPayments?.tableReady ? robotPayments.mainnet.totalPi : 0
  const robotTestnetCount = robotPayments?.tableReady ? robotPayments.testnet.count : 0
  const robotTestnetPi = robotPayments?.tableReady ? robotPayments.testnet.totalPi : 0
  const hamMainnetCount = hamPayments?.tableReady ? hamPayments.mainnet.count : 0
  const hamMainnetPi = hamPayments?.tableReady ? hamPayments.mainnet.totalPi : 0
  const hamTestnetCount = hamPayments?.tableReady ? hamPayments.testnet.count : 0
  const hamTestnetPi = hamPayments?.tableReady ? hamPayments.testnet.totalPi : 0

  const shinaerinOk = Boolean(shinaerin && shinaerin.status === 'ok')
  const todayVisitsTotal =
    (tarotVisits?.daily ?? 0) + (robotVisits?.daily ?? 0) + (ham?.todayVisitors ?? 0) + (shinaerinOk ? shinaerin!.daily : 0)
  const todayVisitsLinkedApps =
    (tarotVisits ? 1 : 0) + (robotVisits ? 1 : 0) + (ham ? 1 : 0) + (shinaerinOk ? 1 : 0)

  const recent: UnifiedRecentPayment[] = []
  for (const row of tarotPayments?.recent ?? []) {
    const kind = String(row.kind ?? 'other')
    recent.push({
      app: 'tarot',
      appName: '운명과 타로',
      amount: toPi(row.amount),
      productId: String(row.product_id ?? kind),
      label: TAROT_KIND_LABEL[kind] ?? kind,
      detail: row.nickname ? String(row.nickname) : String(row.product_id ?? ''),
      network: 'mainnet',
      at: String(row.completed_at ?? row.created_at ?? ''),
      txid: row.txid ?? null,
    })
  }
  for (const row of robotPayments?.recent ?? []) {
    recent.push({
      app: 'robot',
      appName: 'Global Robot Hub',
      amount: toPi(row.amount),
      productId: row.product_id,
      label: ROBOT_PRODUCT_LABEL[row.product_id] ?? row.product_id,
      detail: row.memo ?? ROBOT_PRODUCT_LABEL[row.product_id] ?? row.product_id,
      network: String(row.network ?? '').toLowerCase() === 'testnet' ? 'testnet' : 'mainnet',
      at: String(row.completed_at ?? row.pi_created_at ?? ''),
      txid: row.txid ?? null,
    })
  }
  for (const row of hamPayments?.tableReady ? hamPayments.recent : []) {
    const pid = hamProductIdOf(row)
    recent.push({
      app: 'hamjjipang',
      appName: '햄찌팡!',
      amount: toPi(row.amount),
      productId: pid,
      label: HAM_PRODUCT_LABEL[pid] ?? pid,
      detail: row.memo ?? HAM_PRODUCT_LABEL[pid] ?? pid,
      network: String(row.network ?? '').toLowerCase() === 'testnet' ? 'testnet' : 'mainnet',
      at: String(row.completed_at ?? ''),
      txid: row.txid ?? null,
    })
  }
  recent.sort((a, b) => Date.parse(b.at || '') - Date.parse(a.at || ''))
  const recentPayments = recent.slice(0, 12)

  return {
    ok: true as const,
    generatedAt,
    todayKst: bounds.today,
    errors,
    summary: {
      todayVisitsTotal,
      todayVisitsLinkedApps,
      todayBasisNote: '운명과 타로·로봇·햄찌팡·신내린 모두 KST 기준 (햄찌팡은 2026-12-30부터 · 이전 행은 UTC 집계분 그대로 · 신내린은 2027-01-02부터 방문·상담·비급 집계)',
      completedPayments: {
        count: tarotCompletedCount + robotMainnetCount + hamMainnetCount,
        totalPi: toPi(tarotCompletedPi + robotMainnetPi + hamMainnetPi),
        note: 'Pi 메인넷 완료 결제만(타로 + 로봇 + 햄찌팡 기록분).',
        byApp: {
          tarot: { count: tarotCompletedCount, totalPi: tarotCompletedPi },
          robot: { count: robotMainnetCount, totalPi: robotMainnetPi },
          hamjjipang: { count: hamMainnetCount, totalPi: hamMainnetPi },
        },
      },
    },
    apps: {
      tarot: {
        id: 'tarot',
        name: '운명과 타로',
        domain: 'www.destiny-tarot.kr',
        accent: '#c084fc',
        visits: tarotVisits
          ? { status: 'ok' as const, basis: 'KST', ...tarotVisits }
          : { status: 'error' as const, basis: 'KST' },
        payments: tarotPayments
          ? {
              status: 'ok' as const,
              count: tarotPayments.count,
              totalPi: tarotPayments.totalPi,
              byKind: tarotPayments.byKind,
              recent: tarotPayments.recent.slice(0, 5).map((r) => ({
                id: r.identifier,
                amount: toPi(r.amount),
                kind: String(r.kind ?? 'other'),
                label: TAROT_KIND_LABEL[String(r.kind ?? 'other')] ?? String(r.kind ?? ''),
                detail: r.nickname ?? String(r.product_id ?? ''),
                at: String(r.completed_at ?? r.created_at ?? ''),
              })),
              truncated: tarotPayments.truncated,
            }
          : { status: 'error' as const },
      },
      robot: {
        id: 'robot',
        name: 'Global Robot Hub',
        domain: 'global-robot-hub-pi.vercel.app',
        accent: '#38bdf8',
        visits: robotVisits
          ? { status: 'ok' as const, basis: 'KST', ...robotVisits }
          : { status: 'error' as const, basis: 'KST' },
        payments: robotPayments
          ? robotPayments.tableReady
            ? {
                status: 'ok' as const,
                mainnet: robotPayments.mainnet,
                testnet: robotPayments.testnet,
                today: robotPayments.today,
                byProduct: robotPayments.byProduct,
                recent: robotPayments.recent.slice(0, 5).map((r) => ({
                  id: r.payment_id,
                  amount: toPi(r.amount),
                  productId: r.product_id,
                  label: ROBOT_PRODUCT_LABEL[r.product_id] ?? r.product_id,
                  detail: r.memo ?? r.product_id,
                  network: String(r.network ?? '').toLowerCase() === 'testnet' ? 'testnet' : 'mainnet',
                  at: String(r.completed_at ?? r.pi_created_at ?? ''),
                })),
                unrecorded: robotPayments.unrecorded,
              }
            : { status: 'table_missing' as const, unrecorded: robotPayments.unrecorded }
          : { status: 'error' as const },
      },
      hamjjipang: {
        id: 'hamjjipang',
        name: '햄찌팡!',
        domain: 'www.hamspang.com',
        accent: '#fb923c',
        visits: ham ? { status: 'ok' as const, ...ham } : { status: 'error' as const },
        payments: hamPayments
          ? hamPayments.tableReady
            ? {
                status: 'ok' as const,
                mainnet: hamPayments.mainnet,
                testnet: hamPayments.testnet,
                today: hamPayments.today,
                byProduct: hamPayments.byProduct.map((x) => ({
                  productId: x.productId,
                  label: HAM_PRODUCT_LABEL[x.productId] ?? x.productId,
                  count: x.count,
                  totalPi: x.totalPi,
                })),
                recent: hamPayments.recent.slice(0, 5).map((r) => {
                  const pid = hamProductIdOf(r)
                  return {
                    id: r.payment_id,
                    amount: toPi(r.amount),
                    productId: pid,
                    label: HAM_PRODUCT_LABEL[pid] ?? pid,
                    detail: r.memo ?? HAM_PRODUCT_LABEL[pid] ?? pid,
                    network: String(r.network ?? '').toLowerCase() === 'testnet' ? ('testnet' as const) : ('mainnet' as const),
                    at: String(r.completed_at ?? ''),
                    txid: r.txid ?? null,
                  }
                }),
              }
            : { status: 'table_missing' as const }
          : { status: 'error' as const },
      },
      shinaerin: {
        id: 'shinaerin',
        name: '신내린 AI',
        domain: 'dosa-ai.com',
        accent: '#f87171',
        visits: shinaerinOk
          ? {
              status: 'ok' as const,
              basis: 'KST' as const,
              daily: shinaerin!.daily,
              weekly: shinaerin!.weekly,
              total: shinaerin!.total,
              consultsToday: shinaerin!.consultsToday,
              bigeupToday: shinaerin!.bigeupToday,
              adsTotal: shinaerin!.adsTotal,
              premiumActive: shinaerin!.premiumActive,
              vipCount: shinaerin!.vipCount,
              singleReports: shinaerin!.singleReports,
              monthlyKrw: shinaerin!.monthlyKrw,
              since: '2027-01-02',
            }
          : { status: 'error' as const, basis: 'KST' as const, since: '2027-01-02' },
      },
    },
    recentPayments,
    robotTestnet: { count: robotTestnetCount, totalPi: robotTestnetPi },
    hamTestnet: { count: hamTestnetCount, totalPi: hamTestnetPi },
  }
}

export type UnifiedAdminData = Awaited<ReturnType<typeof loadUnifiedAdminData>>
