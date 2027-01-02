import { createSupabaseAdmin } from '@/lib/supabase-admin'

/**
 * APPWORKS 통합 현황(/admin/all) — 신내린 AI(dosa-ai.com) 서버 전용 집계.
 *
 * 같은 공유 Supabase(dblfdsxkedudptgisaid)에서 service_role 로 `sn_*` 테이블을 읽기만 한다.
 *  - sn_daily_stats     : KST 일별 방문(고유 기기) · 상담 응답 완료 · 도사님 비급 결과 조회
 *  - sn_ad_events       : AdMob 보상형 광고 완료 장부(위치 daily_bokchae 추가 질문 / bigeup_reward 비급)
 *  - sn_subscriptions   : 프리미엄 구독 상태(ACTIVE · IN_GRACE_PERIOD · ON_HOLD · PAUSED · CANCELED · EXPIRED)
 *  - sn_purchases       : 정밀 리포트 단건 구매(유효 / 환불·취소)
 *  - sn_report_grants   : 리포트 권한(단건 single / 구독 월 무료권 sub_credit)
 * 어떤 테이블이 없거나 조회가 실패해도 해당 섹션만 table_missing / error 로 떨어지고
 * /admin/all 전체가 500 으로 죽지 않는다. 개인정보(이름·생년월일·질문·IP)는 읽지도 내보내지도 않는다.
 */

type SupabaseAdmin = ReturnType<typeof createSupabaseAdmin>

export type SnBounds = { today: string; yesterday: string; weekStart: string; weekStart7: string; monthStart: string }

/** Asia/Seoul 기준 오늘/어제/이번 주(월요일 시작)/최근 7일 시작(오늘 포함)/이번 달 시작. */
export function snKstBounds(now: Date = new Date()): SnBounds {
  const kst = new Date(now.getTime() + 9 * 60 * 60 * 1000)
  const today = kst.toISOString().slice(0, 10)
  const day = kst.getUTCDay()
  const isoDow = day === 0 ? 7 : day
  const weekStart = new Date(kst.getTime() - (isoDow - 1) * 86400000).toISOString().slice(0, 10)
  const weekStart7 = new Date(kst.getTime() - 6 * 86400000).toISOString().slice(0, 10)
  const monthStart = `${today.slice(0, 7)}-01`
  const yesterday = new Date(kst.getTime() - 86400000).toISOString().slice(0, 10)
  return { today, yesterday, weekStart, weekStart7, monthStart }
}

/** ISO 타임스탬프 → KST 날짜(YYYY-MM-DD). */
export function snKstDayOf(iso: string | null | undefined): string {
  const t = Date.parse(String(iso ?? ''))
  if (!Number.isFinite(t)) return ''
  return new Date(t + 9 * 60 * 60 * 1000).toISOString().slice(0, 10)
}

function snCount(value: unknown): number {
  const n = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(n) && n > 0 ? Math.trunc(n) : 0
}

function snErr(err: unknown): string {
  return err instanceof Error ? err.message : 'unknown error'
}

function snMissing(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false
  if (error.code === 'PGRST205' || error.code === '42P01') return true
  const msg = error.message ?? ''
  return /does not exist|schema cache/i.test(msg) && /relation|table/i.test(msg)
}

export type SnSectionStatus = 'ok' | 'table_missing' | 'error'

export const SN_STATS_START_DEFAULT = '2027-01-02'
export const SN_MONTHLY_PRICE_KRW = 9900
export const SN_TEST_PAYMENT_NOTE = 'Play 테스트 결제 포함 가능'

export const SN_PRODUCT_PRICE_KRW: Record<string, number> = {
  report_yearly2027_3900: 3900,
  report_wealth_4900: 4900,
  report_compat_2900: 2900,
}

export const SN_PRODUCT_LABEL: Record<string, string> = {
  report_yearly2027_3900: '2027 한 해 총운',
  report_wealth_4900: '재물·이직 심층',
  report_compat_2900: '궁합 리포트',
}

const SN_PRODUCT_ORDER = ['report_yearly2027_3900', 'report_wealth_4900', 'report_compat_2900']

