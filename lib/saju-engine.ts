/**
 * 사주(四柱) 만세력 엔진
 * ─────────────────────────────────────────────────────────────
 * 기존 `lib/saju.ts`의 간략식 계산(입춘·절기·60갑자 미반영)을 대체하는
 * 실제 만세력 기반 계산 모듈. UI와 무관하게 순수 계산만 담당한다.
 *
 * 구현 범위
 *  1. 태양 황경(Meeus, 저정밀)으로 24절기 경계를 계산 → 월주/년주 절입 반영
 *  2. 일진은 율리우스일(JDN) 기반 60갑자로 계산 (1900~2100 유효)
 *  3. 시주는 오서둔(五鼠遁), 23시 이후는 다음 날 일진(조자시) 규칙
 *  4. 음력 → 양력 변환 (1900~2050 음력 테이블)
 *  5. 지장간(支藏干) 포함 8글자, 오행 가중 점수, 신강/신약, 십성 분포
 *  6. 대운(大運) 순역·기산 나이·10년 주기 간지
 *  7. 세운/월운 간지, 원국과의 합(合)·충(沖) 관계, 대표 신살
 *
 * 주의: 표준시(동경 135도) 기준이며 진태양시 보정은 하지 않는다.
 * 값은 모두 결정적(deterministic)이며 같은 입력에는 같은 결과를 돌려준다.
 */

export type Element = 'wood' | 'fire' | 'earth' | 'metal' | 'water'
export type YinYang = 'yang' | 'yin'
export type TenGod =
  | '비견'
  | '겁재'
  | '식신'
  | '상관'
  | '편재'
  | '정재'
  | '편관'
  | '정관'
  | '편인'
  | '정인'

export type TenGodGroup = 'peer' | 'output' | 'wealth' | 'authority' | 'resource'
export type StrengthLevel = 'veryStrong' | 'strong' | 'balanced' | 'weak' | 'veryWeak'

export const STEMS_KR = ['갑', '을', '병', '정', '무', '기', '경', '신', '임', '계'] as const
export const STEMS_HANJA = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'] as const
export const BRANCHES_KR = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'] as const
export const BRANCHES_HANJA = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'] as const

export const STEM_ELEMENTS: Element[] = [
  'wood', 'wood', 'fire', 'fire', 'earth', 'earth', 'metal', 'metal', 'water', 'water',
]
export const BRANCH_ELEMENTS: Element[] = [
  'water', 'earth', 'wood', 'wood', 'earth', 'fire', 'fire', 'earth', 'metal', 'metal', 'earth', 'water',
]

export const ELEMENTS: Element[] = ['wood', 'fire', 'earth', 'metal', 'water']

/** 상생(相生): 목→화→토→금→수→목 */
const GENERATES: Record<Element, Element> = {
  wood: 'fire',
  fire: 'earth',
  earth: 'metal',
  metal: 'water',
  water: 'wood',
}
/** 상극(相剋): 목→토→수→화→금→목 */
const CONTROLS: Record<Element, Element> = {
  wood: 'earth',
  earth: 'water',
  water: 'fire',
  fire: 'metal',
  metal: 'wood',
}

/** 지장간(支藏干) — 여기, 중기, 정기 순 */
const HIDDEN_STEMS: Record<number, number[]> = {
  0: [9],        // 자: 계
  1: [9, 7, 5],  // 축: 계 신 기
  2: [4, 2, 0],  // 인: 무 병 갑
  3: [0, 1],     // 묘: 갑 을
  4: [1, 9, 4],  // 진: 을 계 무
  5: [4, 6, 2],  // 사: 무 경 병
  6: [2, 5, 3],  // 오: 병 기 정
  7: [3, 1, 5],  // 미: 정 을 기
  8: [4, 8, 6],  // 신: 무 임 경
  9: [6, 7],     // 유: 경 신
  10: [7, 3, 4], // 술: 신 정 무
  11: [4, 0, 8], // 해: 무 갑 임
}

const HIDDEN_WEIGHTS_3 = [0.18, 0.32, 0.5]
const HIDDEN_WEIGHTS_2 = [0.35, 0.65]

export interface HiddenStem {
  stemIndex: number
  stem: string
  element: Element
  tenGod: TenGod
  weight: number
}

export interface Pillar {
  stemIndex: number
  branchIndex: number
  stemHanja: string
  branchHanja: string
  stemKr: string
  branchKr: string
  stemElement: Element
  branchElement: Element
  yinYang: YinYang
  /** 일간 기준 십성. 일주(日柱)의 천간은 자기 자신이라 null */
  tenGod: TenGod | null
  hiddenStems: HiddenStem[]
  /** 한자 간지 (예: 丙午) */
  hanja: string
  /** 한글 간지 (예: 병오) */
  korean: string
}

export interface DaewoonPillar {
  index: number
  stemIndex: number
  branchIndex: number
  hanja: string
  korean: string
  stemElement: Element
  branchElement: Element
  tenGod: TenGod
  startAge: number
  endAge: number
}

