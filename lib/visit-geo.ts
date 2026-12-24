/**
 * 방문 국가별·언어별 유입 통계 — 공용 타입·순수 계산.
 *
 * - 수집: POST /api/shared/visit 이 Vercel 요청 헤더 `x-vercel-ip-country`(국가)와
 *   클라이언트 선택 언어 `lang`(없으면 `accept-language` 첫 태그)을 `visit_source_logs`
 *   의 `country` / `lang` 컬럼에 남긴다.
 * - 집계: GET /api/operator/visit-stats 가 `countries` / `languages` 로 내려 주고,
 *   마스터 화면(`components/visit-geo-stats.tsx`)이 「국가별 유입」 카드에 그린다.
 *
 * 기준은 기존 출처 통계와 같다 — Asia/Seoul 날짜, 출처 3종(7161 / 2286 / web)만,
 * 같은 기간 같은 값이면 같은 visitor_key 는 1명(고유 방문자, UV).
 * 2286 세부 행(2286_popup / 2286_direct)은 같은 방문자가 한 줄 더 남는 것이라 제외한다.
 *
 * DB 스키마·RPC 는 건드리지 않는다. 값이 없는 과거 행은 '알 수 없음'으로 묶는다.
 */

import { isValidVisitDate, shiftVisitDate } from './visit-daily-series'

export type VisitGeoWindowKey = 'daily' | 'last7' | 'weekly' | 'monthly' | 'total'

export const VISIT_GEO_WINDOWS: readonly VisitGeoWindowKey[] = [
  'daily',
  'last7',
  'weekly',
  'monthly',
  'total',
] as const

export type VisitGeoRow = {
  /** ISO 국가코드(예: KR) · 언어 기본코드(예: ko) · 'OTHER'(기타) · 'UNKNOWN'(알 수 없음) */
  key: string
  /** 한국어 이름 (예: 한국 · 한국어 · 기타 · 알 수 없음) */
  name: string
  /** 국기 이모지 (국가만, 없으면 '') */
  flag: string
  /** 고유 방문자 수 */
  count: number
  /** 그 기간 전체 고유 방문자 대비 비중(%) — 소수 첫째 자리 */
  pct: number
}

export type VisitGeoStats = Record<VisitGeoWindowKey, VisitGeoRow[]>

export type VisitGeoBounds = { today: string; weekStart: string; monthStart: string }

export type VisitGeoRawRow = {
  visit_date?: unknown
  source?: unknown
  visitor_key?: unknown
  country?: unknown
  lang?: unknown
}

/** 상위 몇 개까지 따로 보여 줄지 (나머지는 '기타'). */
export const VISIT_GEO_TOP_N = 10

const MAIN_SOURCES = new Set(['7161', '2286', 'web'])

/** Vercel 이 주는 대문자 2글자 ISO 3166-1 alpha-2 코드만 허용. XX(미상) 는 null. */
export function normalizeCountry(raw: unknown): string | null {
  if (typeof raw !== 'string') return null
  const value = raw.trim()
  if (!/^[A-Z]{2}$/.test(value)) return null
  if (value === 'XX' || value === 'ZZ') return null
  return value
}

/** 선택 언어 — 최대 10자, 영문·하이픈만. (예: ko, en, zh-CN) */
export function normalizeLang(raw: unknown): string | null {
  if (typeof raw !== 'string') return null
  const value = raw.trim()
  if (!value || value.length > 10) return null
  if (!/^[A-Za-z][A-Za-z-]*$/.test(value)) return null
  if (value.endsWith('-') || value.includes('--')) return null
  return value
}

/** `accept-language` 첫 태그(예: `ko-KR,ko;q=0.9` → `ko-KR`). 쓸 수 있는 태그가 없으면 null. */
export function langFromAcceptLanguage(header: string | null | undefined): string | null {
  if (!header) return null
  for (const part of header.split(',')) {
    const tag = part.split(';')[0]?.trim()
    if (!tag || tag === '*') continue
    const normalized = normalizeLang(tag)
    if (normalized) return normalized
  }
  return null
}