export const SN_SUB_STATES = ['ACTIVE', 'IN_GRACE_PERIOD', 'ON_HOLD', 'PAUSED', 'CANCELED', 'EXPIRED'] as const

/** 오빠 폰 전용 무료 VIP 행 — base_plan_id 'vip_admin' 또는 purchase_token 'vip_admin:…'. 유료 활성·매출 계산에서 제외. */
export const SN_VIP_PLAN_ID = 'vip_admin'

type SnSubRow = { purchase_token?: string | null; state?: string | null; base_plan_id?: string | null }

export function snIsVipRow(r: SnSubRow): boolean {
  const bp = String(r.base_plan_id ?? '').trim()
  const pt = String(r.purchase_token ?? '').trim()
  return bp === SN_VIP_PLAN_ID || pt.startsWith(`${SN_VIP_PLAN_ID}:`)
}

export const SN_AD_PLACEMENT_LABEL: Record<string, string> = {
  daily_bokchae: '추가 질문',
  bigeup_reward: '비급',
}

export type SnWindow = { visits: number; consults: number; bigeupViews: number }
export type SnTrendDay = { day: string; label: string; visits: number; consults: number; bigeupViews: number; ads: number }
export type SnAdRecent = {
  id: string
  at: string
  placement: string
  placementLabel: string
  adType: string
  platform: string
  rewardKey: string | null
}
export type SnPlacementStat = { placement: string; label: string; total: number; week: number; today: number }
export type SnStateCount = { state: string; count: number }
export type SnProductStat = { productId: string; label: string; priceKrw: number; valid: number; revoked: number; revenueKrw: number }
export type SnGrantWindow = { single: number; subCredit: number }

export type ShinaerinTab = {
  ok: true
  generatedAt: string
  today: string
  yesterday: string
  weekStart: string
  monthStart: string
  errors: string[]
  daily: {
    status: SnSectionStatus
    since: string | null
    today: SnWindow
    yesterday: SnWindow
    week: SnWindow
    month: SnWindow
    total: SnWindow
    last7: SnTrendDay[]
  }
  ads: {
    status: SnSectionStatus
    today: number
    yesterday: number
    week: number
    month: number
    total: number
    byPlacement: SnPlacementStat[]
    recent: SnAdRecent[]
  }
  subscriptions: {
    status: SnSectionStatus
    states: SnStateCount[]
    active: number
    total: number
    /** 무료 VIP 기기 수(base_plan_id vip_admin) — 유료 활성·매출 계산에서 제외 */
    vipCount: number
    priceKrw: number
    monthlyKrw: number
    note: string
  }
  purchases: {
    status: SnSectionStatus
    valid: number
    revoked: number
    byProduct: SnProductStat[]
    unknownValid: number
    revenueKrw: number
    note: string
  }
  grants: {
    status: SnSectionStatus
    today: SnGrantWindow
    week: SnGrantWindow
    month: SnGrantWindow
    total: SnGrantWindow
  }
}

const ZERO_WINDOW: SnWindow = { visits: 0, consults: 0, bigeupViews: 0 }
const ZERO_GRANT: SnGrantWindow = { single: 0, subCredit: 0 }

function addWindow(acc: SnWindow, row: { visits?: unknown; consults?: unknown; bigeup_views?: unknown }): void {
  acc.visits += snCount(row.visits)
  acc.consults += snCount(row.consults)
  acc.bigeupViews += snCount(row.bigeup_views)
}

type DailyRow = { day_kst: string | null; visits: number | null; consults: number | null; bigeup_views: number | null }