export interface Daewoon {
  direction: 'forward' | 'backward'
  /** 기산 나이(세) — 3일=1년, 1일=4개월 */
  startAgeYears: number
  startAgeMonths: number
  pillars: DaewoonPillar[]
}

export interface SajuChart {
  input: {
    year: number
    month: number
    day: number
    hour?: number
    isLunar: boolean
    gender: 'male' | 'female'
  }
  /** 실제 계산에 쓰인 양력 날짜 */
  solar: { year: number; month: number; day: number }
  yearPillar: Pillar
  monthPillar: Pillar
  dayPillar: Pillar
  hourPillar: Pillar | null
  /** 사주년(입춘 기준) */
  sajuYear: number
  dayMaster: {
    stemIndex: number
    stem: string
    stemKr: string
    element: Element
    yinYang: YinYang
  }
  /** 0=인월 … 11=축월 */
  monthIndex: number
  monthBranchIndex: number
  season: 'spring' | 'summer' | 'autumn' | 'winter' | 'earth'
  seasonBranch: number
  elementScores: Record<Element, number>
  elementPercent: Record<Element, number>
  /** 가시 8글자 기준 오행 개수 */
  elementCounts: Record<Element, number>
  dominantElement: Element
  missingElements: Element[]
  strength: {
    level: StrengthLevel
    /** 일간을 돕는 기운(비겁+인성) 비율 0~1 */
    supportRatio: number
    /** 계절(월령)이 일간을 돕는지 */
    seasonalSupport: number
  }
  tenGodCounts: Record<TenGod, number>
  tenGodWeights: Record<TenGod, number>
  dominantTenGod: TenGod
  dominantTenGodGroup: TenGodGroup
  /** 간이 억부용신 */
  yongsin: Element
  heesin: Element
  yinYangBalance: { yang: number; yin: number }
  daewoon: Daewoon
  sinsal: string[]
}

// ─── 천문 계산 ────────────────────────────────────────────────────────────────

const RAD = Math.PI / 180

function normalizeDegrees(value: number): number {
  const result = value % 360
  return result < 0 ? result + 360 : result
}

/** 율리우스일. hourKst는 0~23.99 의 한국 표준시각 */
export function toJulianDay(year: number, month: number, day: number, hourKst = 12): number {
  let y = year
  let m = month
  if (m <= 2) {
    y -= 1
    m += 12
  }
  const a = Math.floor(y / 100)
  const b = 2 - a + Math.floor(a / 4)
  return (
    Math.floor(365.25 * (y + 4716)) +
    Math.floor(30.6001 * (m + 1)) +
    day +
    b -
    1524.5 +
    (hourKst - 9) / 24
  )
}

/** 그레고리력 날짜의 율리우스일 번호(정수). 2000-01-01 → 2451545 */
function julianDayNumber(year: number, month: number, day: number): number {
  return Math.floor(toJulianDay(year, month, day, 12) + 0.5)
}

/** 태양 황경(겉보기, 도). Meeus 저정밀식 — 오차 약 0.01도(≈15분) */
export function sunApparentLongitude(jd: number): number {
  const t = (jd - 2451545.0) / 36525
  const meanLongitude = 280.46646 + 36000.76983 * t + 0.0003032 * t * t
  const meanAnomaly = 357.52911 + 35999.05029 * t - 0.0001537 * t * t
  const m = meanAnomaly * RAD
  const center =
    (1.914602 - 0.004817 * t - 0.000014 * t * t) * Math.sin(m) +
    (0.019993 - 0.000101 * t) * Math.sin(2 * m) +
    0.000289 * Math.sin(3 * m)
  const trueLongitude = meanLongitude + center
  const omega = 125.04 - 1934.136 * t
  const lambda = trueLongitude - 0.00569 - 0.00478 * Math.sin(omega * RAD)
  return normalizeDegrees(lambda)
}

/**
 * 절기 월 인덱스 (0=인월 입춘, 1=묘월 경칩, … 11=축월 소한).
 * 節(입춘·경칩·청명…)은 태양 황경 315도에서 15도 간격으로 시작한다.
 */
export function solarMonthIndex(jd: number): number {
  const lambda = sunApparentLongitude(jd)
  return Math.floor(normalizeDegrees(lambda - 315) / 30)
}

/** 다음(forward) 또는 이전(backward) 절입(節) 시각의 율리우스일. 절은 황경 315도에서 30도 간격 */
function findTermBoundary(jd: number, direction: 1 | -1): number {
  const lambda = sunApparentLongitude(jd)
  const offset = normalizeDegrees(lambda - 315)
  const remainder = offset % 30
  const delta =
    direction > 0 ? (remainder === 0 ? 30 : 30 - remainder) : remainder === 0 ? -30 : -remainder
  const target = normalizeDegrees(lambda + delta)
  let estimate = jd + delta / 0.98564736
  for (let i = 0; i < 4; i += 1) {
    const current = sunApparentLongitude(estimate)
    let error = normalizeDegrees(target - current)
    if (error > 180) error -= 360
    estimate += error / 0.98564736
  }
  return estimate
}

