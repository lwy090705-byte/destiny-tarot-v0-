import { createSupabaseAdmin } from '@/lib/supabase-admin'
import {
  HAM_PRODUCT_LABEL,
  ROBOT_PRODUCT_LABEL,
  TAROT_KIND_LABEL,
  asRecord,
  errMsg,
  hamProductIdOf,
  isMissingRelationError,
  kstBounds,
  loadHamPayments,
  loadRobotPayments,
  loadRobotVisits,
  toCount,
  toPi,
  type RobotDayPoint,
  type RobotVisits,
} from '@/lib/unified-admin-data'
import { countryFlag, countryNameKo, languageNameKo } from '@/lib/visit-geo'

/**
 * /admin/all 탭 4개(요약·타로·로봇·햄찌팡)용 서버 전용 상세 집계.
 *
 *  · 타로 탭: Play 판 `/admin`(feat/playstore-no-pi) 의 API 로직·DB 컬럼·기준을 그대로 옮긴다.
 *      - 방문: visit_logs(get_shared_visit_stats) + visit_source_logs(6개 채널 · 14일 · 국가/언어)
 *      - 광고·결제: points 광고 보상(play_admin_points_summary) · play_ad_events · pi_payments(메인넷 completed)
 *      - 커뮤니티: community_posts / community_comments 숨김·해제(Play /admin 숨김과 같은 컬럼·RPC)
 *      - 포인트 지급: profiles 조회(닉네임·Pi username·추천 코드·ID) + points 원장 + master_grant 지급
 *  · 로봇 탭: gr_get_stats(last14 포함) + gr_pi_payments(최근 30건)
 *  · 햄찌팡 탭: hp_daily_stats(최근 31일 · KST, 2026-12-30부터) + hp_totals
 *      + hp_pi_payments(완료 Pi 결제 · 최근 30건 · 메인넷/테스트넷 구분)
 *      + hp_play_purchases(Play 인앱결제 · 최근 30건) · hp_play_ad_events(Play 보상형 광고 완료 · 최근 20건)
 *      (2026-12-29 이전 행은 UTC 날짜로 적립된 기존 집계분 그대로)
 *
 * service_role 키 등 비밀값은 절대 응답에 넣지 않는다. 모든 함수는 서버 라우트에서만 호출한다.
 */

type SupabaseAdmin = ReturnType<typeof createSupabaseAdmin>

/* ============================================================================
 * 타로 · 방문 (Play /admin/overview 와 같은 기준 · 같은 응답 모양)
 * ========================================================================== */

type TarotSourceWindow = {
  daily: number
  yesterday: number
  weekly: number
  monthly: number
  total: number
}
type WindowKey = keyof TarotSourceWindow

const VISIT_MAIN_SOURCES = ['play', '7161', '2286', 'web'] as const
const VISIT_DETAIL_SOURCES = ['2286_popup', '2286_direct'] as const
const VISIT_ALL_SOURCES = [...VISIT_MAIN_SOURCES, ...VISIT_DETAIL_SOURCES] as const
type VisitSourceKey = (typeof VISIT_ALL_SOURCES)[number]

type SourceLogRow = {
  visit_date: string
  visitor_key: string
  source: string
  country: string | null
  lang: string | null
}

const PAGE_SIZE = 1000
const PAGE_CONCURRENCY = 5
const SERIES_DAYS = 14
const TOP_N = 10

function emptyWindowSets(): Record<WindowKey, Set<string>> {
  return {
    daily: new Set(),
    yesterday: new Set(),
    weekly: new Set(),
    monthly: new Set(),
    total: new Set(),
  }
}

function addToWindows(
  sets: Record<WindowKey, Set<string>>,
  key: string,
  visitDate: string,
  b: ReturnType<typeof kstBounds>
) {
  sets.total.add(key)
  if (visitDate >= b.monthStart && visitDate <= b.today) sets.monthly.add(key)
  if (visitDate >= b.weekStart && visitDate <= b.today) sets.weekly.add(key)
  if (visitDate === b.today) sets.daily.add(key)
  if (visitDate === b.yesterday) sets.yesterday.add(key)
}

function toWindowStats(sets: Record<WindowKey, Set<string>>): TarotSourceWindow {
  return {
    daily: sets.daily.size,
    yesterday: sets.yesterday.size,
    weekly: sets.weekly.size,
    monthly: sets.monthly.size,
    total: sets.total.size,
  }
}

/** visit_logs 에서 하루(KST) 고유 방문자 수 (get_shared_visit_stats 와 같은 방문자 키 규칙). */
async function countVisitLogsDay(admin: SupabaseAdmin, ymd: string): Promise<number> {
  const keys = new Set<string>()
  let from = 0
  for (;;) {
    const pages = await Promise.all(
      Array.from({ length: PAGE_CONCURRENCY }, (_, i) => {
        const start = from + i * PAGE_SIZE
        return admin
          .from('visit_logs')
          .select('user_code, nickname')
          .eq('visit_date', ymd)
          .order('id', { ascending: true })
          .range(start, start + PAGE_SIZE - 1)
      })
    )
    let reachedEnd = false
    for (const page of pages) {
      if (page.error) throw new Error(page.error.message)
      const data = (page.data ?? []) as { user_code: string | null; nickname: string | null }[]
      for (const row of data) {
        const code = String(row.user_code ?? '').trim()
        const nick = String(row.nickname ?? '').trim()
        if (code) keys.add(`code:${code.toUpperCase()}`)
        else if (nick) keys.add(`nick:${nick.toLowerCase()}`)
      }
      if (data.length < PAGE_SIZE) reachedEnd = true
    }
    if (reachedEnd) break
    from += PAGE_CONCURRENCY * PAGE_SIZE
  }
  return keys.size
}