async function loadDaily(admin: SupabaseAdmin, b: SnBounds) {
  const { data, error } = await admin
    .from('sn_daily_stats')
    .select('day_kst, visits, consults, bigeup_views')
    .order('day_kst', { ascending: true })
    .limit(2000)

  if (error) {
    return {
      status: (snMissing(error) ? 'table_missing' : 'error') as SnSectionStatus,
      since: null as string | null,
      today: { ...ZERO_WINDOW },
      yesterday: { ...ZERO_WINDOW },
      week: { ...ZERO_WINDOW },
      month: { ...ZERO_WINDOW },
      total: { ...ZERO_WINDOW },
      last7: [] as SnTrendDay[],
      byDay: new Map<string, { visits: number; consults: number; bigeupViews: number }>(),
      error: snErr(error),
    }
  }

  const rows = (data ?? []) as DailyRow[]
  const byDay = new Map<string, { visits: number; consults: number; bigeupViews: number }>()
  const today = { ...ZERO_WINDOW }
  const yesterday = { ...ZERO_WINDOW }
  const week = { ...ZERO_WINDOW }
  const month = { ...ZERO_WINDOW }
  const total = { ...ZERO_WINDOW }
  let since: string | null = null

  for (const r of rows) {
    const day = String(r.day_kst ?? '').slice(0, 10)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) continue
    if (!since || day < since) since = day
    byDay.set(day, { visits: snCount(r.visits), consults: snCount(r.consults), bigeupViews: snCount(r.bigeup_views) })
    addWindow(total, r)
    if (day >= b.monthStart && day <= b.today) addWindow(month, r)
    if (day >= b.weekStart7 && day <= b.today) addWindow(week, r)
    if (day === b.today) addWindow(today, r)
    if (day === b.yesterday) addWindow(yesterday, r)
  }

  const last7: SnTrendDay[] = []
  const todayMs = Date.parse(`${b.today}T00:00:00Z`)
  for (let i = 6; i >= 0; i -= 1) {
    const day = new Date(todayMs - i * 86400000).toISOString().slice(0, 10)
    const d = byDay.get(day) ?? { visits: 0, consults: 0, bigeupViews: 0 }
    last7.push({
      day,
      label: day.slice(5).replace('-', '.'),
      visits: d.visits,
      consults: d.consults,
      bigeupViews: d.bigeupViews,
      ads: 0,
    })
  }

  return { status: 'ok' as SnSectionStatus, since, today, yesterday, week, month, total, last7, byDay, error: '' }
}

type AdEventRow = { event_id?: string | null; placement?: string | null; platform?: string | null; ad_type?: string | null; reward_key?: string | null; created_at?: string | null }

async function loadAds(admin: SupabaseAdmin, b: SnBounds) {
  const fromDay = b.monthStart < b.weekStart7 ? b.monthStart : b.weekStart7
  const fromIso = `${fromDay}T00:00:00+09:00`

  const [recentRes, winRes, totalRes, dailyRes, bigeupRes] = await Promise.all([
    admin
      .from('sn_ad_events')
      .select('event_id, placement, platform, ad_type, reward_key, created_at')
      .order('created_at', { ascending: false })
      .limit(15),
    admin.from('sn_ad_events').select('placement, created_at').gte('created_at', fromIso).limit(5000),
    admin.from('sn_ad_events').select('event_id', { count: 'exact', head: true }),
    admin.from('sn_ad_events').select('event_id', { count: 'exact', head: true }).eq('placement', 'daily_bokchae'),
    admin.from('sn_ad_events').select('event_id', { count: 'exact', head: true }).eq('placement', 'bigeup_reward'),
  ])

  const firstErr = recentRes.error ?? winRes.error ?? totalRes.error ?? dailyRes.error ?? bigeupRes.error
  if (firstErr) {
    return {
      status: (snMissing(firstErr) ? 'table_missing' : 'error') as SnSectionStatus,
      today: 0,
      yesterday: 0,
      week: 0,
      month: 0,
      total: 0,
      byPlacement: [] as SnPlacementStat[],
      recent: [] as SnAdRecent[],
      dayCounts: {} as Record<string, number>,
      error: snErr(firstErr),
    }
  }

  let today = 0
  let yesterday = 0
  let week = 0
  let month = 0
  const placementAcc = new Map<string, { total: number; week: number; today: number }>()
  for (const key of ['daily_bokchae', 'bigeup_reward']) placementAcc.set(key, { total: 0, week: 0, today: 0 })
  const dayCounts: Record<string, number> = {}

  for (const r of (winRes.data ?? []) as AdEventRow[]) {
    const day = snKstDayOf(r.created_at)
    if (!day) continue
    const placement = String(r.placement ?? 'other')
    const acc = placementAcc.get(placement) ?? { total: 0, week: 0, today: 0 }
    placementAcc.set(placement, acc)
    if (day === b.today) {
      today += 1
      acc.today += 1
      dayCounts[day] = (dayCounts[day] ?? 0) + 1
    }
    if (day === b.yesterday) yesterday += 1
    if (day >= b.weekStart7 && day <= b.today) {
      week += 1
      acc.week += 1
      if (day !== b.today) dayCounts[day] = (dayCounts[day] ?? 0) + 1
    }
    if (day >= b.monthStart && day <= b.today) month += 1
  }

  const total = snCount(totalRes.count)
  const totalDaily = snCount(dailyRes.count)
  const totalBigeup = snCount(bigeupRes.count)

  const byPlacement: SnPlacementStat[] = []
  for (const [placement, acc] of placementAcc.entries()) {
    const totalFor =
      placement === 'daily_bokchae' ? totalDaily : placement === 'bigeup_reward' ? totalBigeup : acc.total
    byPlacement.push({
      placement,
      label: SN_AD_PLACEMENT_LABEL[placement] ?? placement,
      total: totalFor,
      week: acc.week,
      today: acc.today,
    })
  }
  byPlacement.sort((x, y) => y.total - x.total)

  const recent: SnAdRecent[] = ((recentRes.data ?? []) as AdEventRow[]).map((r, i) => {
    const placement = String(r.placement ?? '')
    return {
      id: String(r.event_id ?? `${r.created_at ?? ''}-${i}`),
      at: String(r.created_at ?? ''),
      placement,
      placementLabel: SN_AD_PLACEMENT_LABEL[placement] ?? placement ?? '-',
      adType: String(r.ad_type ?? 'rewarded'),
      platform: String(r.platform ?? '-'),
      rewardKey: r.reward_key ? String(r.reward_key) : null,
    }
  })

  return {
    status: 'ok' as SnSectionStatus,
    today,
    yesterday,
    week,
    month,
    total,
    byPlacement,
    recent,
    dayCounts,
    error: '',
  }
}