// ─── 음력 → 양력 ──────────────────────────────────────────────────────────────

/** 1900~2050 음력 월 정보 (0x8000~ 비트: 1~12월 대소, 하위 4비트: 윤달, 0x10000: 윤달 30일) */
const LUNAR_INFO = [
  0x04bd8, 0x04ae0, 0x0a570, 0x054d5, 0x0d260, 0x0d950, 0x16554, 0x056a0, 0x09ad0, 0x055d2, // 1900
  0x04ae0, 0x0a5b6, 0x0a4d0, 0x0d250, 0x1d255, 0x0b540, 0x0d6a0, 0x0ada2, 0x095b0, 0x14977, // 1910
  0x04970, 0x0a4b0, 0x0b4b5, 0x06a50, 0x06d40, 0x1ab54, 0x02b60, 0x09570, 0x052f2, 0x04970, // 1920
  0x06566, 0x0d4a0, 0x0ea50, 0x06e95, 0x05ad0, 0x02b60, 0x186e3, 0x092e0, 0x1c8d7, 0x0c950, // 1930
  0x0d4a0, 0x1d8a6, 0x0b550, 0x056a0, 0x1a5b4, 0x025d0, 0x092d0, 0x0d2b2, 0x0a950, 0x0b557, // 1940
  0x06ca0, 0x0b550, 0x15355, 0x04da0, 0x0a5b0, 0x14573, 0x052b0, 0x0a9a8, 0x0e950, 0x06aa0, // 1950
  0x0aea6, 0x0ab50, 0x04b60, 0x0aae4, 0x0a570, 0x05260, 0x0f263, 0x0d950, 0x05b57, 0x056a0, // 1960
  0x096d0, 0x04dd5, 0x04ad0, 0x0a4d0, 0x0d4d4, 0x0d250, 0x0d558, 0x0b540, 0x0b6a0, 0x195a6, // 1970
  0x095b0, 0x049b0, 0x0a974, 0x0a4b0, 0x0b27a, 0x06a50, 0x06d40, 0x0af46, 0x0ab60, 0x09570, // 1980
  0x04af5, 0x04970, 0x064b0, 0x074a3, 0x0ea50, 0x06b58, 0x055c0, 0x0ab60, 0x096d5, 0x092e0, // 1990
  0x0c960, 0x0d954, 0x0d4a0, 0x0da50, 0x07552, 0x056a0, 0x0abb7, 0x025d0, 0x092d0, 0x0cab5, // 2000
  0x0a950, 0x0b4a0, 0x0baa4, 0x0ad50, 0x055d9, 0x04ba0, 0x0a5b0, 0x15176, 0x052b0, 0x0a930, // 2010
  0x07954, 0x06aa0, 0x0ad50, 0x05b52, 0x04b60, 0x0a6e6, 0x0a4e0, 0x0d260, 0x0ea65, 0x0d530, // 2020
  0x05aa0, 0x076a3, 0x096d0, 0x04afb, 0x04ad0, 0x0a4d0, 0x1d0b6, 0x0d250, 0x0d520, 0x0dd45, // 2030
  0x0b5a0, 0x056d0, 0x055b2, 0x049b0, 0x0a577, 0x0a4b0, 0x0aa50, 0x1b255, 0x06d20, 0x0ada0, // 2040
  0x14b63, 0x09370, 0x049f8, 0x04970, 0x064b0, 0x168a6, 0x0ea50, 0x06b20, 0x1a6c4, 0x0aae0, // 2050
]

const LUNAR_EPOCH = julianDayNumber(1900, 1, 31) // 음력 1900-01-01

function lunarLeapMonth(year: number): number {
  const info = LUNAR_INFO[year - 1900]
  return info === undefined ? 0 : info & 0xf
}

function lunarLeapDays(year: number): number {
  if (!lunarLeapMonth(year)) return 0
  const info = LUNAR_INFO[year - 1900]
  return info !== undefined && info & 0x10000 ? 30 : 29
}

function lunarMonthDays(year: number, month: number): number {
  const info = LUNAR_INFO[year - 1900]
  if (info === undefined) return 29
  return info & (0x10000 >> month) ? 30 : 29
}

function lunarYearDays(year: number): number {
  let sum = 348
  const info = LUNAR_INFO[year - 1900]
  if (info === undefined) return 354
  for (let bit = 0x8000; bit > 0x8; bit >>= 1) {
    if (info & bit) sum += 1
  }
  return sum + lunarLeapDays(year)
}