/** 언어 태그의 기본 코드(소문자) — ko-KR → ko, zh-Hant → zh */
export function primaryLang(tag: string): string {
  return tag.trim().toLowerCase().split('-')[0] ?? ''
}

const COUNTRY_NAMES_KO: Record<string, string> = {
  KR: '한국',
  KP: '북한',
  US: '미국',
  CA: '캐나다',
  MX: '멕시코',
  BR: '브라질',
  AR: '아르헨티나',
  CL: '칠레',
  CO: '콜롬비아',
  PE: '페루',
  VE: '베네수엘라',
  EC: '에콰도르',
  BO: '볼리비아',
  PY: '파라과이',
  UY: '우루과이',
  CN: '중국',
  TW: '대만',
  HK: '홍콩',
  MO: '마카오',
  JP: '일본',
  MN: '몽골',
  VN: '베트남',
  TH: '태국',
  ID: '인도네시아',
  PH: '필리핀',
  MY: '말레이시아',
  SG: '싱가포르',
  MM: '미얀마',
  KH: '캄보디아',
  LA: '라오스',
  BN: '브루나이',
  IN: '인도',
  PK: '파키스탄',
  BD: '방글라데시',
  NP: '네팔',
  LK: '스리랑카',
  BT: '부탄',
  MV: '몰디브',
  AF: '아프가니스탄',
  IR: '이란',
  IQ: '이라크',
  SA: '사우디아라비아',
  AE: '아랍에미리트',
  QA: '카타르',
  KW: '쿠웨이트',
  BH: '바레인',
  OM: '오만',
  YE: '예멘',
  JO: '요르단',
  IL: '이스라엘',
  LB: '레바논',
  SY: '시리아',
  TR: '튀르키예',
  CY: '키프로스',
  GE: '조지아',
  AM: '아르메니아',
  AZ: '아제르바이잔',
  KZ: '카자흐스탄',
  UZ: '우즈베키스탄',
  KG: '키르기스스탄',
  TJ: '타지키스탄',
  TM: '투르크메니스탄',
  GB: '영국',
  IE: '아일랜드',
  FR: '프랑스',
  DE: '독일',
  IT: '이탈리아',
  ES: '스페인',
  PT: '포르투갈',
  NL: '네덜란드',
  BE: '벨기에',
  LU: '룩셈부르크',
  CH: '스위스',
  AT: '오스트리아',
  SE: '스웨덴',
  NO: '노르웨이',
  DK: '덴마크',
  FI: '핀란드',
  IS: '아이슬란드',
  PL: '폴란드',
  CZ: '체코',
  SK: '슬로바키아',
  HU: '헝가리',
  RO: '루마니아',
  BG: '불가리아',
  GR: '그리스',
  HR: '크로아티아',
  SI: '슬로베니아',
  RS: '세르비아',
  BA: '보스니아 헤르체고비나',
  ME: '몬테네그로',
  MK: '북마케도니아',
  AL: '알바니아',
  EE: '에스토니아',
  LV: '라트비아',
  LT: '리투아니아',
  UA: '우크라이나',
  BY: '벨라루스',
  MD: '몰도바',
  RU: '러시아',
  AU: '호주',
  NZ: '뉴질랜드',
  FJ: '피지',
  PG: '파푸아뉴기니',
  EG: '이집트',
  MA: '모로코',
  DZ: '알제리',
  TN: '튀니지',
  LY: '리비아',
  SD: '수단',
  ET: '에티오피아',
  KE: '케냐',
  TZ: '탄자니아',
  UG: '우간다',
  RW: '르완다',
  BI: '부룬디',
  SO: '소말리아',
  NG: '나이지리아',
  GH: '가나',
  CI: '코트디부아르',
  SN: '세네갈',
  ML: '말리',
  BF: '부르키나파소',
  NE: '니제르',
  TD: '차드',
  CM: '카메룬',
  GA: '가봉',
  CG: '콩고 공화국',
  CD: '콩고 민주 공화국',
  AO: '앙골라',
  ZM: '잠비아',
  ZW: '짐바브웨',
  MW: '말라위',
  MZ: '모잠비크',
  BW: '보츠와나',
  NA: '나미비아',
  ZA: '남아프리카 공화국',
  MG: '마다가스카르',
  MU: '모리셔스',
  HT: '아이티',
  DO: '도미니카 공화국',
  CU: '쿠바',
  JM: '자메이카',
  TT: '트리니다드 토바고',
  PA: '파나마',
  CR: '코스타리카',
  GT: '과테말라',
  HN: '온두라스',
  SV: '엘살바도르',
  NI: '니카라과',
  BZ: '벨리즈',
  PR: '푸에르토리코',
}