async function loadSubscriptions(admin: SupabaseAdmin) {
  const { data, error } = await admin.from('sn_subscriptions').select('purchase_token, state, base_plan_id').limit(1000)
  if (error) {
    return {
      status: (snMissing(error) ? 'table_missing' : 'error') as SnSectionStatus,
      states: [] as SnStateCount[],
      active: 0,
      total: 0,
      vipCount: 0,
      priceKrw: SN_MONTHLY_PRICE_KRW,
      monthlyKrw: 0,
      note: SN_TEST_PAYMENT_NOTE,
      error: snErr(error),
    }
  }
  const rows = (data ?? []) as SnSubRow[]
  const counts = new Map<string, number>()
  for (const s of SN_SUB_STATES) counts.set(s, 0)
  let vipCount = 0
  let paidTotal = 0
  for (const r of rows) {
    // 무료 VIP 행은 유료 구독 상태·활성 수·매출 어디에도 넣지 않고 vipCount 로만 센다.
    if (snIsVipRow(r)) {
      vipCount += 1
      continue
    }
    paidTotal += 1
    const state = String(r.state ?? '').trim().toUpperCase() || 'UNKNOWN'
    counts.set(state, (counts.get(state) ?? 0) + 1)
  }
  const states: SnStateCount[] = Array.from(counts.entries()).map(([state, count]) => ({ state, count }))
  const active = (counts.get('ACTIVE') ?? 0) + (counts.get('IN_GRACE_PERIOD') ?? 0)
  return {
    status: 'ok' as SnSectionStatus,
    states,
    active,
    total: paidTotal,
    vipCount,
    priceKrw: SN_MONTHLY_PRICE_KRW,
    monthlyKrw: active * SN_MONTHLY_PRICE_KRW,
    note: SN_TEST_PAYMENT_NOTE,
    error: '',
  }
}