function fromJulianDayNumber(jdn: number): { year: number; month: number; day: number } {
  // Meeus, Astronomical Algorithms ch.7 (그레고리력)
  const z = Math.floor(jdn + 0.5)
  let a = z
  if (z >= 2299161) {
    const alpha = Math.floor((z - 1867216.25) / 36524.25)
    a = z + 1 + alpha - Math.floor(alpha / 4)
  }
  const b = a + 1524
  const c = Math.floor((b - 122.1) / 365.25)
  const d = Math.floor(365.25 * c)
  const e = Math.floor((b - d) / 30.6001)
  const day = b - d - Math.floor(30.6001 * e)
  const month = e < 14 ? e - 1 : e - 13
  const year = month > 2 ? c - 4716 : c - 4715
  return { year, month, day }
}

export interface LunarDate {
  year: number
  month: number
  day: number
  isLeapMonth: boolean
}

/** 음력 → 양력. 지원 범위(1900~2050)를 벗어나면 null */
export function lunarToSolar(
  year: number,
  month: number,
  day: number,
  isLeapMonth = false
): { year: number; month: number; day: number } | null {
  if (year < 1900 || year >= 1900 + LUNAR_INFO.length) return null
  if (month < 1 || month > 12 || day < 1 || day > 30) return null
  const leap = lunarLeapMonth(year)
  if (isLeapMonth && leap !== month) return null

  let offset = 0
  for (let y = 1900; y < year; y += 1) offset += lunarYearDays(y)
  for (let m = 1; m < month; m += 1) {
    offset += lunarMonthDays(year, m)
    if (leap === m) offset += lunarLeapDays(year)
  }
  if (isLeapMonth && leap === month) offset += lunarMonthDays(year, month)
  offset += day - 1
  return fromJulianDayNumber(LUNAR_EPOCH + offset)
}

/** 양력 → 음력 (표시·검증용) */
export function solarToLunar(
  year: number,
  month: number,
  day: number
): LunarDate | null {
  const jdn = julianDayNumber(year, month, day)
  let offset = jdn - LUNAR_EPOCH
  if (offset < 0) return null
  let lunarYear = 1900
  while (lunarYear < 1900 + LUNAR_INFO.length) {
    const yearLength = lunarYearDays(lunarYear)
    if (offset < yearLength) break
    offset -= yearLength
    lunarYear += 1
  }
  if (lunarYear >= 1900 + LUNAR_INFO.length) return null
  const leap = lunarLeapMonth(lunarYear)
  let lunarMonth = 1
  let isLeapMonth = false
  while (lunarMonth <= 12) {
    const length = lunarMonthDays(lunarYear, lunarMonth)
    if (offset < length) break
    offset -= length
    if (leap === lunarMonth) {
      const leapLength = lunarLeapDays(lunarYear)
      if (offset < leapLength) {
        isLeapMonth = true
        break
      }
      offset -= leapLength
    }
    lunarMonth += 1
  }
  return { year: lunarYear, month: lunarMonth, day: offset + 1, isLeapMonth }
}

// ─── 사주 계산 ────────────────────────────────────────────────────────────────

export interface ComputeSajuOptions {
  isLunar?: boolean
  /** 23시 이후를 다음 날 일진으로 볼지 (기본 true: 조자시) */
  jaSiNextDay?: boolean
  /** 대운 순역 판정에 사용 (기본 male) */
  gender?: 'male' | 'female'
}

function pillarFromIndexes(
  stemIndex: number,
  branchIndex: number,
  dayMasterStemIndex: number,
  isDayPillar: boolean
): Pillar {
  const stem: number = ((stemIndex % 10) + 10) % 10
  const branch: number = ((branchIndex % 12) + 12) % 12
  const stemElement = STEM_ELEMENTS[stem]
  const hidden = HIDDEN_STEMS[branch] ?? []
  const weights = hidden.length === 3 ? HIDDEN_WEIGHTS_3 : hidden.length === 2 ? HIDDEN_WEIGHTS_2 : [1]
  const hiddenStems: HiddenStem[] = hidden.map((h, i) => ({
    stemIndex: h,
    stem: STEMS_HANJA[h],
    element: STEM_ELEMENTS[h],
    tenGod: tenGodOf(dayMasterStemIndex, h),
    weight: weights[i] ?? 0,
  }))
  return {
    stemIndex: stem,
    branchIndex: branch,
    stemHanja: STEMS_HANJA[stem],
    branchHanja: BRANCHES_HANJA[branch],
    stemKr: STEMS_KR[stem],
    branchKr: BRANCHES_KR[branch],
    stemElement,
    branchElement: BRANCH_ELEMENTS[branch],
    yinYang: stem % 2 === 0 ? 'yang' : 'yin',
    tenGod: isDayPillar ? null : tenGodOf(dayMasterStemIndex, stem),
    hiddenStems,
    hanja: `${STEMS_HANJA[stem]}${BRANCHES_HANJA[branch]}`,
    korean: `${STEMS_KR[stem]}${BRANCHES_KR[branch]}`,
  }
}