const LANG_NAMES_KO: Record<string, string> = {
  ko: '한국어',
  en: '영어',
  ja: '일본어',
  zh: '중국어',
  es: '스페인어',
  fr: '프랑스어',
  de: '독일어',
  pt: '포르투갈어',
  hi: '힌디어',
  vi: '베트남어',
  th: '태국어',
  id: '인도네시아어',
  tl: '필리핀어',
  tr: '튀르키예어',
  ar: '아랍어',
  bn: '벵골어',
  ru: '러시아어',
  it: '이탈리아어',
  nl: '네덜란드어',
  pl: '폴란드어',
  uk: '우크라이나어',
  fa: '페르시아어',
  ms: '말레이어',
  ur: '우르두어',
  ta: '타밀어',
  te: '텔루구어',
  mr: '마라티어',
  gu: '구자라트어',
  kn: '칸나다어',
  ml: '말라얄람어',
  my: '버마어',
  km: '크메르어',
  lo: '라오어',
  ne: '네팔어',
  si: '신할라어',
  he: '히브리어',
  el: '그리스어',
  sv: '스웨덴어',
  no: '노르웨이어',
  nb: '노르웨이어',
  da: '덴마크어',
  fi: '핀란드어',
  cs: '체코어',
  hu: '헝가리어',
  ro: '루마니아어',
  bg: '불가리아어',
  sr: '세르비아어',
  hr: '크로아티아어',
  sk: '슬로바키아어',
  sl: '슬로베니아어',
  lt: '리투아니아어',
  lv: '라트비아어',
  et: '에스토니아어',
  ca: '카탈루냐어',
  eu: '바스크어',
  gl: '갈리시아어',
  sw: '스와힐리어',
  am: '암하라어',
  ha: '하우사어',
  yo: '요루바어',
  ig: '이보어',
  zu: '줄루어',
  af: '아프리칸스어',
  kk: '카자흐어',
  uz: '우즈베크어',
  az: '아제르바이잔어',
  ka: '조지아어',
  hy: '아르메니아어',
  mn: '몽골어',
  ps: '파슈토어',
  ku: '쿠르드어',
  ceb: '세부아노어',
  jv: '자바어',
  su: '순다어',
}

/** ISO alpha-2 → 국기 이모지 (모르는 코드는 ''). */
export function countryFlag(code: string): string {
  if (!/^[A-Z]{2}$/.test(code)) return ''
  return String.fromCodePoint(...[...code].map((ch) => 0x1f1e6 + (ch.charCodeAt(0) - 65)))
}

export function countryNameKo(code: string): string {
  return COUNTRY_NAMES_KO[code] ?? code
}

export function languageNameKo(base: string): string {
  return LANG_NAMES_KO[base] ?? base
}

type Buckets = {
  known: Map<string, Set<string>>
  unknown: Set<string>
  all: Set<string>
}

function emptyBuckets(): Buckets {
  return { known: new Map(), unknown: new Set(), all: new Set() }
}

function addToBuckets(buckets: Buckets, value: string | null, visitorKey: string): void {
  buckets.all.add(visitorKey)
  if (!value) {
    buckets.unknown.add(visitorKey)
    return
  }
  let set = buckets.known.get(value)
  if (!set) {
    set = new Set<string>()
    buckets.known.set(value, set)
  }
  set.add(visitorKey)
}

function pctOf(count: number, total: number): number {
  if (!Number.isFinite(total) || total <= 0) return 0
  return Math.round((count / total) * 1000) / 10
}