async function loadPurchases(admin: SupabaseAdmin) {
  const { data, error } = await admin.from('sn_purchases').select('purchase_token, product_id, report_slug, revoked_at, granted_at').limit(1000)
  if (error) {
    return {
      status: (snMissing(error) ? 'table_missing' : 'error') as SnSectionStatus,
      valid: 0,
      revoked: 0,
      byProduct: [] as SnProductStat[],
      unknownValid: 0,
      revenueKrw: 0,
      note: SN_TEST_PAYMENT_NOTE,
      error: snErr(error),
    }
  }
  const rows = (data ?? []) as { product_id?: string | null; revoked_at?: string | null }[]
  let valid = 0
  let revoked = 0
  let unknownValid = 0
  let revenueKrw = 0
  const acc = new Map<string, { valid: number; revoked: number }>()
  for (const pid of SN_PRODUCT_ORDER) acc.set(pid, { valid: 0, revoked: 0 })

  for (const r of rows) {
    const pid = String(r.product_id ?? '').trim() || 'unknown'
    const isRevoked = Boolean(r.revoked_at)
    const cur = acc.get(pid) ?? { valid: 0, revoked: 0 }
    acc.set(pid, cur)
    if (isRevoked) {
      revoked += 1
      cur.revoked += 1
      continue
    }
    valid += 1
    cur.valid += 1
    const price = SN_PRODUCT_PRICE_KRW[pid] ?? 0
    if (price > 0) revenueKrw += price
    else unknownValid += 1
  }

  const byProduct: SnProductStat[] = Array.from(acc.entries()).map(([productId, c]) => {
    const priceKrw = SN_PRODUCT_PRICE_KRW[productId] ?? 0
    return {
      productId,
      label: SN_PRODUCT_LABEL[productId] ?? productId,
      priceKrw,
      valid: c.valid,
      revoked: c.revoked,
      revenueKrw: c.valid * priceKrw,
    }
  })
  byProduct.sort((a, b) => {
    const ai = SN_PRODUCT_ORDER.indexOf(a.productId)
    const bi = SN_PRODUCT_ORDER.indexOf(b.productId)
    if (ai !== -1 && bi !== -1) return ai - bi
    if (ai !== -1) return -1
    if (bi !== -1) return 1
    return b.revenueKrw - a.revenueKrw
  })

  return {
    status: 'ok' as SnSectionStatus,
    valid,
    revoked,
    byProduct,
    unknownValid,
    revenueKrw,
    note: SN_TEST_PAYMENT_NOTE,
    error: '',
  }
}

async function loadGrants(admin: SupabaseAdmin, b: SnBounds) {
  const fromDay = b.monthStart < b.weekStart7 ? b.monthStart : b.weekStart7
  const fromIso = `${fromDay}T00:00:00+09:00`

  const [winRes, totalRes, singleRes] = await Promise.all([
    admin.from('sn_report_grants').select('source, created_at').gte('created_at', fromIso).limit(5000),
    admin.from('sn_report_grants').select('id', { count: 'exact', head: true }),
    admin.from('sn_report_grants').select('id', { count: 'exact', head: true }).eq('source', 'single'),
  ])
  const firstErr = winRes.error ?? totalRes.error ?? singleRes.error
  if (firstErr) {
    return {
      status: (snMissing(firstErr) ? 'table_missing' : 'error') as SnSectionStatus,
      today: { ...ZERO_GRANT },
      week: { ...ZERO_GRANT },
      month: { ...ZERO_GRANT },
      total: { ...ZERO_GRANT },
      error: snErr(firstErr),
    }
  }

  const today = { ...ZERO_GRANT }
  const week = { ...ZERO_GRANT }
  const month = { ...ZERO_GRANT }
  for (const r of (winRes.data ?? []) as { source?: string | null; created_at?: string | null }[]) {
    const day = snKstDayOf(r.created_at)
    if (!day || day > b.today) continue
    const key: keyof SnGrantWindow = r.source === 'single' ? 'single' : 'subCredit'
    if (day === b.today) today[key] += 1
    if (day >= b.weekStart7) week[key] += 1
    if (day >= b.monthStart) month[key] += 1
  }
  const totalSingle = snCount(singleRes.count)
  const totalAll = snCount(totalRes.count)
  const total = { single: totalSingle, subCredit: Math.max(0, totalAll - totalSingle) }

  return { status: 'ok' as SnSectionStatus, today, week, month, total, error: '' }
}