/** 일간(dayMaster) 기준 target 천간의 십성 */
export function tenGodOf(dayMasterStemIndex: number, targetStemIndex: number): TenGod {
  const dm = STEM_ELEMENTS[dayMasterStemIndex]
  const target = STEM_ELEMENTS[targetStemIndex]
  const samePolarity = dayMasterStemIndex % 2 === targetStemIndex % 2
  if (dm === target) return samePolarity ? '비견' : '겁재'
  if (GENERATES[dm] === target) return samePolarity ? '식신' : '상관'
  if (CONTROLS[dm] === target) return samePolarity ? '편재' : '정재'
  if (CONTROLS[target] === dm) return samePolarity ? '편관' : '정관'
  return samePolarity ? '편인' : '정인'
}

export function tenGodGroupOf(tenGod: TenGod): TenGodGroup {
  switch (tenGod) {
    case '비견':
    case '겁재':
      return 'peer'
    case '식신':
    case '상관':
      return 'output'
    case '편재':
    case '정재':
      return 'wealth'
    case '편관':
    case '정관':
      return 'authority'
    default:
      return 'resource'
  }
}

/** 사주년(입춘 기준)과 절기 월 인덱스 */
function resolveSajuYearMonth(
  solar: { year: number; month: number; day: number },
  hourKst: number
): { sajuYear: number; monthIndex: number; jd: number } {
  const jd = toJulianDay(solar.year, solar.month, solar.day, hourKst)
  const monthIndex = solarMonthIndex(jd)
  // 12월(자월)은 그 해, 1~2월의 자/축월은 전년도 사주년
  const sajuYear = solar.month <= 2 && monthIndex >= 10 ? solar.year - 1 : solar.year
  return { sajuYear, monthIndex, jd }
}

/** 특정 연도의 세운 간지 */
export function sewoonPillar(year: number): { stemIndex: number; branchIndex: number; hanja: string; korean: string } {
  const index = ((year - 4) % 60 + 60) % 60
  const stemIndex = index % 10
  const branchIndex = index % 12
  return {
    stemIndex,
    branchIndex,
    hanja: `${STEMS_HANJA[stemIndex]}${BRANCHES_HANJA[branchIndex]}`,
    korean: `${STEMS_KR[stemIndex]}${BRANCHES_KR[branchIndex]}`,
  }
}

/** 해당 달(1~12)의 월운 간지 — 절기 중순(20일) 기준 */
export function wolwoonPillar(
  year: number,
  month: number
): { stemIndex: number; branchIndex: number; hanja: string; korean: string } {
  const safeMonth = Math.min(12, Math.max(1, month))
  const day = 20
  const { monthIndex, sajuYear } = resolveSajuYearMonth({ year, month: safeMonth, day }, 12)
  // 1~2월의 자/축월은 입춘 전이라 전년도 세운의 천간에서 월간을 끌어낸다(오호둔).
  const yearStemIndex = sewoonPillar(sajuYear).stemIndex
  const stemIndex = (yearStemIndex * 2 + monthIndex + 2) % 10
  const branchIndex = (monthIndex + 2) % 12
  return {
    stemIndex,
    branchIndex,
    hanja: `${STEMS_HANJA[stemIndex]}${BRANCHES_HANJA[branchIndex]}`,
    korean: `${STEMS_KR[stemIndex]}${BRANCHES_KR[branchIndex]}`,
  }
}

const SEASON_BY_BRANCH: Record<number, SajuChart['season']> = {
  0: 'winter', 1: 'earth', 2: 'spring', 3: 'spring', 4: 'earth', 5: 'summer',
  6: 'summer', 7: 'earth', 8: 'autumn', 9: 'autumn', 10: 'earth', 11: 'winter',
}

/** 지지 → 계절 키 (해석 모듈에서 사용) */
export function seasonKeyOfBranch(branchIndex: number): SajuChart['season'] {
  return SEASON_BY_BRANCH[((branchIndex % 12) + 12) % 12] ?? 'earth'
}

/** 월지에 따른 계절 대표 지지 */
const SEASON_BRANCH: Record<SajuChart['season'], number> = {
  spring: 3, summer: 6, autumn: 9, winter: 0, earth: 4,
}

const CHEONEUL: Record<number, number[]> = {
  0: [1, 7], 1: [1, 7], 2: [11, 9], 3: [11, 9], 4: [1, 7],
  5: [0, 8], 6: [0, 8], 7: [5, 3], 8: [2, 6], 9: [2, 6],
}

const DOHWA: Record<number, number> = { 0: 9, 4: 9, 8: 9, 2: 3, 6: 3, 10: 3, 11: 0, 3: 0, 7: 0, 5: 6, 9: 6, 1: 6 }
const YEOKMA: Record<number, number> = { 0: 2, 4: 2, 8: 2, 2: 8, 6: 8, 10: 8, 11: 5, 3: 5, 7: 5, 5: 11, 9: 11, 1: 11 }