function shiftYmd(ymd: string, days: number): string {
  const d = new Date(`${ymd}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

function pctOf(count: number, total: number): number {
  if (!Number.isFinite(total) || total <= 0) return 0
  return Math.round((count / total) * 1000) / 10
}

async function fetchAllSourceRows(admin: SupabaseAdmin): Promise<SourceLogRow[]> {
  const rows: SourceLogRow[] = []
  let from = 0
  for (;;) {
    const pages = await Promise.all(
      Array.from({ length: PAGE_CONCURRENCY }, (_, i) => {
        const start = from + i * PAGE_SIZE
        return admin
          .from('visit_source_logs')
          .select('visit_date, visitor_key, source, country, lang')
          .order('visit_date', { ascending: true })
          .order('id', { ascending: true })
          .range(start, start + PAGE_SIZE - 1)
      })
    )
    let reachedEnd = false
    for (const page of pages) {
      if (page.error) throw new Error(page.error.message)
      const data = (page.data ?? []) as SourceLogRow[]
      rows.push(...data)
      if (data.length < PAGE_SIZE) reachedEnd = true
    }
    if (reachedEnd) break
    from += PAGE_CONCURRENCY * PAGE_SIZE
  }
  return rows
}

type GeoRow = { key: string; name: string; flag: string; count: number; pct: number }

function buildGeo(
  rows: SourceLogRow[],
  pick: (row: SourceLogRow) => string | null,
  label: (key: string) => { name: string; flag: string },
  unknownName: string
): { total: number; rows: GeoRow[] } {
  const known = new Map<string, Set<string>>()
  const unknown = new Set<string>()
  const all = new Set<string>()
  for (const row of rows) {
    const key = String(row.visitor_key ?? '').trim()
    if (!key) continue
    all.add(key)
    const raw = pick(row)
    if (!raw) {
      unknown.add(key)
      continue
    }
    let set = known.get(raw)
    if (!set) {
      set = new Set()
      known.set(raw, set)
    }
    set.add(key)
  }
  const total = all.size
  const entries = Array.from(known.entries())
    .map(([key, set]) => ({ key, count: set.size }))
    .sort((a, b) => b.count - a.count || a.key.localeCompare(b.key))
  const top = entries.slice(0, TOP_N)
  const rest = entries.slice(TOP_N)
  const out: GeoRow[] = top.map((e) => {
    const l = label(e.key)
    return { key: e.key, name: l.name, flag: l.flag, count: e.count, pct: pctOf(e.count, total) }
  })
  if (rest.length > 0) {
    const union = new Set<string>()
    for (const e of rest) {
      for (const k of known.get(e.key) ?? []) union.add(k)
    }
    out.push({ key: 'OTHER', name: '기타', flag: '', count: union.size, pct: pctOf(union.size, total) })
  }
  if (unknown.size > 0) {
    out.push({ key: 'UNKNOWN', name: unknownName, flag: '', count: unknown.size, pct: pctOf(unknown.size, total) })
  }
  return { total, rows: out }
}

function baseLang(tag: string): string {
  return tag.trim().toLowerCase().split('-')[0] ?? ''
}

export type TarotVisitsTab = {
  ok: true
  generatedAt: string
  today: string
  yesterday: string
  weekStart: string
  monthStart: string
  visitLogs: { daily: number; yesterday: number; weekly: number; monthly: number; total: number }
  bySource: Record<VisitSourceKey, TarotSourceWindow>
  series: { date: string; total: number; play: number; '7161': number; '2286': number; web: number }[]
  seriesDays: number
  countries: { total: number; rows: GeoRow[] }
  languages: { total: number; rows: GeoRow[] }
  firstPlayDate: string | null
  sourceTableError: string | null
  note: string
}

export async function loadTarotVisitsTab(): Promise<TarotVisitsTab> {
  const admin = createSupabaseAdmin()
  const bounds = kstBounds()

  // 1) visit_logs 전체 방문자 수 — 사이트 공용 RPC (Play /admin/overview 와 같은 호출)
  const statsRes = await admin.rpc('get_shared_visit_stats', {
    p_today: bounds.today,
    p_week_start: bounds.weekStart,
    p_month_start: bounds.monthStart,
  })
  let visitLogs = { daily: 0, yesterday: 0, weekly: 0, monthly: 0, total: 0 }
  if (!statsRes.error && statsRes.data) {
    const row = asRecord(Array.isArray(statsRes.data) ? statsRes.data[0] : statsRes.data) ?? {}
    visitLogs = {
      daily: toCount(row.daily),
      yesterday: 0,
      weekly: toCount(row.weekly),
      monthly: toCount(row.monthly),
      total: toCount(row.total),
    }
  } else if (statsRes.error) {
    console.warn('[admin/all/tarot/visits] visit stats rpc failed', statsRes.error.message)
  }

  // 1-b) 전일(KST) 고유 방문자 — visit_logs 를 같은 키 규칙으로 직접 센다.
  try {
    visitLogs.yesterday = await countVisitLogsDay(admin, bounds.yesterday)
  } catch (err) {
    console.warn('[admin/all/tarot/visits] yesterday count failed', errMsg(err))
  }

  // 2) visit_source_logs 전체 행 → 채널별 · 14일 추이 · 국가/언어
  let rows: SourceLogRow[] = []
  let sourceTableError: string | null = null
  try {
    rows = await fetchAllSourceRows(admin)
  } catch (err) {
    sourceTableError = errMsg(err)
    console.warn('[admin/all/tarot/visits] source rows failed', sourceTableError)
  }

  const bySourceSets = {} as Record<VisitSourceKey, Record<WindowKey, Set<string>>>
  for (const s of VISIT_ALL_SOURCES) bySourceSets[s] = emptyWindowSets()

  const seriesStart = shiftYmd(bounds.today, -(SERIES_DAYS - 1))
  const seriesDates: string[] = []
  for (let i = 0; i < SERIES_DAYS; i += 1) seriesDates.push(shiftYmd(seriesStart, i))
  const seriesIndex = new Map(seriesDates.map((d, i) => [d, i]))
  const seriesSets = seriesDates.map(() => ({
    total: new Set<string>(),
    play: new Set<string>(),
    '7161': new Set<string>(),
    '2286': new Set<string>(),
    web: new Set<string>(),
  }))

  const geoRows: SourceLogRow[] = []
  let firstPlayDate: string | null = null

  for (const row of rows) {
    const visitDate = String(row.visit_date ?? '').slice(0, 10)
    const key = String(row.visitor_key ?? '').trim()
    const source = String(row.source ?? '') as VisitSourceKey
    if (!key) continue
    if ((VISIT_ALL_SOURCES as readonly string[]).includes(source)) {
      addToWindows(bySourceSets[source], key, visitDate, bounds)
    }
    if (source === 'play' && (!firstPlayDate || visitDate < firstPlayDate)) firstPlayDate = visitDate
    if ((VISIT_MAIN_SOURCES as readonly string[]).includes(source)) {
      geoRows.push(row)
      const idx = seriesIndex.get(visitDate)
      if (idx != null) {
        seriesSets[idx].total.add(key)
        if (source === 'play') seriesSets[idx].play.add(key)
        if (source === '7161') seriesSets[idx]['7161'].add(key)
        if (source === '2286') seriesSets[idx]['2286'].add(key)
        if (source === 'web') seriesSets[idx].web.add(key)
      }
    }
  }

  const bySource = {} as Record<VisitSourceKey, TarotSourceWindow>
  for (const s of VISIT_ALL_SOURCES) bySource[s] = toWindowStats(bySourceSets[s])

  const series = seriesDates.map((date, i) => ({
    date,
    total: seriesSets[i].total.size,
    play: seriesSets[i].play.size,
    '7161': seriesSets[i]['7161'].size,
    '2286': seriesSets[i]['2286'].size,
    web: seriesSets[i].web.size,
  }))

  const countries = buildGeo(
    geoRows,
    (r) => (r.country ? String(r.country).trim().toUpperCase() : null),
    (code) => ({ name: countryNameKo(code), flag: countryFlag(code) }),
    '알 수 없음'
  )
  const languages = buildGeo(
    geoRows,
    (r) => (r.lang ? baseLang(String(r.lang)) || null : null),
    (base) => ({ name: languageNameKo(base), flag: '' }),
    '알 수 없음'
  )

  return {
    ok: true,
    generatedAt: new Date().toISOString(),
    today: bounds.today,
    yesterday: bounds.yesterday,
    weekStart: bounds.weekStart,
    monthStart: bounds.monthStart,
    visitLogs,
    bySource,
    series,
    seriesDays: SERIES_DAYS,
    countries,
    languages,
    firstPlayDate,
    sourceTableError,
    note:
      '채널별(play/7161/2286/web) 수치는 visit_source_logs 기준이며, play 채널은 이번 업데이트 이후부터 기록됩니다. play 이전 방문은 visit_logs 합계에만 포함됩니다.',
  }
}

/* ============================================================================
 * 타로 · 광고·결제 (광고 보상 포인트 · 유형별 · AdMob 이벤트 · Pi 완료 결제)
 * ========================================================================== */

/** 광고 보상으로 기록되는 points.point_type — Play /admin/ads 와 같은 값. */
export const AD_POINT_TYPES = ['ad_reward', 'ad_shop'] as const

/** 유형별 요약에 조회할 point_type 목록 (앱·서버 코드에서 실제로 쓰는 값 전부). */
const POINT_TYPE_LIST = [
  'ad_reward',
  'ad_shop',
  'attendance',
  'signup_bonus',
  'reward',
  'spend',
  'fortune_daily',
  'fortune_tarot',
  'fortune_myungli',
  'fortune_compatibility',
  'fortune_mbti',
  'fortune_mbti_feature',
  'fortune_mbti_premium',
  'fortune_zodiac',
  'fortune_past_life',
  'fortune_palm',
  'fortune_face',
  'fortune_auspicious',
  'fortune_newyear',
  'talisman_purchase',
  'referral_bonus',
  'referral_reward',
  'achievement_reward',
  'purchase',
  'donation',
  'master_grant',
  'mainnet_migration_100p',
] as const

export const POINT_TYPE_LABEL: Record<string, string> = {
  ad_reward: '광고 보상(팝업·룰렛)',
  ad_shop: '광고 보상(포인트 상점)',
  attendance: '출석 체크',
  signup_bonus: '신규 가입 보너스',
  reward: '보상',
  spend: '사용',
  fortune_daily: '오늘의 운세',
  fortune_tarot: '타로',
  fortune_myungli: '명리',
  fortune_compatibility: '궁합',
  fortune_mbti: 'MBTI',
  fortune_mbti_feature: 'MBTI 기능',
  fortune_mbti_premium: 'MBTI 프리미엄',
  fortune_zodiac: '별자리',
  fortune_past_life: '전생',
  fortune_palm: '손금',
  fortune_face: '관상',
  fortune_auspicious: '길일',
  fortune_newyear: '신년운세',
  talisman_purchase: '부적',
  referral_bonus: '추천인 입력 보너스',
  referral_reward: '추천인 보상',
  achievement_reward: '업적 보상',
  purchase: 'Pi 포인트 충전',
  donation: 'Pi 후원',
  master_grant: '운영자 지급',
  mainnet_migration_100p: '메인넷 이동 보너스',
}

type PointsSummary = {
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

function emptyPointsSummary(): PointsSummary {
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

function mapPointsSummary(raw: unknown): PointsSummary {
  const o = asRecord(raw) ?? {}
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

export type TarotPointTypeRow = {
  type: string
  label: string
  todayCount: number
  todaySum: number
  weekCount: number
  weekSum: number
  monthCount: number
  monthSum: number
  totalCount: number
  totalSum: number
}

export type TarotAdsTab = {
  ok: true
  generatedAt: string
  pointTypes: string[]
  pointsSummary: PointsSummary
  pointsError: string | null
  byType: TarotPointTypeRow[]
  byTypeError: string | null
  events: {
    total: number
    rewarded: number
    interstitial: number
    today: number
    firstAt: string | null
    byPlacement: { placement: string; adType: string; count: number }[]
    tableReady: boolean
  }
  note: string
}

async function runPool<T, R>(items: readonly T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const results: R[] = new Array(items.length)
  let next = 0
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    for (;;) {
      const idx = next
      next += 1
      if (idx >= items.length) return
      results[idx] = await fn(items[idx])
    }
  })
  await Promise.all(workers)
  return results
}

export async function loadTarotAdsTab(): Promise<TarotAdsTab> {
  const admin = createSupabaseAdmin()

  // 1) 광고 보상 요약 — Play /admin/ads 와 같은 RPC · 같은 유형(ad_reward / ad_shop)
  let pointsSummary = emptyPointsSummary()
  let pointsError: string | null = null
  const summaryRes = await admin.rpc('play_admin_points_summary', { p_types: [...AD_POINT_TYPES] })
  if (summaryRes.error) {
    pointsError = summaryRes.error.message
    console.warn('[admin/all/tarot/ads] points summary rpc failed', summaryRes.error.message)
  } else {
    pointsSummary = mapPointsSummary(summaryRes.data)
  }

  // 2) 유형별 요약 — 같은 RPC 를 point_type 별로 호출 (오늘/이번 주/이번 달/누적)
  let byType: TarotPointTypeRow[] = []
  let byTypeError: string | null = null
  try {
    const perType = await runPool(POINT_TYPE_LIST, 6, async (type) => {
      const res = await admin.rpc('play_admin_points_summary', { p_types: [type] })
      if (res.error) throw new Error(res.error.message)
      return { type, s: mapPointsSummary(res.data) }
    })
    byType = perType
      .filter((x) => x.s.totalCount > 0)
      .map((x) => ({
        type: x.type,
        label: POINT_TYPE_LABEL[x.type] ?? x.type,
        todayCount: x.s.todayCount,
        todaySum: x.s.todaySum,
        weekCount: x.s.weekCount,
        weekSum: x.s.weekSum,
        monthCount: x.s.monthCount,
        monthSum: x.s.monthSum,
        totalCount: x.s.totalCount,
        totalSum: x.s.totalSum,
      }))
      .sort((a, b) => b.totalCount - a.totalCount)
  } catch (err) {
    byTypeError = errMsg(err)
    console.warn('[admin/all/tarot/ads] by-type summary failed', byTypeError)
  }

  // 3) AdMob 완료 이벤트 로그 — Play /admin/ads 와 같은 테이블(play_ad_events · service_role 전용)
  let events: TarotAdsTab['events'] = {
    total: 0,
    rewarded: 0,
    interstitial: 0,
    today: 0,
    firstAt: null,
    byPlacement: [],
    tableReady: true,
  }
  try {
    const { count: total, error: totalErr } = await admin
      .from('play_ad_events')
      .select('id', { count: 'exact', head: true })
    if (totalErr) throw new Error(totalErr.message)

    const kstTodayStart = new Date(
      `${new Date(Date.now() + 9 * 3600_000).toISOString().slice(0, 10)}T00:00:00+09:00`
    ).toISOString()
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
    console.warn('[admin/all/tarot/ads] ad events read failed', errMsg(err))
  }

  return {
    ok: true,
    generatedAt: new Date().toISOString(),
    pointTypes: [...AD_POINT_TYPES],
    pointsSummary,
    pointsError,
    byType,
    byTypeError,
    events,
    note:
      '광고 보상(points · ad_reward / ad_shop)은 앱 전체(Play·Pi)의 광고 시청 보상 기록입니다. 주간은 이번 주(월요일 시작) 기준 — Play /admin 과 같은 RPC(play_admin_points_summary)를 씁니다. AdMob 완료 이벤트 로그는 2026-12-27 부터 새로 쌓이며, 그 이전 광고는 points 기록으로만 확인됩니다.',
  }
}

/* ---------------------------- 타로 · Pi 완료 결제 ---------------------------- */

type PiPaymentRow = {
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

const PI_MAINNET = 'Pi Network'
const PI_PAGE_SIZE = 1000
const PI_MAX_ROWS = 5000

function isMainnetCompleted(row: PiPaymentRow): boolean {
  return (
    String(row.network ?? '').trim() === PI_MAINNET &&
    String(row.status ?? '').trim().toLowerCase() === 'completed'
  )
}

function completedTimeMs(row: PiPaymentRow): number {
  const t = Date.parse(String(row.completed_at ?? row.created_at ?? ''))
  return Number.isNaN(t) ? 0 : t
}

async function loadAllPiPayments(admin: SupabaseAdmin): Promise<{ rows: PiPaymentRow[]; truncated: boolean }> {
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

export type TarotPaymentsTab = {
  ok: true
  generatedAt: string
  pi: {
    tableReady: boolean
    total: number
    completed: number
    completedPi: number
    byKind: { kind: string; label: string; count: number; pi: number }[]
    recent: {
      identifier: string
      nickname: string | null
      productId: string | null
      kind: string | null
      kindLabel: string
      amount: number
      completedAt: string | null
      createdAt: string | null
      txid: string | null
    }[]
    excluded: { mainnetIncomplete: number; testnet: number; other: number }
    truncated: boolean
  }
  note: string
}

export async function loadTarotPaymentsTab(): Promise<TarotPaymentsTab> {
  const admin = createSupabaseAdmin()
  const { rows, truncated } = await loadAllPiPayments(admin)
  const completedRows = rows.filter(isMainnetCompleted).sort((a, b) => {
    const diff = completedTimeMs(b) - completedTimeMs(a)
    return diff !== 0 ? diff : String(b.created_at ?? '').localeCompare(String(a.created_at ?? ''))
  })
  const kindMap = new Map<string, { kind: string; count: number; pi: number }>()
  let completedPi = 0
  for (const r of completedRows) {
    const kind = String(r.kind ?? 'other')
    const amount = toPi(r.amount)
    const cur = kindMap.get(kind) ?? { kind, count: 0, pi: 0 }
    cur.count += 1
    cur.pi = toPi(cur.pi + amount)
    completedPi = toPi(completedPi + amount)
    kindMap.set(kind, cur)
  }
  let mainnetIncomplete = 0
  let testnet = 0
  let other = 0
  for (const r of rows) {
    if (isMainnetCompleted(r)) continue
    const network = String(r.network ?? '').trim()
    if (network === PI_MAINNET) mainnetIncomplete += 1
    else if (network === 'Pi Testnet') testnet += 1
    else other += 1
  }

  return {
    ok: true,
    generatedAt: new Date().toISOString(),
    pi: {
      tableReady: true,
      total: rows.length,
      completed: completedRows.length,
      completedPi,
      byKind: Array.from(kindMap.values())
        .map((k) => ({ ...k, label: TAROT_KIND_LABEL[k.kind] ?? k.kind }))
        .sort((a, b) => b.count - a.count),
      recent: completedRows.slice(0, 30).map((r) => ({
        identifier: r.identifier,
        nickname: r.nickname,
        productId: r.product_id,
        kind: r.kind,
        kindLabel: TAROT_KIND_LABEL[String(r.kind ?? 'other')] ?? String(r.kind ?? ''),
        amount: toPi(r.amount),
        completedAt: r.completed_at,
        createdAt: r.created_at,
        txid: r.txid,
      })),
      excluded: { mainnetIncomplete, testnet, other },
      truncated,
    },
    note:
      'Pi 결제는 Pi 본진 메인넷(Pi Network)에서 실제 정산 완료(completed)된 건만 집계·표시합니다. 미완료·취소(approved/cancelled 등)와 테스트넷(Pi Testnet)은 합계·목록에서 제외하고 건수만 참고로 분리 표기합니다. (Play /admin/payments 와 같은 기준)',
  }
}

/* ============================================================================
 * 타로 · 커뮤니티 (본진 community_posts / community_comments 숨김·해제)
 * ========================================================================== */

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const COMMUNITY_HIDDEN_BY = 'unified-admin'
const POST_SELECT =
  'id, created_at, title, content, category, author, likes, comments_count, is_hidden, hidden_by, hidden_at'
const COMMENT_SELECT = 'id, created_at, post_id, author, content, is_hidden, hidden_by, hidden_at'

export type CommunityPostRow = {
  id: string
  created_at: string
  title: string
  preview: string
  contentLength: number
  category: string
  author: string
  likes: number
  comments_count: number
  is_hidden: boolean
  hidden_by: string | null
  hidden_at: string | null
}

export type CommunityCommentRow = {
  id: string
  created_at: string
  post_id: string
  author: string
  content: string
  is_hidden: boolean
  hidden_by: string | null
  hidden_at: string | null
}

export type TarotCommunityTab = {
  ok: true
  generatedAt: string
  filter: 'all' | 'visible' | 'hidden'
  q: string
  counts: { posts: number; hiddenPosts: number; visiblePosts: number }
  matched: number
  posts: CommunityPostRow[]
}

/** 검색어에서 PostgREST ilike 패턴을 깨뜨리는 글자만 제거한다. */
function sanitizeSearchTerm(raw: string): string {
  return raw
    .replace(/[\\%_*,()":'.]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 60)
}

export async function loadTarotCommunityTab(filterRaw: string, qRaw: string): Promise<TarotCommunityTab> {
  const admin = createSupabaseAdmin()
  const filter: TarotCommunityTab['filter'] =
    filterRaw === 'hidden' ? 'hidden' : filterRaw === 'visible' ? 'visible' : 'all'
  const q = sanitizeSearchTerm(qRaw)

  const [postsRes, totalRes, hiddenRes] = await Promise.all([
    (async () => {
      let query = admin
        .from('community_posts')
        .select(POST_SELECT)
        .order('created_at', { ascending: false })
        .order('id', { ascending: false })
        .limit(300)
      if (q) {
        query = query.or(`author.ilike.*${q}*,title.ilike.*${q}*,content.ilike.*${q}*`)
      }
      return query
    })(),
    admin.from('community_posts').select('id', { count: 'exact', head: true }),
    admin.from('community_posts').select('id', { count: 'exact', head: true }).eq('is_hidden', true),
  ])

  if (postsRes.error) throw new Error(postsRes.error.message)

  const allRows = (postsRes.data ?? []) as {
    id: string
    created_at: string
    title: string | null
    content: string | null
    category: string | null
    author: string | null
    likes: number | null
    comments_count: number | null
    is_hidden: boolean | null
    hidden_by: string | null
    hidden_at: string | null
  }[]

  const filtered = allRows.filter((r) => {
    const hidden = r.is_hidden === true
    if (filter === 'hidden') return hidden
    if (filter === 'visible') return !hidden
    return true
  })

  const posts: CommunityPostRow[] = filtered.slice(0, 200).map((r) => {
    const content = String(r.content ?? '')
    return {
      id: String(r.id),
      created_at: String(r.created_at ?? ''),
      title: String(r.title ?? ''),
      preview: content.length > 240 ? `${content.slice(0, 240)}…` : content,
      contentLength: content.length,
      category: String(r.category ?? ''),
      author: String(r.author ?? ''),
      likes: toCount(r.likes),
      comments_count: toCount(r.comments_count),
      is_hidden: r.is_hidden === true,
      hidden_by: r.hidden_by != null ? String(r.hidden_by) : null,
      hidden_at: r.hidden_at != null ? String(r.hidden_at) : null,
    }
  })

  const postsTotal = totalRes.count ?? 0
  const hiddenTotal = hiddenRes.count ?? 0
  const visibleTotal = Math.max(0, postsTotal - hiddenTotal)
  // 검색어가 없으면 전체 건수를 정확히 쓰고, 검색어가 있으면 상위 300건 안에서 매칭된 수를 쓴다.
  const matched = q ? filtered.length : filter === 'hidden' ? hiddenTotal : filter === 'visible' ? visibleTotal : postsTotal

  return {
    ok: true,
    generatedAt: new Date().toISOString(),
    filter,
    q,
    counts: { posts: postsTotal, hiddenPosts: hiddenTotal, visiblePosts: visibleTotal },
    matched,
    posts,
  }
}

export async function loadTarotPostComments(postIdRaw: string): Promise<
  | { ok: true; postId: string; comments: CommunityCommentRow[] }
  | { ok: false; status: number; error: string }
> {
  const postId = postIdRaw.trim()
  if (!UUID_RE.test(postId)) return { ok: false, status: 400, error: 'invalid_post_id' }
  const admin = createSupabaseAdmin()
  const { data, error } = await admin
    .from('community_comments')
    .select(COMMENT_SELECT)
    .eq('post_id', postId)
    .order('created_at', { ascending: true })
    .limit(200)
  if (error) throw new Error(error.message)
  const comments = ((data ?? []) as Record<string, unknown>[]).map((r) => ({
    id: String(r.id),
    created_at: String(r.created_at ?? ''),
    post_id: String(r.post_id ?? postId),
    author: String(r.author ?? ''),
    content: String(r.content ?? ''),
    is_hidden: r.is_hidden === true,
    hidden_by: r.hidden_by != null ? String(r.hidden_by) : null,
    hidden_at: r.hidden_at != null ? String(r.hidden_at) : null,
  }))
  return { ok: true, postId, comments }
}

export type CommunityMutateResult =
  | { ok: true; action: 'hide' | 'unhide'; targetType: 'post' | 'comment'; id: string }
  | { ok: false; status: number; error: string }

/**
 * 커뮤니티 글·댓글 숨김/해제 — Play /admin/community 의 hide/unhide 와 같은 컬럼
 * (is_hidden · hidden_by · hidden_at)과 본진의 service_role RPC(admin_hide_community_post /
 * admin_hide_community_comment)를 쓴다. 실패 시 같은 컬럼을 직접 update 하는 폴백도 동일하다.
 */
export async function mutateTarotCommunity(body: unknown): Promise<CommunityMutateResult> {
  const rec = asRecord(body)
  if (!rec) return { ok: false, status: 400, error: 'invalid_json' }
  const action = String(rec.action ?? '').trim().toLowerCase()
  const targetType = String(rec.targetType ?? 'post').trim().toLowerCase()
  const id = String(rec.id ?? '').trim()

  if (action !== 'hide' && action !== 'unhide') return { ok: false, status: 400, error: 'unsupported_action' }
  if (targetType !== 'post' && targetType !== 'comment') return { ok: false, status: 400, error: 'invalid_target_type' }
  if (!id || !UUID_RE.test(id)) return { ok: false, status: 400, error: 'invalid_id' }

  const admin = createSupabaseAdmin()
  const now = new Date().toISOString()
  const table = targetType === 'post' ? 'community_posts' : 'community_comments'

  if (action === 'hide') {
    const rpcName = targetType === 'post' ? 'admin_hide_community_post' : 'admin_hide_community_comment'
    const params =
      targetType === 'post'
        ? { p_post_id: id, p_hidden_by: COMMUNITY_HIDDEN_BY }
        : { p_comment_id: id, p_hidden_by: COMMUNITY_HIDDEN_BY }
    const { data: rpcData, error: rpcErr } = await admin.rpc(rpcName, params)
    if (rpcErr) {
      console.warn('[admin/all/tarot/community] hide rpc failed, direct update', rpcErr.message)
      const { data, error } = await admin
        .from(table)
        .update({ is_hidden: true, hidden_by: COMMUNITY_HIDDEN_BY, hidden_at: now })
        .eq('id', id)
        .select('id')
      if (error) return { ok: false, status: 502, error: 'hide_failed' }
      if (!data || data.length === 0) return { ok: false, status: 404, error: 'not_found' }
    } else if (rpcData === false) {
      return { ok: false, status: 404, error: 'not_found' }
    }
    return { ok: true, action, targetType, id }
  }

  // unhide — 숨김 해제 (숨김 흔적 컬럼 비우기 · 본진 post-mutate 와 동일)
  const { data, error } = await admin
    .from(table)
    .update({ is_hidden: false, hidden_by: null, hidden_at: null })
    .eq('id', id)
    .select('id')
  if (error) return { ok: false, status: 502, error: 'unhide_failed' }
  if (!data || data.length === 0) return { ok: false, status: 404, error: 'not_found' }
  return { ok: true, action, targetType, id }
}

/* ============================================================================
 * 타로 · 포인트 지급 (사용자 조회 + 원장 + master_grant)
 * ========================================================================== */

function escapeIlike(value: string): string {
  return value.replace(/[\\%_]/g, '\\$&')
}

function isMissingColumnError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false
  if (error.code === '42703' || error.code === 'PGRST204') return true
  return /column .* does not exist|could not find the .* column/i.test(error.message ?? '')
}

const PROFILE_FULL_COLS =
  'id, nickname, created_at, pi_uid, pi_username, referral_code, user_code, role, is_master, total_points, premium_active, premium_expires_at'
const PROFILE_MID_COLS =
  'nickname, created_at, pi_uid, pi_username, referral_code, user_code, role, is_master, total_points'
const PROFILE_BASE_COLS = 'nickname, pi_uid, referral_code, user_code, role, is_master, total_points'
const PROFILE_MIN_COLS = 'nickname, pi_uid, total_points'

export type TarotUserProfile = {
  nickname: string
  pi_username: string | null
  pi_uid: string | null
  referral_code: string | null
  user_code: string | null
  role: string | null
  is_master: boolean
  created_at: string | null
  total_points: number
  premium_active: boolean | null
  premium_expires_at: string | null
}

function toUserProfile(raw: Record<string, unknown>): TarotUserProfile {
  const s = (v: unknown) => (v == null ? null : String(v))
  return {
    nickname: String(raw.nickname ?? ''),
    pi_username: s(raw.pi_username) || null,
    pi_uid: s(raw.pi_uid) || null,
    referral_code: s(raw.referral_code) || null,
    user_code: s(raw.user_code) || null,
    role: s(raw.role),
    is_master: raw.is_master === true,
    created_at: s(raw.created_at),
    total_points: Number(raw.total_points) || 0,
    premium_active: raw.premium_active == null ? null : raw.premium_active === true,
    premium_expires_at: s(raw.premium_expires_at),
  }
}

export type TarotUserSearchResult =
  | { ok: true; query: string; results: TarotUserProfile[] }
  | { ok: false; status: number; error: string }

/** 닉네임 · Pi username · 추천 코드 · user_code · Pi UID · 프로필 ID 로 사용자 조회 (최대 15명). */
export async function searchTarotUsers(qRaw: string): Promise<TarotUserSearchResult> {
  const q = qRaw.trim().slice(0, 64)
  if (!q) return { ok: false, status: 400, error: 'query_required' }
  const term = q.replace(/[\\%_*,()":']/g, ' ').trim()
  if (!term) return { ok: false, status: 400, error: 'invalid_query' }
  const pattern = `%${escapeIlike(term)}%`
  const admin = createSupabaseAdmin()
  type SimpleRes = { data: unknown; error: { code?: string; message?: string } | null }
  const asRes = (builder: unknown) => builder as PromiseLike<SimpleRes>

  for (let tier = 0; tier < 3; tier += 1) {
    const cols: string = tier === 0 ? PROFILE_FULL_COLS : tier === 1 ? PROFILE_MID_COLS : PROFILE_BASE_COLS
    const queries: PromiseLike<SimpleRes>[] = [
      asRes(admin.from('profiles').select(cols).ilike('nickname', pattern).order('nickname', { ascending: true }).limit(10)),
      asRes(admin.from('profiles').select(cols).ilike('pi_uid', pattern).limit(10)),
    ]
    if (tier < 2) {
      queries.push(
        asRes(admin.from('profiles').select(cols).ilike('pi_username', pattern).limit(10)),
        asRes(admin.from('profiles').select(cols).ilike('referral_code', pattern).limit(10)),
        asRes(admin.from('profiles').select(cols).ilike('user_code', pattern).limit(10))
      )
    }
    if (tier === 0 && UUID_RE.test(q)) {
      queries.push(asRes(admin.from('profiles').select(cols).eq('id', q).limit(5)))
    }

    const settled = await Promise.all(queries)
    const firstError = settled.find((r) => r.error)?.error ?? null
    if (firstError) {
      if (isMissingColumnError(firstError)) continue
      throw new Error(firstError.message ?? 'profile search failed')
    }
    const merged = new Map<string, TarotUserProfile>()
    for (const res of settled) {
      for (const row of (res.data ?? []) as Record<string, unknown>[]) {
        const p = toUserProfile(row)
        if (!p.nickname) continue
        if (!merged.has(p.nickname)) merged.set(p.nickname, p)
      }
    }
    const results = Array.from(merged.values()).slice(0, 15)
    return { ok: true, query: q, results }
  }
  throw new Error('profile search failed (column fallback exhausted)')
}

async function findProfileExact(admin: SupabaseAdmin, nickname: string): Promise<Record<string, unknown> | null> {
  const pattern = escapeIlike(nickname.trim().slice(0, 40))
  for (const cols of [PROFILE_FULL_COLS, PROFILE_MID_COLS, PROFILE_BASE_COLS, PROFILE_MIN_COLS]) {
    const { data, error } = await admin
      .from('profiles')
      .select(cols)
      .ilike('nickname', pattern)
      .limit(1)
      .maybeSingle()
    if (!error) return (data as Record<string, unknown> | null) ?? null
    if (!isMissingColumnError(error)) throw new Error(error.message)
  }
  return null
}

/** 원장(points) 기준 잔액 — get_shared_points_total RPC, 없으면 1,000행 페이지 합산 폴백. */
export async function readLedgerBalance(
  admin: SupabaseAdmin,
  nickname: string
): Promise<{ balance: number; rows: number }> {
  const rpc = await admin.rpc('get_shared_points_total', { p_nickname: nickname })
  if (!rpc.error && rpc.data != null) {
    const row = asRecord(Array.isArray(rpc.data) ? rpc.data[0] : rpc.data)
    if (row && 'points' in row) {
      return { balance: Number(row.points) || 0, rows: toCount(row.rows) }
    }
  }
  let total = 0
  let fetched = 0
  for (let from = 0; from < 50000; from += 1000) {
    const { data, error } = await admin
      .from('points')
      .select('amount')
      .eq('nickname', nickname)
      .range(from, from + 999)
    if (error) throw new Error(error.message)
    const page = (data ?? []) as { amount?: number | string | null }[]
    for (const row of page) total += Number(row.amount) || 0
    fetched += page.length
    if (page.length < 1000) break
  }
  return { balance: total, rows: fetched }
}

export type TarotUserDetail = {
  ok: true
  profile: TarotUserProfile
  /** points 원장 합계 (앱이 보여 주는 잔액과 같은 값) */
  balance: number
  ledgerRows: number
  /** 원장의 가장 오래된 기록 시각 — 프로필 created_at 이 비어 있을 때 참고용 */
  firstLedgerAt: string | null
  ledger: { id: string; created_at: string; point_type: string; typeLabel: string; amount: number; description: string | null }[]
}

export async function getTarotUserDetail(nicknameRaw: string): Promise<TarotUserDetail | null> {
  const target = nicknameRaw.trim().slice(0, 40)
  if (!target) return null
  const admin = createSupabaseAdmin()
  const raw = await findProfileExact(admin, target)
  if (!raw || !raw.nickname) return null
  const profile = toUserProfile(raw)
  const { balance, rows } = await readLedgerBalance(admin, profile.nickname)

  const { data, error } = await admin
    .from('points')
    .select('id, created_at, point_type, amount, description')
    .eq('nickname', profile.nickname)
    .order('created_at', { ascending: false })
    .order('id', { ascending: false })
    .limit(30)
  if (error) throw new Error(error.message)

  const { data: firstRow, error: firstErr } = await admin
    .from('points')
    .select('created_at')
    .eq('nickname', profile.nickname)
    .order('created_at', { ascending: true })
    .limit(1)
  if (firstErr) throw new Error(firstErr.message)
  const firstLedgerAt =
    (firstRow as { created_at?: string | null }[] | null)?.[0]?.created_at ?? null

  const ledger = ((data ?? []) as Record<string, unknown>[]).map((r) => ({
    id: String(r.id),
    created_at: String(r.created_at ?? ''),
    point_type: String(r.point_type ?? ''),
    typeLabel: POINT_TYPE_LABEL[String(r.point_type ?? '')] ?? String(r.point_type ?? ''),
    amount: Number(r.amount) || 0,
    description: r.description == null ? null : String(r.description),
  }))

  return { ok: true, profile, balance, ledgerRows: rows, firstLedgerAt, ledger }
}

export type TarotGrantResult =
  | {
      ok: true
      targetNickname: string
      amount: number
      reason: string
      grantedBy: string
      balanceBefore: number
      balanceAfter: number
      profileTotalBefore: number
      profileTotalAfter: number
    }
  | { ok: false; status: number; error: string }

/**
 * 포인트 지급 — Play /admin/grant 와 같은 방식·같은 컬럼.
 *   · points 원장에 point_type='master_grant' 행 추가
 *   · profiles.total_points 를 같은 만큼 증가
 *   · 양수 1 ~ 100,000 P 만 허용 (Play /admin 과 동일 — 차감은 지원하지 않음)
 */
export async function grantTarotPoints(input: {
  nickname?: unknown
  amount?: unknown
  reason?: unknown
}): Promise<TarotGrantResult> {
  const target = typeof input.nickname === 'string' ? input.nickname.trim().slice(0, 40) : ''
  const amount = Math.floor(Number(input.amount))
  const reasonRaw = typeof input.reason === 'string' ? input.reason.trim().slice(0, 160) : ''
  const reason = reasonRaw || '통합 관리자 포인트 지급'

  if (!target) return { ok: false, status: 400, error: 'nickname_required' }
  if (!Number.isFinite(amount) || amount <= 0 || amount > 100000) {
    return { ok: false, status: 400, error: 'amount_must_be_1_100000' }
  }

  const admin = createSupabaseAdmin()
  const { data: profile, error: targetErr } = await admin
    .from('profiles')
    .select('nickname, total_points')
    .ilike('nickname', escapeIlike(target))
    .limit(1)
    .maybeSingle()
  if (targetErr) {
    console.error('[admin/all/tarot/grant] lookup failed', targetErr.message)
    return { ok: false, status: 502, error: 'lookup_failed' }
  }
  if (!profile?.nickname) return { ok: false, status: 404, error: 'profile_not_found' }

  const nick = String(profile.nickname)
  const profileTotalBefore = Number(profile.total_points) || 0
  const { balance: balanceBefore } = await readLedgerBalance(admin, nick)

  const { error: txErr } = await admin.from('points').insert({
    nickname: nick,
    point_type: 'master_grant',
    amount,
    description: `unified-admin · ${reason}`,
  })
  if (txErr) {
    console.error('[admin/all/tarot/grant] points insert failed', txErr.message)
    return { ok: false, status: 502, error: 'grant_failed_ledger' }
  }

  const { error: updErr } = await admin
    .from('profiles')
    .update({ total_points: profileTotalBefore + amount })
    .eq('nickname', nick)
  if (updErr) {
    console.error('[admin/all/tarot/grant] total update failed', updErr.message)
    return { ok: false, status: 502, error: 'grant_failed_total' }
  }

  return {
    ok: true,
    targetNickname: nick,
    amount,
    reason,
    grantedBy: 'unified-admin',
    balanceBefore,
    balanceAfter: balanceBefore + amount,
    profileTotalBefore,
    profileTotalAfter: profileTotalBefore + amount,
  }
}

/* ============================================================================
 * 로봇 탭 — gr_get_stats(last14) + gr_pi_payments(최근 30건)
 * ========================================================================== */

export type RobotTab = {
  ok: true
  generatedAt: string
  today: string
  visits:
    | ({
        status: 'ok'
        basis: 'KST'
      } & RobotVisits)
    | { status: 'error'; basis: 'KST' }
  payments:
    | {
        status: 'ok'
        mainnet: { count: number; totalPi: number }
        testnet: { count: number; totalPi: number }
        today: { count: number; totalPi: number }
        byProduct: { productId: string; label: string; count: number; totalPi: number }[]
        recent: {
          id: string
          network: 'mainnet' | 'testnet'
          amount: number
          productId: string
          label: string
          memo: string | null
          at: string
          txid: string | null
          piUid: string | null
        }[]
        unrecorded: {
          at: string
          atLabel: string
          amount: number
          productId: string
          label: string
          memo: string
          network: string
          sender: string
          note: string
        }[]
        /** 최근 14일 PV 중 이번 달(월 시작~오늘)이 14일 범위 안에 들어올 때만 합산, 아니면 null */
        pvMonth: number | null
        pvLast7: number
      }
    | { status: 'table_missing'; unrecorded: RobotTabUnrecorded[] }
    | { status: 'error' }
  errors: string[]
}

type RobotTabUnrecorded = {
  at: string
  atLabel: string
  amount: number
  productId: string
  label: string
  memo: string
  network: string
  sender: string
  note: string
}

export async function loadRobotTab(): Promise<RobotTab> {
  const admin = createSupabaseAdmin()
  const bounds = kstBounds()
  const [visitsRes, paymentsRes] = await Promise.allSettled([
    loadRobotVisits(admin, bounds),
    loadRobotPayments(admin, bounds, 30),
  ])
  const errors: string[] = []

  let visits: RobotTab['visits']
  if (visitsRes.status === 'fulfilled') {
    visits = { status: 'ok', basis: 'KST', ...visitsRes.value }
  } else {
    visits = { status: 'error', basis: 'KST' }
    errors.push(`robot_visits: ${errMsg(visitsRes.reason)}`)
  }

  let payments: RobotTab['payments']
  if (paymentsRes.status === 'fulfilled') {
    const p = paymentsRes.value
    if (p.tableReady) {
      const series = visitsRes.status === 'fulfilled' ? visitsRes.value.last14 : []
      const last7 = series.slice(-7)
      const pvLast7 = last7.reduce((sum, d) => sum + d.pv, 0)
      const seriesStart = series.length > 0 ? series[0].date : null
      const pvMonth =
        seriesStart && bounds.monthStart >= seriesStart
          ? series.filter((d) => d.date >= bounds.monthStart && d.date <= bounds.today).reduce((sum, d) => sum + d.pv, 0)
          : null

      payments = {
        status: 'ok',
        mainnet: p.mainnet,
        testnet: p.testnet,
        today: p.today,
        byProduct: p.byProduct.map((x) => ({
          productId: x.productId,
          label: ROBOT_PRODUCT_LABEL[x.productId] ?? x.productId,
          count: x.count,
          totalPi: x.totalPi,
        })),
        recent: p.recent.map((r) => ({
          id: r.payment_id,
          network: String(r.network ?? '').toLowerCase() === 'testnet' ? 'testnet' : 'mainnet',
          amount: toPi(r.amount),
          productId: r.product_id,
          label: ROBOT_PRODUCT_LABEL[r.product_id] ?? r.product_id,
          memo: r.memo,
          at: String(r.completed_at ?? r.pi_created_at ?? ''),
          txid: r.txid,
          piUid: r.pi_uid,
        })),
        unrecorded: p.unrecorded,
        pvMonth,
        pvLast7,
      }
    } else {
      payments = { status: 'table_missing', unrecorded: [] }
    }
  } else {
    payments = { status: 'error' }
    errors.push(`robot_payments: ${errMsg(paymentsRes.reason)}`)
  }

  return {
    ok: true,
    generatedAt: new Date().toISOString(),
    today: bounds.today,
    visits,
    payments,
    errors,
  }
}

/* ============================================================================
 * 햄찌팡 탭 — hp_daily_stats 최근 31일 (KST 날짜 기준 · 2026-12-30 전환) + hp_totals
 * ========================================================================== */

export type HamDayPoint = { day: string; visitors: number; plays: number }

/** hp_daily_stats.day 가 KST(UTC+9) 날짜로 적립되기 시작한 날 — 이전 행은 UTC 기준 그대로. */
export const HAM_KST_SINCE = '2026-12-30'

export type HamChannelKey = 'pi' | 'play' | 'web'
export type HamChannelWindow = { visitors: number; plays: number }
export type HamChannelRow = {
  key: HamChannelKey
  label: string
  today: HamChannelWindow
  yesterday: HamChannelWindow
  last7: HamChannelWindow
  month: HamChannelWindow
  total: HamChannelWindow
}
export type HamChannels =
  | { status: 'ok'; firstDate: string | null; rows: HamChannelRow[] }
  | { status: 'table_missing' }
  | { status: 'error' }

/** 채널별 유입 3행 — 순서·라벨 고정 (Pi 앱 · Play 앱 · 일반 웹) */
const HAM_CHANNEL_META: { key: HamChannelKey; label: string }[] = [
  { key: 'pi', label: 'Pi 앱' },
  { key: 'play', label: 'Play 앱' },
  { key: 'web', label: '일반 웹' },
]

export type HamTab = {
  ok: true
  generatedAt: string
  dayBasis: 'KST'
  kstSince: string
  today: string
  monthStart: string
  todayVisitors: number
  todayPlays: number
  weekVisitors: number
  weekPlays: number
  monthVisitors: number
  monthPlays: number
  totalVisitors: number
  totalPlays: number
  /** 최근 31일 (오늘 포함 · 최신순) — 기록 없는 날은 0 */
  last31: HamDayPoint[]
  tableReady: true
  /** 채널별 유입 — hp_daily_channel_stats (KST · 2026-12-31 반영 이후부터 기록) */
  channels: HamChannels
  payments:
    | {
        status: 'ok'
        mainnet: { count: number; totalPi: number }
        testnet: { count: number; totalPi: number }
        today: { count: number; totalPi: number }
        byProduct: { productId: string; label: string; count: number; totalPi: number }[]
        recent: {
          id: string
          network: 'mainnet' | 'testnet'
          amount: number
          productId: string
          label: string
          memo: string | null
          at: string
          txid: string | null
          username: string | null
          piUid: string | null
        }[]
      }
    | { status: 'table_missing' }
    | { status: 'error' }
  /** Play 인앱결제(도토리 충전) — hp_play_purchases (Google Play 영수증 확인 후 서버 기록) */
  playPayments:
    | {
        status: 'ok'
        totalCount: number
        todayCount: number
        totalAcorns: number
        byProduct: { productId: string; label: string; count: number; totalAcorns: number }[]
        recent: {
          tokenMasked: string
          orderIdMasked: string | null
          productId: string
          label: string
          acorns: number
          createdAt: string
        }[]
      }
    | { status: 'table_missing' }
    | { status: 'error' }
  /** Play 보상형 광고 완료 — hp_play_ad_events (AdMob 보상형 `rewarded` 1건 = 1행 · 서버 장부) */
  playAdEvents:
    | {
        status: 'ok'
        totalCount: number
        todayCount: number
        totalAcorns: number
        byPlacement: { placement: string; label: string; count: number }[]
        recent: {
          id: string
          at: string
          placement: string
          label: string
          adType: string
          nickname: string | null
          userCode: string | null
          rewardAcorns: number | null
        }[]
      }
    | { status: 'table_missing' }
    | { status: 'error' }
  errors: string[]
}

/**
 * Play 보상형 광고 자리 이름 — Play 판 `lib/admob.ts` 의 보상형 AdPlacement 2곳과 같다.
 *   · roulette_reward : 룰렛 SPIN 전 광고(회전 결과에 따라 도토리·아이템 지급 → 보상 도토리 없음)
 *   · acorns_reward   : 도토리 부족 팝업 「광고 보고 도토리 받기 (+20)」
 */
export const HAM_PLAY_AD_PLACEMENT_LABEL: Record<string, string> = {
  roulette_reward: '룰렛 · 스핀 전 광고',
  acorns_reward: '도토리 부족 · 광고 +20',
}

/**
 * Play 인앱결제 상품 — Play 판 `lib/play-billing.ts` PLAY_ACORN_PRODUCTS 와 같은 값.
 * 상품 ID 의 숫자는 이름을 지을 때의 옛 수량이고, 실제 지급량은 아래 값(100/300/600/1,500)이다.
 */
export const HAM_PLAY_PRODUCT_ACORNS: Record<string, number> = {
  acorns_300: 100,
  acorns_1000: 300,
  acorns_2000: 600,
  acorns_5000: 1500,
}

export const HAM_PLAY_PRODUCT_LABEL: Record<string, string> = {
  acorns_300: '도토리 100개',
  acorns_1000: '도토리 300개',
  acorns_2000: '도토리 600개',
  acorns_5000: '도토리 1,500개',
}

/** purchase_token·order_id 는 앞뒤 일부만 남기고 가운데를 가린다(응답에 원문 금지). */
function maskPlayId(value: string | null | undefined, head: number, tail: number): string | null {
  const s = typeof value === 'string' ? value.trim() : ''
  if (!s) return null
  if (s.length <= head + tail) return `${s.slice(0, Math.min(2, s.length))}…`
  return `${s.slice(0, head)}…${s.slice(-tail)}`
}

type HamPlayPurchaseRow = {
  purchase_token: string | null
  order_id: string | null
  product_id: string | null
  acorns: number | null
  created_at: string | null
}

async function loadHamPlayPayments(admin: SupabaseAdmin, bounds: ReturnType<typeof kstBounds>, recentLimit: number = 30) {
  const { data, error, count } = await admin
    .from('hp_play_purchases')
    .select('purchase_token, order_id, product_id, acorns, created_at', { count: 'exact' })
    .order('created_at', { ascending: false })
    .limit(1000)
  if (error) {
    if (isMissingRelationError(error)) return { tableReady: false as const }
    throw new Error(error.message)
  }
  const rows = (data ?? []) as HamPlayPurchaseRow[]
  const dayStart = Date.parse(`${bounds.today}T00:00:00+09:00`)
  const dayEnd = dayStart + 86400000
  const acornsOf = (r: HamPlayPurchaseRow, productId: string): number => {
    const rowAcorns = toCount(r.acorns)
    return rowAcorns > 0 ? rowAcorns : (HAM_PLAY_PRODUCT_ACORNS[productId] ?? 0)
  }
  const pidOf = (r: HamPlayPurchaseRow): string =>
    typeof r.product_id === 'string' && r.product_id.trim() ? r.product_id.trim() : 'unknown'

  let todayCount = 0
  let totalAcorns = 0
  const byProduct = new Map<string, { productId: string; count: number; totalAcorns: number }>()
  for (const r of rows) {
    const productId = pidOf(r)
    const acorns = acornsOf(r, productId)
    totalAcorns += acorns
    const t = Date.parse(String(r.created_at ?? ''))
    if (Number.isFinite(t) && t >= dayStart && t < dayEnd) todayCount += 1
    const cur = byProduct.get(productId) ?? { productId, count: 0, totalAcorns: 0 }
    cur.count += 1
    cur.totalAcorns += acorns
    byProduct.set(productId, cur)
  }

  return {
    tableReady: true as const,
    totalCount: typeof count === 'number' ? count : rows.length,
    todayCount,
    totalAcorns,
    byProduct: Array.from(byProduct.values()).sort((a, b) => b.count - a.count || b.totalAcorns - a.totalAcorns),
    recent: rows.slice(0, recentLimit).map((r) => {
      const productId = pidOf(r)
      return {
        tokenMasked: maskPlayId(r.purchase_token, 4, 4) ?? '—',
        orderIdMasked: maskPlayId(r.order_id, 6, 4),
        productId,
        label: HAM_PLAY_PRODUCT_LABEL[productId] ?? productId,
        acorns: acornsOf(r, productId),
        createdAt: String(r.created_at ?? ''),
      }
    }),
  }
}

type HamPlayAdEventRow = {
  id: string | null
  created_at: string | null
  ad_type: string | null
  placement: string | null
  user_code: string | null
  nickname: string | null
  reward_acorns: number | null
}

async function loadHamPlayAdEvents(admin: SupabaseAdmin, bounds: ReturnType<typeof kstBounds>, recentLimit: number = 20) {
  const { data, error, count } = await admin
    .from('hp_play_ad_events')
    .select('id, created_at, ad_type, placement, user_code, nickname, reward_acorns', { count: 'exact' })
    .order('created_at', { ascending: false })
    .limit(1000)
  if (error) {
    if (isMissingRelationError(error)) return { tableReady: false as const }
    throw new Error(error.message)
  }
  const rows = (data ?? []) as HamPlayAdEventRow[]
  const dayStart = Date.parse(`${bounds.today}T00:00:00+09:00`)
  const dayEnd = dayStart + 86400000
  const placementOf = (r: HamPlayAdEventRow): string =>
    typeof r.placement === 'string' && r.placement.trim() ? r.placement.trim().slice(0, 64) : 'unknown'
  const acornsOf = (r: HamPlayAdEventRow): number => {
    if (r.reward_acorns === null || r.reward_acorns === undefined) return 0
    const n = Math.trunc(Number(r.reward_acorns))
    return Number.isFinite(n) && n > 0 ? n : 0
  }

  let todayCount = 0
  let totalAcorns = 0
  const byPlacement = new Map<string, { placement: string; count: number }>()
  for (const r of rows) {
    const placement = placementOf(r)
    totalAcorns += acornsOf(r)
    const t = Date.parse(String(r.created_at ?? ''))
    if (Number.isFinite(t) && t >= dayStart && t < dayEnd) todayCount += 1
    const cur = byPlacement.get(placement) ?? { placement, count: 0 }
    cur.count += 1
    byPlacement.set(placement, cur)
  }

  return {
    tableReady: true as const,
    totalCount: typeof count === 'number' ? count : rows.length,
    todayCount,
    totalAcorns,
    byPlacement: Array.from(byPlacement.values()).sort((a, b) => b.count - a.count || a.placement.localeCompare(b.placement)),
    recent: rows.slice(0, recentLimit).map((r) => {
      const placement = placementOf(r)
      const rewardAcorns =
        r.reward_acorns === null || r.reward_acorns === undefined || !Number.isFinite(Number(r.reward_acorns))
          ? null
          : acornsOf(r)
      return {
        id: String(r.id ?? ''),
        at: String(r.created_at ?? ''),
        placement,
        label: HAM_PLAY_AD_PLACEMENT_LABEL[placement] ?? placement,
        adType: String(r.ad_type ?? 'rewarded'),
        nickname: typeof r.nickname === 'string' && r.nickname.trim() ? r.nickname.trim().slice(0, 32) : null,
        userCode: typeof r.user_code === 'string' && r.user_code.trim() ? r.user_code.trim().slice(0, 32) : null,
        rewardAcorns,
      }
    }),
  }
}

/** KST(UTC+9) 날짜 YYYY-MM-DD — 서버 타임존과 무관하게 항상 KST. */
function kstYmd(d: Date): string {
  return new Date(d.getTime() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10)
}

export async function loadHamjjipangTab(): Promise<HamTab> {
  const admin = createSupabaseAdmin()
  const now = new Date()
  const todayKst = kstYmd(now)
  const todayStartMs = Date.parse(`${todayKst}T00:00:00Z`)
  const dayKey = (offsetDays: number) => new Date(todayStartMs - offsetDays * 86400000).toISOString().slice(0, 10)
  const since = dayKey(30) // 최근 31일 (오늘 포함)
  const monthStart = `${todayKst.slice(0, 7)}-01`

  const [dailyRes, totalsRes, paymentsRes, playPaymentsRes, playAdEventsRes] = await Promise.all([
    admin
      .from('hp_daily_stats')
      .select('day, visitors, plays')
      .gte('day', since)
      .lte('day', todayKst)
      .order('day', { ascending: false })
      .limit(40),
    admin.from('hp_totals').select('id, visitors, plays').eq('id', 1).maybeSingle(),
    loadHamPayments(admin, kstBounds(now), 30).then(
      (v) => ({ ok: true as const, value: v }),
      (e: unknown) => ({ ok: false as const, error: errMsg(e) }),
    ),
    loadHamPlayPayments(admin, kstBounds(now), 30).then(
      (v) => ({ ok: true as const, value: v }),
      (e: unknown) => ({ ok: false as const, error: errMsg(e) }),
    ),
    loadHamPlayAdEvents(admin, kstBounds(now), 20).then(
      (v) => ({ ok: true as const, value: v }),
      (e: unknown) => ({ ok: false as const, error: errMsg(e) }),
    ),
  ])
  if (dailyRes.error) throw new Error(dailyRes.error.message)
  if (totalsRes.error) throw new Error(totalsRes.error.message)

  const errors: string[] = []
  let payments: HamTab['payments']
  if (!paymentsRes.ok) {
    payments = { status: 'error' }
    errors.push(`hamjjipang_payments: ${paymentsRes.error}`)
  } else if (!paymentsRes.value.tableReady) {
    payments = { status: 'table_missing' }
  } else {
    const p = paymentsRes.value
    payments = {
      status: 'ok',
      mainnet: p.mainnet,
      testnet: p.testnet,
      today: p.today,
      byProduct: p.byProduct.map((x) => ({
        productId: x.productId,
        label: HAM_PRODUCT_LABEL[x.productId] ?? x.productId,
        count: x.count,
        totalPi: x.totalPi,
      })),
      recent: p.recent.map((r) => {
        const pid = hamProductIdOf(r)
        return {
          id: r.payment_id,
          network: String(r.network ?? '').toLowerCase() === 'testnet' ? ('testnet' as const) : ('mainnet' as const),
          amount: toPi(r.amount),
          productId: pid,
          label: HAM_PRODUCT_LABEL[pid] ?? pid,
          memo: r.memo,
          at: String(r.completed_at ?? ''),
          txid: r.txid,
          username: r.username,
          piUid: r.pi_uid,
        }
      }),
    }
  }

  let playPayments: HamTab['playPayments']
  if (!playPaymentsRes.ok) {
    playPayments = { status: 'error' }
    errors.push(`hamjjipang_play_payments: ${playPaymentsRes.error}`)
  } else if (!playPaymentsRes.value.tableReady) {
    playPayments = { status: 'table_missing' }
  } else {
    const pp = playPaymentsRes.value
    playPayments = {
      status: 'ok',
      totalCount: pp.totalCount,
      todayCount: pp.todayCount,
      totalAcorns: pp.totalAcorns,
      byProduct: pp.byProduct.map((x) => ({
        productId: x.productId,
        label: HAM_PLAY_PRODUCT_LABEL[x.productId] ?? x.productId,
        count: x.count,
        totalAcorns: x.totalAcorns,
      })),
      recent: pp.recent,
    }
  }

  let playAdEvents: HamTab['playAdEvents']
  if (!playAdEventsRes.ok) {
    playAdEvents = { status: 'error' }
    errors.push(`hamjjipang_play_ad_events: ${playAdEventsRes.error}`)
  } else if (!playAdEventsRes.value.tableReady) {
    playAdEvents = { status: 'table_missing' }
  } else {
    const ae = playAdEventsRes.value
    playAdEvents = {
      status: 'ok',
      totalCount: ae.totalCount,
      todayCount: ae.todayCount,
      totalAcorns: ae.totalAcorns,
      byPlacement: ae.byPlacement.map((x) => ({
        placement: x.placement,
        label: HAM_PLAY_AD_PLACEMENT_LABEL[x.placement] ?? x.placement,
        count: x.count,
      })),
      recent: ae.recent,
    }
  }

  const byDay = new Map<string, { visitors: number; plays: number }>()
  for (const r of (dailyRes.data ?? []) as { day: string | null; visitors: number | null; plays: number | null }[]) {
    const day = String(r.day ?? '').slice(0, 10)
    if (!day) continue
    byDay.set(day, { visitors: toCount(r.visitors), plays: toCount(r.plays) })
  }

  const last31: HamDayPoint[] = []
  for (let i = 0; i < 31; i += 1) {
    const day = dayKey(i)
    const v = byDay.get(day) ?? { visitors: 0, plays: 0 }
    last31.push({ day, visitors: v.visitors, plays: v.plays })
  }

  let weekVisitors = 0
  let weekPlays = 0
  for (let i = 0; i < 7; i += 1) {
    weekVisitors += last31[i].visitors
    weekPlays += last31[i].plays
  }
  let monthVisitors = 0
  let monthPlays = 0
  for (const day of last31) {
    if (day.day >= monthStart && day.day <= todayKst) {
      monthVisitors += day.visitors
      monthPlays += day.plays
    }
  }

  const totals = asRecord(totalsRes.data) ?? {}
  const todayRow = last31[0]

  // 채널별 유입 (hp_daily_channel_stats) — 실패해도 기존 통합 합계는 그대로 보여 준다.
  let channels: HamChannels
  try {
    type ChannelRaw = { day: string | null; channel: string | null; visitors: number | null; plays: number | null }
    const channelRows: ChannelRaw[] = []
    const PAGE = 1000
    let tableMissing = false
    for (let from = 0; ; from += PAGE) {
      const res = await admin
        .from('hp_daily_channel_stats')
        .select('day, channel, visitors, plays')
        .order('day', { ascending: true })
        .order('channel', { ascending: true })
        .range(from, from + PAGE - 1)
      if (res.error) {
        if (isMissingRelationError(res.error)) tableMissing = true
        else throw new Error(res.error.message)
        break
      }
      const pageRows = (res.data ?? []) as ChannelRaw[]
      channelRows.push(...pageRows)
      if (pageRows.length < PAGE) break
      if (from >= 200000) break
    }
    if (tableMissing) {
      channels = { status: 'table_missing' }
    } else {
      const yesterdayKst = dayKey(1)
      const weekStart = dayKey(6)
      const emptyWindow = (): HamChannelWindow => ({ visitors: 0, plays: 0 })
      const acc = new Map<HamChannelKey, HamChannelRow>()
      for (const meta of HAM_CHANNEL_META) {
        acc.set(meta.key, {
          key: meta.key,
          label: meta.label,
          today: emptyWindow(),
          yesterday: emptyWindow(),
          last7: emptyWindow(),
          month: emptyWindow(),
          total: emptyWindow(),
        })
      }
      let firstDate: string | null = null
      for (const r of channelRows) {
        const day = String(r.day ?? '').slice(0, 10)
        const row = acc.get(String(r.channel ?? '').toLowerCase() as HamChannelKey)
        if (!day || !row) continue
        if (firstDate === null || day < firstDate) firstDate = day
        const v = toCount(r.visitors)
        const p = toCount(r.plays)
        const add = (w: HamChannelWindow) => {
          w.visitors += v
          w.plays += p
        }
        add(row.total)
        if (day === todayKst) add(row.today)
        if (day === yesterdayKst) add(row.yesterday)
        if (day >= weekStart && day <= todayKst) add(row.last7)
        if (day >= monthStart && day <= todayKst) add(row.month)
      }
      channels = {
        status: 'ok',
        firstDate,
        rows: HAM_CHANNEL_META.map((m) => acc.get(m.key) as HamChannelRow),
      }
    }
  } catch (e: unknown) {
    channels = { status: 'error' }
    errors.push(`hamjjipang_channels: ${errMsg(e)}`)
  }

  return {
    ok: true,
    generatedAt: new Date().toISOString(),
    dayBasis: 'KST',
    kstSince: HAM_KST_SINCE,
    today: todayKst,
    monthStart,
    todayVisitors: todayRow.visitors,
    todayPlays: todayRow.plays,
    weekVisitors,
    weekPlays,
    monthVisitors,
    monthPlays,
    totalVisitors: toCount(totals.visitors),
    totalPlays: toCount(totals.plays),
    last31,
    tableReady: true,
    channels,
    payments,
    playPayments,
    playAdEvents,
    errors,
  }
}

export { isMissingRelationError }

export type { RobotDayPoint }