/* --------------------------------- 탭 전체 --------------------------------- */

export async function loadShinaerinTab(): Promise<ShinaerinTab> {
  const b = snKstBounds()
  const admin = createSupabaseAdmin()
  const generatedAt = new Date().toISOString()

  const [dailyRes, adsRes, subsRes, purchasesRes, grantsRes] = await Promise.allSettled([
    loadDaily(admin, b),
    loadAds(admin, b),
    loadSubscriptions(admin),
    loadPurchases(admin),
    loadGrants(admin, b),
  ])

  const errors: string[] = []

  const daily = dailyRes.status === 'fulfilled' ? dailyRes.value : null
  const ads = adsRes.status === 'fulfilled' ? adsRes.value : null
  const subs = subsRes.status === 'fulfilled' ? subsRes.value : null
  const purchases = purchasesRes.status === 'fulfilled' ? purchasesRes.value : null
  const grants = grantsRes.status === 'fulfilled' ? grantsRes.value : null

  if (dailyRes.status === 'rejected') errors.push(`shinaerin_daily: ${snErr(dailyRes.reason)}`)
  else if (daily?.status === 'error') errors.push(`shinaerin_daily: ${daily.error}`)
  if (adsRes.status === 'rejected') errors.push(`shinaerin_ads: ${snErr(adsRes.reason)}`)
  else if (ads?.status === 'error') errors.push(`shinaerin_ads: ${ads.error}`)
  if (subsRes.status === 'rejected') errors.push(`shinaerin_subscriptions: ${snErr(subsRes.reason)}`)
  else if (subs?.status === 'error') errors.push(`shinaerin_subscriptions: ${subs.error}`)
  if (purchasesRes.status === 'rejected') errors.push(`shinaerin_purchases: ${snErr(purchasesRes.reason)}`)
  else if (purchases?.status === 'error') errors.push(`shinaerin_purchases: ${purchases.error}`)
  if (grantsRes.status === 'rejected') errors.push(`shinaerin_grants: ${snErr(grantsRes.reason)}`)
  else if (grants?.status === 'error') errors.push(`shinaerin_grants: ${grants.error}`)

  // 최근 7일 표의 광고 완료 수 채우기
  const last7 = (daily?.last7 ?? []).map((d) => ({ ...d, ads: snCount(ads?.dayCounts?.[d.day] ?? 0) }))

  return {
    ok: true,
    generatedAt,
    today: b.today,
    yesterday: b.yesterday,
    weekStart: b.weekStart7,
    monthStart: b.monthStart,
    errors,
    daily: {
      status: daily?.status ?? ('error' as SnSectionStatus),
      since: daily?.since ?? null,
      today: daily?.today ?? { ...ZERO_WINDOW },
      yesterday: daily?.yesterday ?? { ...ZERO_WINDOW },
      week: daily?.week ?? { ...ZERO_WINDOW },
      month: daily?.month ?? { ...ZERO_WINDOW },
      total: daily?.total ?? { ...ZERO_WINDOW },
      last7,
    },
    ads: {
      status: ads?.status ?? ('error' as SnSectionStatus),
      today: ads?.today ?? 0,
      yesterday: ads?.yesterday ?? 0,
      week: ads?.week ?? 0,
      month: ads?.month ?? 0,
      total: ads?.total ?? 0,
      byPlacement: ads?.byPlacement ?? [],
      recent: ads?.recent ?? [],
    },
    subscriptions: {
      status: subs?.status ?? ('error' as SnSectionStatus),
      states: subs?.states ?? [],
      active: subs?.active ?? 0,
      total: subs?.total ?? 0,
      vipCount: subs?.vipCount ?? 0,
      priceKrw: SN_MONTHLY_PRICE_KRW,
      monthlyKrw: subs?.monthlyKrw ?? 0,
      note: SN_TEST_PAYMENT_NOTE,
    },
    purchases: {
      status: purchases?.status ?? ('error' as SnSectionStatus),
      valid: purchases?.valid ?? 0,
      revoked: purchases?.revoked ?? 0,
      byProduct: purchases?.byProduct ?? [],
      unknownValid: purchases?.unknownValid ?? 0,
      revenueKrw: purchases?.revenueKrw ?? 0,
      note: SN_TEST_PAYMENT_NOTE,
    },
    grants: {
      status: grants?.status ?? ('error' as SnSectionStatus),
      today: grants?.today ?? { ...ZERO_GRANT },
      week: grants?.week ?? { ...ZERO_GRANT },
      month: grants?.month ?? { ...ZERO_GRANT },
      total: grants?.total ?? { ...ZERO_GRANT },
    },
  }
}