function detectSinsal(chart: Omit<SajuChart, 'sinsal'>): string[] {
  const result: string[] = []
  const branches = [chart.yearPillar.branchIndex, chart.monthPillar.branchIndex, chart.dayPillar.branchIndex]
  if (chart.hourPillar) branches.push(chart.hourPillar.branchIndex)
  const cheoneul = CHEONEUL[chart.dayPillar.stemIndex] ?? []
  if (branches.some((b) => cheoneul.includes(b))) result.push('천을귀인')
  const dohwa = DOHWA[chart.dayPillar.branchIndex]
  if (dohwa !== undefined && branches.some((b, i) => i > 0 && b === dohwa)) result.push('도화살')
  const yeokma = YEOKMA[chart.dayPillar.branchIndex]
  if (yeokma !== undefined && branches.some((b, i) => i > 0 && b === yeokma)) result.push('역마살')
  return result
}

const HAP_PAIRS: Array<[number, number]> = [[0, 1], [2, 11], [3, 10], [4, 9], [5, 8], [6, 7]]
const CHUNG_PAIRS: Array<[number, number]> = [[0, 6], [1, 7], [2, 8], [3, 9], [4, 10], [5, 11]]

/** 두 지지의 관계: 육합/충/삼합/무관 */
export function branchRelation(a: number, b: number): 'hap' | 'chung' | 'samhap' | 'none' {
  if (a === b) return 'none'
  if (HAP_PAIRS.some(([x, y]) => (x === a && y === b) || (x === b && y === a))) return 'hap'
  if (CHUNG_PAIRS.some(([x, y]) => (x === a && y === b) || (x === b && y === a))) return 'chung'
  const samhapGroups = [[8, 0, 4], [11, 3, 7], [2, 6, 10], [5, 9, 1]]
  if (samhapGroups.some((g) => g.includes(a) && g.includes(b))) return 'samhap'
  return 'none'
}

/**
 * 사주 원국을 계산한다. 음력 입력은 지원 범위 안에서 양력으로 변환한다.
 * 변환할 수 없는 날짜는 입력값을 양력으로 간주한다(기존 동작과 동일).
 */