function finalize(
  buckets: Buckets,
  labels: (key: string) => { name: string; flag: string }
): VisitGeoRow[] {
  const total = buckets.all.size
  const entries = Array.from(buckets.known.entries())
    .map(([key, set]) => ({ key, set, count: set.size }))
    .sort((a, b) => b.count - a.count || a.key.localeCompare(b.key))

  const top = entries.slice(0, VISIT_GEO_TOP_N)
  const rest = entries.slice(VISIT_GEO_TOP_N)

  const rows: VisitGeoRow[] = top.map((entry) => {
    const label = labels(entry.key)
    return {
      key: entry.key,
      name: label.name,
      flag: label.flag,
      count: entry.count,
      pct: pctOf(entry.count, total),
    }
  })

  if (rest.length > 0) {
    const union = new Set<string>()
    for (const entry of rest) {
      for (const visitorKey of entry.set) union.add(visitorKey)
    }
    rows.push({
      key: 'OTHER',
      name: '기타',
      flag: '',
      count: union.size,
      pct: pctOf(union.size, total),
    })
  }

  if (buckets.unknown.size > 0) {
    rows.push({
      key: 'UNKNOWN',
      name: '알 수 없음',
      flag: '',
      count: buckets.unknown.size,
      pct: pctOf(buckets.unknown.size, total),
    })
  }

  return rows
}

function emptyStats(): VisitGeoStats {
  return { daily: [], last7: [], weekly: [], monthly: [], total: [] }
}

/**
 * `visit_source_logs` 행들 → 기간(오늘 / 최근 7일 / 이번 주 / 이번 달 / 전체)별
 * 국가·언어 고유 방문자 순위(상위 10개 + 기타 + 알 수 없음).
 */
export function buildVisitGeoStats(
  rows: readonly VisitGeoRawRow[],
  bounds: VisitGeoBounds
): { countries: VisitGeoStats; languages: VisitGeoStats } {
  const last7Start = shiftVisitDate(bounds.today, -6)

  const countryBuckets: Record<VisitGeoWindowKey, Buckets> = {
    daily: emptyBuckets(),
    last7: emptyBuckets(),
    weekly: emptyBuckets(),
    monthly: emptyBuckets(),
    total: emptyBuckets(),
  }
  const langBuckets: Record<VisitGeoWindowKey, Buckets> = {
    daily: emptyBuckets(),
    last7: emptyBuckets(),
    weekly: emptyBuckets(),
    monthly: emptyBuckets(),
    total: emptyBuckets(),
  }

  for (const raw of rows) {
    if (!raw || typeof raw !== 'object') continue
    const source = String(raw.source ?? '')
    if (!MAIN_SOURCES.has(source)) continue
    const visitorKey = raw.visitor_key != null ? String(raw.visitor_key).trim() : ''
    if (!visitorKey) continue
    const date = String(raw.visit_date ?? '').slice(0, 10)
    if (!isValidVisitDate(date)) continue

    const country = normalizeCountry(raw.country)
    const langTag = normalizeLang(raw.lang)
    const lang = langTag ? primaryLang(langTag) || null : null

    const windows: VisitGeoWindowKey[] = ['total']
    if (date <= bounds.today) {
      if (date >= bounds.monthStart) windows.push('monthly')
      if (date >= bounds.weekStart) windows.push('weekly')
      if (date >= last7Start) windows.push('last7')
      if (date === bounds.today) windows.push('daily')
    }

    for (const w of windows) {
      addToBuckets(countryBuckets[w], country, visitorKey)
      addToBuckets(langBuckets[w], lang, visitorKey)
    }
  }

  const countries = emptyStats()
  const languages = emptyStats()
  const countryLabels = (code: string) => ({ name: countryNameKo(code), flag: countryFlag(code) })
  const langLabels = (base: string) => ({ name: languageNameKo(base), flag: '' })

  for (const w of VISIT_GEO_WINDOWS) {
    countries[w] = finalize(countryBuckets[w], countryLabels)
    languages[w] = finalize(langBuckets[w], langLabels)
  }

  return { countries, languages }
}

/** 집계 응답에 국가·언어 데이터가 없을 때(구버전·컬럼 미적용) 쓰는 빈 값. */
export function emptyVisitGeoStats(): { countries: VisitGeoStats; languages: VisitGeoStats } {
  return { countries: emptyStats(), languages: emptyStats() }
}