/* ------------------------------- 요약 탭용 집계 ------------------------------ */

export type ShinaerinSummary = {
  status: 'ok' | 'error'
  daily: number
  weekly: number
  total: number
  consultsToday: number
  bigeupToday: number
  adsTotal: number
  /** 유료 활성 구독 수(ACTIVE + IN_GRACE_PERIOD, vip_admin 제외) */
  premiumActive: number
  /** 무료 VIP 기기 수(base_plan_id vip_admin) */
  vipCount: number
  singleReports: number
  monthlyKrw: number
}

/** 요약 탭 카드·상단 히어로용 — 가볍게 4개 조회만. 실패해도 status:'error' 수치 0 으로만 돌려준다. */
export async function loadShinaerinSummary(admin: SupabaseAdmin, bounds: { today: string }): Promise<ShinaerinSummary> {
  const todayMs = Date.parse(`${bounds.today}T00:00:00Z`)
  const weekStart7 = new Date(todayMs - 6 * 86400000).toISOString().slice(0, 10)
  const empty: ShinaerinSummary = {
    status: 'error',
    daily: 0,
    weekly: 0,
    total: 0,
    consultsToday: 0,
    bigeupToday: 0,
    adsTotal: 0,
    premiumActive: 0,
    vipCount: 0,
    singleReports: 0,
    monthlyKrw: 0,
  }

  const [dailyRes, adsRes, subsRes, purchasesRes] = await Promise.allSettled([
    admin.from('sn_daily_stats').select('day_kst, visits, consults, bigeup_views').order('day_kst', { ascending: true }).limit(2000),
    admin.from('sn_ad_events').select('event_id', { count: 'exact', head: true }),
    admin.from('sn_subscriptions').select('state, base_plan_id, purchase_token').limit(1000),
    admin.from('sn_purchases').select('revoked_at').limit(1000),
  ])

  if (dailyRes.status !== 'fulfilled' || dailyRes.value.error) return empty

  let daily = 0
  let weekly = 0
  let total = 0
  let consultsToday = 0
  let bigeupToday = 0
  for (const r of (dailyRes.value.data ?? []) as DailyRow[]) {
    const day = String(r.day_kst ?? '').slice(0, 10)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) continue
    const v = snCount(r.visits)
    total += v
    if (day >= weekStart7 && day <= bounds.today) weekly += v
    if (day === bounds.today) {
      daily += v
      consultsToday += snCount(r.consults)
      bigeupToday += snCount(r.bigeup_views)
    }
  }

  let adsTotal = 0
  if (adsRes.status === 'fulfilled' && !adsRes.value.error) adsTotal = snCount(adsRes.value.count)

  let premiumActive = 0
  let vipCount = 0
  if (subsRes.status === 'fulfilled' && !subsRes.value.error) {
    for (const r of (subsRes.value.data ?? []) as SnSubRow[]) {
      if (snIsVipRow(r)) {
        vipCount += 1
        continue
      }
      const st = String(r.state ?? '').trim().toUpperCase()
      if (st === 'ACTIVE' || st === 'IN_GRACE_PERIOD') premiumActive += 1
    }
  }

  let singleReports = 0
  if (purchasesRes.status === 'fulfilled' && !purchasesRes.value.error) {
    for (const r of (purchasesRes.value.data ?? []) as { revoked_at?: string | null }[]) {
      if (!r.revoked_at) singleReports += 1
    }
  }

  return {
    status: 'ok',
    daily,
    weekly,
    total,
    consultsToday,
    bigeupToday,
    adsTotal,
    premiumActive,
    vipCount,
    singleReports,
    monthlyKrw: premiumActive * SN_MONTHLY_PRICE_KRW,
  }
}