export function computeSajuChart(
  year: number,
  month: number,
  day: number,
  hour?: number,
  options: ComputeSajuOptions = {}
): SajuChart {
  const isLunar = Boolean(options.isLunar)
  const converted = isLunar ? lunarToSolar(year, month, day) : null
  const solar = converted ?? { year, month, day }
  const safeHour = typeof hour === 'number' && hour >= 0 && hour < 24 ? hour : undefined

  let solarYear = solar.year
  let solarMonth = solar.month
  let solarDay = solar.day
  // 23시 이후는 다음 날 일진 (조자시)
  if (options.jaSiNextDay !== false && safeHour !== undefined && safeHour >= 23) {
    const next = fromJulianDayNumber(julianDayNumber(solarYear, solarMonth, solarDay) + 1)
    solarYear = next.year
    solarMonth = next.month
    solarDay = next.day
  }

  const hourKst = safeHour !== undefined ? safeHour : 12
  const { sajuYear, monthIndex } = resolveSajuYearMonth(
    { year: solar.year, month: solar.month, day: solar.day },
    hourKst
  )

  // 년주
  const yearSexagenary = sewoonPillar(sajuYear)
  // 월주 — 오호둔(五虎遁)
  const monthStemIndex = (yearSexagenary.stemIndex * 2 + monthIndex + 2) % 10
  const monthBranchIndex = (monthIndex + 2) % 12
  // 일주 — 60갑자
  const dayIndex = ((julianDayNumber(solarYear, solarMonth, solarDay) + 49) % 60 + 60) % 60
  const dayStemIndex = dayIndex % 10
  const dayBranchIndex = dayIndex % 12

  const yearPillar = pillarFromIndexes(yearSexagenary.stemIndex, yearSexagenary.branchIndex, dayStemIndex, false)
  const monthPillar = pillarFromIndexes(monthStemIndex, monthBranchIndex, dayStemIndex, false)
  const dayPillar = pillarFromIndexes(dayStemIndex, dayBranchIndex, dayStemIndex, true)

  let hourPillar: Pillar | null = null
  if (safeHour !== undefined) {
    const hourBranchIndex = Math.floor((safeHour + 1) / 2) % 12
    const hourStemIndex = ((dayStemIndex % 5) * 2 + hourBranchIndex) % 10
    hourPillar = pillarFromIndexes(hourStemIndex, hourBranchIndex, dayStemIndex, false)
  }

  // 오행 점수
  const elementScores: Record<Element, number> = { wood: 0, fire: 0, earth: 0, metal: 0, water: 0 }
  const elementCounts: Record<Element, number> = { wood: 0, fire: 0, earth: 0, metal: 0, water: 0 }
  const tenGodCounts: Record<TenGod, number> = {
    비견: 0, 겁재: 0, 식신: 0, 상관: 0, 편재: 0, 정재: 0, 편관: 0, 정관: 0, 편인: 0, 정인: 0,
  }
  const tenGodWeights: Record<TenGod, number> = { ...tenGodCounts }

  const pillars: Array<{ pillar: Pillar; isMonth: boolean }> = [
    { pillar: yearPillar, isMonth: false },
    { pillar: monthPillar, isMonth: true },
    { pillar: dayPillar, isMonth: false },
  ]
  if (hourPillar) pillars.push({ pillar: hourPillar, isMonth: false })

  for (const { pillar, isMonth } of pillars) {
    const stemWeight = isMonth ? 1.2 : 1
    elementScores[pillar.stemElement] += stemWeight
    elementCounts[pillar.stemElement] += 1
    if (pillar.tenGod) tenGodCounts[(pillar.tenGod)] += 1
    if (pillar.tenGod) tenGodWeights[pillar.tenGod] += stemWeight
    for (const hidden of pillar.hiddenStems) {
      const branchWeight = (isMonth ? 1.8 : 1) * hidden.weight
      elementScores[hidden.element] += branchWeight
      tenGodWeights[hidden.tenGod] += branchWeight
    }
    elementCounts[pillar.branchElement] += 1
  }

  const totalScore = ELEMENTS.reduce((sum, el) => sum + elementScores[el], 0) || 1
  const elementPercent: Record<Element, number> = { wood: 0, fire: 0, earth: 0, metal: 0, water: 0 }
  for (const el of ELEMENTS) elementPercent[el] = Math.round((elementScores[el] / totalScore) * 100)

  const dominantElement = ELEMENTS.reduce((best, el) =>
    elementScores[el] > elementScores[best] ? el : best
  )
  const missingElements = ELEMENTS.filter((el) => elementCounts[el] === 0)

  const dayElement = STEM_ELEMENTS[dayStemIndex]
  const resourceElement = ELEMENTS.find((el) => GENERATES[el] === dayElement) ?? 'water'
  const outputElement = GENERATES[dayElement]
  const wealthElement = CONTROLS[dayElement]
  const authorityElement = (ELEMENTS.find((el) => CONTROLS[el] === dayElement) ?? 'metal')

  const supportScore = elementScores[dayElement] + elementScores[resourceElement]
  const supportRatio = supportScore / totalScore
  const monthElement = BRANCH_ELEMENTS[monthBranchIndex]
  const seasonalSupport =
    monthElement === dayElement ? 1 : monthElement === resourceElement ? 0.8 : monthElement === outputElement ? -0.4 : -0.6
  const adjusted = supportRatio + seasonalSupport * 0.08
  const level: StrengthLevel =
    adjusted >= 0.62 ? 'veryStrong' : adjusted >= 0.5 ? 'strong' : adjusted >= 0.4 ? 'balanced' : adjusted >= 0.3 ? 'weak' : 'veryWeak'

  // 간이 억부용신: 신강이면 설기(식상)·제어(관성), 신약이면 생조(인성)·비겁 중 약한 쪽
  let yongsin: Element
  if (level === 'veryStrong' || level === 'strong') {
    yongsin = elementScores[outputElement] <= elementScores[authorityElement] ? outputElement : authorityElement
  } else if (level === 'veryWeak' || level === 'weak') {
    yongsin = elementScores[resourceElement] <= elementScores[dayElement] ? resourceElement : dayElement
  } else {
    yongsin = ELEMENTS.reduce((lowest, el) => (elementScores[el] < elementScores[lowest] ? el : lowest))
  }
  const heesin = GENERATES[yongsin]

  let dominantTenGod: TenGod = '비견'
  for (const god of Object.keys(tenGodWeights) as TenGod[]) {
    if (tenGodWeights[god] > tenGodWeights[dominantTenGod]) dominantTenGod = god
  }

  const yinYangBalance = {
    yang: pillars.filter((p) => p.pillar.yinYang === 'yang').length,
    yin: pillars.filter((p) => p.pillar.yinYang === 'yin').length,
  }

  const seasonBranchIndex = SEASON_BRANCH[SEASON_BY_BRANCH[monthBranchIndex]]
  const seedChart = {
    input: { year, month, day, hour: safeHour, isLunar, gender: options.gender === 'female' ? 'female' as const : 'male' as const },
    solar: { year: solar.year, month: solar.month, day: solar.day },
    yearPillar,
    monthPillar,
    dayPillar,
    hourPillar,
    sajuYear,
    dayMaster: {
      stemIndex: dayStemIndex,
      stem: STEMS_HANJA[dayStemIndex],
      stemKr: STEMS_KR[dayStemIndex],
      element: dayElement,
      yinYang: dayStemIndex % 2 === 0 ? 'yang' : 'yin' as YinYang,
    },
    monthIndex,
    monthBranchIndex,
    season: SEASON_BY_BRANCH[monthBranchIndex],    seasonBranch: seasonBranchIndex,
    elementScores,
    elementPercent,
    elementCounts,
    dominantElement,
    missingElements,
    strength: { level, supportRatio, seasonalSupport },
    tenGodCounts,
    tenGodWeights,
    dominantTenGod,
    dominantTenGodGroup: tenGodGroupOf(dominantTenGod),
    yongsin,
    heesin,
    yinYangBalance,
    daewoon: buildDaewoon({
      sajuYear,
      monthPillar,
      gender: options.gender === 'female' ? 'female' : 'male',
      solar,
      hourKst,
    }),
  }

  return { ...seedChart, sinsal: detectSinsal(seedChart) }
}

