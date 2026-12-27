import type { NextRequest } from 'next/server'
import { createSupabaseAdmin, hasSupabaseServiceRole } from '@/lib/supabase-admin'
import { adminJson, kstBounds, requirePlayAdmin } from '@/lib/play-admin-http'
import { countryFlag, countryNameKo, languageNameKo } from '@/lib/country-names-ko'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

type SourceWindowStats = { daily: number; yesterday: number; weekly: number; monthly: number; total: number }
type WindowKey = keyof SourceWindowStats

const MAIN_SOURCES = ['play', '7161', '2286', 'web'] as const
const DETAIL_SOURCES = ['2286_popup', '2286_direct'] as const
const ALL_SOURCES = [...MAIN_SOURCES, ...DETAIL_SOURCES] as const
type SourceKey = (typeof ALL_SOURCES)[number]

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

/** 60초 메모리 캐시(인스턴스별) — 대시보드 새로고침 부하 완화. */
let cache: { at: number; payload: unknown } | null = null
const CACHE_MS = 60_000

function emptySets(): Record<WindowKey, Set<string>> {
  return { daily: new Set(), yesterday: new Set(), weekly: new Set(), monthly: new Set(), total: new Set() }
}

function addToWindows(sets: Record<WindowKey, Set<string>>, key: string, visitDate: string, b: ReturnType<typeof kstBounds>) {
  sets.total.add(key)
  if (visitDate >= b.monthStart && visitDate <= b.today) sets.monthly.add(key)
  if (visitDate >= b.weekStart && visitDate <= b.today) sets.weekly.add(key)
  if (visitDate === b.today) sets.daily.add(key)
  if (visitDate === b.yesterday) sets.yesterday.add(key)
}

function toStats(sets: Record<WindowKey, Set<string>>): SourceWindowStats {
  return { daily: sets.daily.size, yesterday: sets.yesterday.size, weekly: sets.weekly.size, monthly: sets.monthly.size, total: sets.total.size }
}

/**
 * visit_logs 에서 하루(KST) 고유 방문자 수를 센다.
 * get_shared_visit_stats RPC 와 같은 방문자 키 규칙을 그대로 쓴다:
 *   user_code 가 있으면 'code:' + upper(trim(user_code)), 없으면 'nick:' + lower(trim(nickname)).
 */
async function countVisitLogsDay(admin: ReturnType<typeof createSupabaseAdmin>, ymd: string): Promise<number> {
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

function shiftDate(ymd: string, days: number): string {
  const d = new Date(`${ymd}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

function pctOf(count: number, total: number): number {
  if (!Number.isFinite(total) || total <= 0) return 0
  return Math.round((count / total) * 1000) / 10
}

async function fetchAllSourceRows(admin: ReturnType<typeof createSupabaseAdmin>): Promise<SourceLogRow[]> {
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

function buildGeo(rows: SourceLogRow[], pick: (row: SourceLogRow) => string | null, label: (key: string) => { name: string; flag: string }, unknownName: string) {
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
  const out = top.map((e) => {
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

/** GET /api/play/admin/overview — 방문자 현황(일간/주간/월간/누적 · 14일 추이 · 채널별 · 국가/언어). */
export async function GET(request: NextRequest) {
  const denied = requirePlayAdmin(request)
  if (denied) return denied
  if (!hasSupabaseServiceRole()) return adminJson({ error: 'SERVICE_ROLE_MISSING' }, 503)

  if (cache && Date.now() - cache.at < CACHE_MS) {
    return adminJson({ ...(cache.payload as object), cached: true })
  }

  try {
    const admin = createSupabaseAdmin()
    const bounds = kstBounds()

    // 1) visit_logs 전체 방문자 수(사이트 공용 RPC — 홈·Pi·Play 모두 합산)
    const statsRes = await admin.rpc('get_shared_visit_stats', {
      p_today: bounds.today,
      p_week_start: bounds.weekStart,
      p_month_start: bounds.monthStart,
    })
    let visitLogs = { daily: 0, yesterday: 0, weekly: 0, monthly: 0, total: 0 }
    if (!statsRes.error && statsRes.data) {
      const row = (Array.isArray(statsRes.data) ? statsRes.data[0] : statsRes.data) as Record<string, unknown>
      visitLogs = {
        daily: Number(row?.daily) || 0,
        yesterday: 0,
        weekly: Number(row?.weekly) || 0,
        monthly: Number(row?.monthly) || 0,
        total: Number(row?.total) || 0,
      }
    } else if (statsRes.error) {
      console.warn('[play/admin/overview] visit stats rpc failed', statsRes.error.message)
    }

    // 1-b) 전일(어제, KST) 전체 고유 방문자 — RPC 는 오늘만 돌려주므로 visit_logs 를 같은 키 규칙으로 센다.
    try {
      visitLogs.yesterday = await countVisitLogsDay(admin, bounds.yesterday)
    } catch (err) {
      console.warn('[play/admin/overview] yesterday visit_logs count failed', err instanceof Error ? err.message : 'error')
    }

    // 2) visit_source_logs 전체 행 → 채널별·추이·국가·언어 집계 (service_role)
    let rows: SourceLogRow[] = []
    let sourceTableError: string | null = null
    try {
      rows = await fetchAllSourceRows(admin)
    } catch (err) {
      sourceTableError = err instanceof Error ? err.message : 'source table read failed'
      console.warn('[play/admin/overview] source rows failed', sourceTableError)
    }

    const bySourceSets = {} as Record<SourceKey, Record<WindowKey, Set<string>>>
    for (const s of ALL_SOURCES) bySourceSets[s] = emptySets()

    const seriesStart = shiftDate(bounds.today, -(SERIES_DAYS - 1))
    const seriesDates: string[] = []
    for (let i = 0; i < SERIES_DAYS; i += 1) seriesDates.push(shiftDate(seriesStart, i))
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
    let firstPlayRowAt: string | null = null

    for (const row of rows) {
      const visitDate = String(row.visit_date ?? '').slice(0, 10)
      const key = String(row.visitor_key ?? '').trim()
      const source = String(row.source ?? '') as SourceKey
      if (!key) continue
      if ((ALL_SOURCES as readonly string[]).includes(source)) {
        addToWindows(bySourceSets[source], key, visitDate, bounds)
      }
      if (source === 'play' && (!firstPlayDate || visitDate < firstPlayDate)) firstPlayDate = visitDate
      if ((MAIN_SOURCES as readonly string[]).includes(source)) {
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
    void firstPlayRowAt

    const bySource = {} as Record<SourceKey, SourceWindowStats>
    for (const s of ALL_SOURCES) bySource[s] = toStats(bySourceSets[s])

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

    const payload = {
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
    cache = { at: Date.now(), payload }
    return adminJson(payload)
  } catch (err) {
    console.error('[play/admin/overview] error', err instanceof Error ? err.message : 'error')
    return adminJson({ error: 'Failed to load overview' }, 500)
  }
}
