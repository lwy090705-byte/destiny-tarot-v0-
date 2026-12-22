/**
 * 일별 유입 추이(`visit_source_logs`) 공용 타입·순수 계산.
 *
 * - 서버 라우트 `GET /api/operator/visit-stats` 가 `dailySeries` 로 내려 주고,
 * - 마스터 화면(`components/visit-source-charts.tsx`)이 그대로 받아 꺾은선 그래프를 그린다.
 *
 * DB 스키마·RPC 는 건드리지 않는다. 날짜는 전부 Asia/Seoul(KST) 달력 날짜(YYYY-MM-DD) 기준이다.
 */

export type VisitDailySourceKey =
  | '7161'
  | '2286'
  | 'web'
  | '2286_popup'
  | '2286_direct'

export const VISIT_DAILY_SOURCES: readonly VisitDailySourceKey[] = [
  '7161',
  '2286',
  'web',
  '2286_popup',
  '2286_direct',
] as const

export type VisitDailyPoint = {
  /** KST 달력 날짜 YYYY-MM-DD */
  date: string
  /** 8위 App Studio 앱(7161) 고유 방문자 */
  '7161': number
  /** 정식 메인넷(2286) 고유 방문자 */
  '2286': number
  /** 일반 웹(www) 고유 방문자 */
  web: number
  /** 2286 세부 — 8위 앱 안내 팝업 경유 */
  '2286_popup': number
  /** 2286 세부 — 팝업 없이 직접 진입 */
  '2286_direct': number
  /** 그날 8위 → 신버전 전환율(%) — 7161 이 0명이면 null */
  conversionRate: number | null
}

/** 일별 시리즈가 아무리 오래 쌓여도 한 번에 내려 주는 최대 일수(약 1년). */
export const VISIT_DAILY_SERIES_MAX_DAYS = 366

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

export function isValidVisitDate(value: unknown): value is string {
  if (typeof value !== 'string') return false
  const ymd = value.slice(0, 10)
  return DATE_RE.test(ymd) && !Number.isNaN(new Date(`${ymd}T00:00:00Z`).getTime())
}

/** YYYY-MM-DD 기준으로 며칠 이동한 날짜. (UTC 달력 연산 — DST 없음) */
export function shiftVisitDate(ymd: string, days: number): string {
  const d = new Date(`${ymd}T00:00:00Z`)
  if (Number.isNaN(d.getTime())) return ymd
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

/** from ~ to (양끝 포함) 날짜 목록 — 빠진 날도 0 으로 채우기 위해 하루 단위로 만든다. */
export function enumerateVisitDates(fromDate: string, toDate: string): string[] {
  if (!isValidVisitDate(fromDate) || !isValidVisitDate(toDate) || fromDate > toDate) return []
  const out: string[] = []
  let cur = fromDate
  for (let guard = 0; guard < 4000 && cur <= toDate; guard += 1) {
    out.push(cur)
    cur = shiftVisitDate(cur, 1)
  }
  return out
}

/** 8위 → 신버전 전환율(%). 분모가 0이면 null. 소수 첫째 자리까지. */
export function computeVisitConversionRate(to: number, from: number): number | null {
  if (!Number.isFinite(from) || from <= 0) return null
  return Math.round((to / from) * 1000) / 10
}

export type VisitDailyRawRow = {
  visit_date?: unknown
  source?: unknown
  visitor_key?: unknown
}

/**
 * `visit_source_logs` 행들 → 날짜별·출처별 고유 방문자(UV) 시리즈.
 *
 * fromDate~toDate 사이에서 DB 에 행이 하나도 없는 날짜도 0 으로 채워
 * 하루도 끊기지 않게 오래된 순 → 오늘 순으로 반환한다.
 * (RPC 와 같은 기준: source 5종, 빈 visitor_key 제외, 같은 날 같은 출처의 같은 visitor_key 는 1명)
 */
export function buildVisitDailySeries(
  rows: readonly VisitDailyRawRow[],
  fromDate: string,
  toDate: string
): VisitDailyPoint[] {
  const dates = enumerateVisitDates(fromDate, toDate)
  if (dates.length === 0) return []

  const indexByDate = new Map<string, number>()
  dates.forEach((date, i) => indexByDate.set(date, i))

  const daySets: Record<VisitDailySourceKey, Set<string>>[] = dates.map(() => ({
    '7161': new Set<string>(),
    '2286': new Set<string>(),
    web: new Set<string>(),
    '2286_popup': new Set<string>(),
    '2286_direct': new Set<string>(),
  }))

  for (const raw of rows) {
    if (!raw || typeof raw !== 'object') continue
    const source = String(raw.source ?? '') as VisitDailySourceKey
    if (!VISIT_DAILY_SOURCES.includes(source)) continue
    const key = raw.visitor_key != null ? String(raw.visitor_key).trim() : ''
    if (!key) continue
    const date = String(raw.visit_date ?? '').slice(0, 10)
    const idx = indexByDate.get(date)
    if (idx == null) continue
    daySets[idx][source].add(key)
  }

  return dates.map((date, i) => {
    const sets = daySets[i]
    const c7161 = sets['7161'].size
    const c2286 = sets['2286'].size
    return {
      date,
      '7161': c7161,
      '2286': c2286,
      web: sets.web.size,
      '2286_popup': sets['2286_popup'].size,
      '2286_direct': sets['2286_direct'].size,
      conversionRate: computeVisitConversionRate(c2286, c7161),
    }
  })
}