export interface DaewoonInput {
  sajuYear: number
  monthPillar: Pillar
  gender: 'male' | 'female'
  solar: { year: number; month: number; day: number }
  hourKst: number
}

/**
 * 대운 계산: 양년남자·음년여자는 순행, 그 외 역행.
 * 기산 나이는 절입까지의 일수를 3일=1년으로 환산한다.
 */
export function buildDaewoon(input: DaewoonInput, pillarCount = 8): Daewoon {
  const yearStemIndex = sewoonPillar(input.sajuYear).stemIndex
  const isYangYear = yearStemIndex % 2 === 0
  const forward = (isYangYear && input.gender === 'male') || (!isYangYear && input.gender === 'female')
  const jd = toJulianDay(input.solar.year, input.solar.month, input.solar.day, input.hourKst)
  const boundary = findTermBoundary(jd, forward ? 1 : -1)
  const days = Math.abs(boundary - jd)
  const startAgeYears = Math.floor(days / 3)
  const startAgeMonths = Math.round(((days / 3) - startAgeYears) * 12)

  const monthSexagenary = sexagenaryIndex(input.monthPillar.stemIndex, input.monthPillar.branchIndex)

  const pillars: DaewoonPillar[] = []
  for (let i = 1; i <= pillarCount; i += 1) {
    const idx = ((monthSexagenary + (forward ? i : -i)) % 60 + 60) % 60
    const stemIndex = idx % 10
    const branchIndex = idx % 12
    const startAge = startAgeYears + (i - 1) * 10
    pillars.push({
      index: i,
      stemIndex,
      branchIndex,
      hanja: `${STEMS_HANJA[stemIndex]}${BRANCHES_HANJA[branchIndex]}`,
      korean: `${STEMS_KR[stemIndex]}${BRANCHES_KR[branchIndex]}`,
      stemElement: STEM_ELEMENTS[stemIndex],
      branchElement: BRANCH_ELEMENTS[branchIndex],
      tenGod: tenGodOf(input.monthPillar.stemIndex, stemIndex),
      startAge,
      endAge: startAge + 9,
    })
  }

  return { direction: forward ? 'forward' : 'backward', startAgeYears, startAgeMonths, pillars }
}

function sexagenaryIndex(stemIndex: number, branchIndex: number): number {
  for (let i = 0; i < 60; i += 1) {
    if (i % 10 === stemIndex && i % 12 === branchIndex) return i
  }
  return 0
}

/** 현재 나이(만 나이) 기준 대운柱 */
export function findDaewoonForAge(daewoon: Daewoon, age: number): DaewoonPillar | null {
  if (daewoon.pillars.length === 0) return null
  if (age < daewoon.pillars[0].startAge) return null
  return (
    daewoon.pillars.find((p) => age >= p.startAge && age <= p.endAge) ??
    daewoon.pillars[daewoon.pillars.length - 1]
  )
}

/** 세운/월운 지지와 원국 지지의 관계 목록 */
export function chartRelations(
  chart: SajuChart,
  branchIndex: number
): Array<{ relation: 'hap' | 'chung' | 'samhap'; target: 'year' | 'month' | 'day' | 'hour' }> {
  const targets: Array<{ key: 'year' | 'month' | 'day' | 'hour'; branch: number }> = [
    { key: 'year', branch: chart.yearPillar.branchIndex },
    { key: 'month', branch: chart.monthPillar.branchIndex },
    { key: 'day', branch: chart.dayPillar.branchIndex },
  ]
  if (chart.hourPillar) targets.push({ key: 'hour', branch: chart.hourPillar.branchIndex })
  const result: Array<{ relation: 'hap' | 'chung' | 'samhap'; target: 'year' | 'month' | 'day' | 'hour' }> = []
  for (const target of targets) {
    const relation = branchRelation(branchIndex, target.branch)
    if (relation !== 'none') result.push({ relation, target: target.key })
  }
  return result
}

/** 오행 이름(한글) — UI/문서용 */
export const ELEMENT_KR: Record<Element, string> = {
  wood: '목',
  fire: '화',
  earth: '토',
  metal: '금',
  water: '수',
}

/** 오행 → 생하는 오행/극하는 오행 (해석 모듈에서 사용) */
export const ELEMENT_GENERATES = GENERATES
export const ELEMENT_CONTROLS = CONTROLS
