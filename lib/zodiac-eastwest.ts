/**
 * 별자리(Big 3) × 동양 오행 (East × West Chart) — 순수 계산 엔진
 * ─────────────────────────────────────────────────────────────────────────────
 * 외부 API 비용 0원. 모든 값은 입력(생년월일·시간·성별·달력)에 대해 결정적이다.
 *
 *  · 서양 12궁 태양궁(Sun Sign) — 태양 겉보기 황경(저정밀 Meeus 식, 오차 ≈0.01°)으로
 *    황도 30° 구간을 나눠 정확히 계산한다. (날짜 표 외우지 않음 → 윤년·경계일 안전)
 *  · 달궁(Moon Sign) — 달의 공전 주기 27.321661일(항성월)에서 나온 평균 황경에
 *    주요 섭동(出差·二均差 등) 보정식을 더한 천문 근사. 오차 수 도 이내.
 *    태어난 시각을 모르면 정오(KST) 기준 → 하루 안에서 달이 약 13° 움직이므로
 *    '근사치'임을 화면에 작게 표시한다.
 *  · 상승궁(Rising Sign) — 출생시간이 있을 때만 계산: 새벽 6시 무렵 상승궁≈태양궁,
 *    이후 약 2시간마다 한 궁씩 진행하는 근사식. 시간이 없으면 null(미상).
 *  · 동양 오행 — 기존 `lib/saju-engine.ts`(만세력)를 그대로 재사용해 연주·일주
 *    천간지지와 오행 분포(elementPercent)·주요 오행(dominantElement)을 도출한다.
 *    → 같은 생년월일이면 사주·타로 앱의 사주 결과와 절대 어긋나지 않는다.
 *  · Cross-Match Synergy — 서양 원소(불·흙·공기·물) × 동양 오행(목·화·토·금·수)
 *    20종 조합의 고유 희귀도·4대 밸런스·2027 Power Window.
 */

import {
  computeSajuChart,
  toJulianDay,
  sunApparentLongitude,
  lunarToSolar,
  ELEMENT_GENERATES,
  ELEMENT_CONTROLS,
  type Element as SajuElement,
  type SajuChart,
} from './saju-engine'

// ─── 기본 상수 ────────────────────────────────────────────────────────────────

/** 황도 12궁 — 0=양자리(0°) … 11=물고기자리(330°) */
export const ZODIAC_SIGNS = [
  'aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo',
  'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces',
] as const
export type ZodiacSign = (typeof ZODIAC_SIGNS)[number]

export const ZODIAC_GLYPHS = ['♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓'] as const

export const WESTERN_ELEMENTS = ['fire', 'earth', 'air', 'water'] as const
export type WesternElement = (typeof WESTERN_ELEMENTS)[number]

/** 동양 오행 — lib/saju-engine.ts의 Element 순서(목·화·토·금·수)와 동일 */
export const EAST_ELEMENTS = ['wood', 'fire', 'earth', 'metal', 'water'] as const
export type EastElement = (typeof EAST_ELEMENTS)[number]

export const EAST_ELEMENT_HANJA: Record<EastElement, string> = {
  wood: '木', fire: '火', earth: '土', metal: '金', water: '水',
}

/** 궁 인덱스 → 서양 원소 (불=양자리·사자자리·사수자리, 흙=황소·처녀·염소, 공기=쌍둥이·천칭·물병, 물=게·전갈·물고기) */
export const SIGN_WESTERN_ELEMENT: readonly WesternElement[] = [
  'fire', 'earth', 'air', 'water', 'fire', 'earth',
  'air', 'water', 'fire', 'earth', 'air', 'water',
]

/** 지지 순서(자~해) 한자 — 연지(年支) 동물 표시용 */
export const EAST_BRANCH_HANJA = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'] as const

// ─── 20종 Cross-Match 조합 (서양 원소 × 동양 오행) ──────────────────────────
// 인덱스 = WESTERN_ELEMENTS 인덱스 × 5 + EAST_ELEMENTS 인덱스

export interface ComboInfo {
  /** i18n 키 접미사: ew.combo.{id}.name / ew.combo.{id}.read */
  id: number
  west: WesternElement
  east: EastElement
  /** 세상에 흔한 정도(%) — Rare X.X% Match */
  rarity: number
  /** Passion · Intuition · Wealth · Destiny */
  scores: [number, number, number, number]
  /** 2027 Power Window 계절 */
  window: 'spring' | 'summer' | 'autumn' | 'winter'
}

export const COMBOS: ComboInfo[] = [
  // ── Fire ──
  { id: 0, west: 'fire', east: 'wood', rarity: 4.6, scores: [86, 74, 70, 82], window: 'spring' },
  { id: 1, west: 'fire', east: 'fire', rarity: 5.2, scores: [95, 70, 72, 86], window: 'summer' },
  { id: 2, west: 'fire', east: 'earth', rarity: 6.1, scores: [80, 68, 82, 78], window: 'spring' },
  { id: 3, west: 'fire', east: 'metal', rarity: 3.8, scores: [88, 92, 76, 84], window: 'spring' },
  { id: 4, west: 'fire', east: 'water', rarity: 4.9, scores: [78, 93, 72, 80], window: 'summer' },
  // ── Earth ──
  { id: 5, west: 'earth', east: 'wood', rarity: 6.8, scores: [68, 72, 84, 80], window: 'spring' },
  { id: 6, west: 'earth', east: 'fire', rarity: 7.3, scores: [82, 74, 86, 78], window: 'summer' },
  { id: 7, west: 'earth', east: 'earth', rarity: 8.1, scores: [66, 70, 93, 76], window: 'autumn' },
  { id: 8, west: 'earth', east: 'metal', rarity: 4.2, scores: [70, 76, 94, 82], window: 'autumn' },
  { id: 9, west: 'earth', east: 'water', rarity: 6.4, scores: [68, 82, 85, 79], window: 'autumn' },
  // ── Air ──
  { id: 10, west: 'air', east: 'wood', rarity: 5.6, scores: [72, 85, 76, 84], window: 'spring' },
  { id: 11, west: 'air', east: 'fire', rarity: 4.4, scores: [86, 88, 74, 82], window: 'summer' },
  { id: 12, west: 'air', east: 'earth', rarity: 7.7, scores: [70, 84, 80, 88], window: 'autumn' },
  { id: 13, west: 'air', east: 'metal', rarity: 3.6, scores: [76, 90, 78, 86], window: 'autumn' },
  { id: 14, west: 'air', east: 'water', rarity: 5.1, scores: [72, 94, 74, 85], window: 'winter' },
  // ── Water ──
  { id: 15, west: 'water', east: 'wood', rarity: 6.6, scores: [74, 89, 76, 83], window: 'spring' },
  { id: 16, west: 'water', east: 'fire', rarity: 4.8, scores: [90, 86, 72, 80], window: 'summer' },
  { id: 17, west: 'water', east: 'earth', rarity: 5.9, scores: [66, 84, 88, 81], window: 'winter' },
  { id: 18, west: 'water', east: 'metal', rarity: 3.3, scores: [72, 91, 82, 87], window: 'winter' },
  { id: 19, west: 'water', east: 'water', rarity: 2.7, scores: [76, 96, 74, 89], window: 'winter' },
]

export function comboIndexOf(west: WesternElement, east: EastElement): number {
  return WESTERN_ELEMENTS.indexOf(west) * 5 + EAST_ELEMENTS.indexOf(east)
}

export function getCombo(west: WesternElement, east: EastElement): ComboInfo {
  return COMBOS[comboIndexOf(west, east)]
}

// ─── 천문 근사 ────────────────────────────────────────────────────────────────

const RAD = Math.PI / 180

function normalizeDegrees(value: number): number {
  const result = value % 360
  return result < 0 ? result + 360 : result
}

/** 항성월(달 공전 주기) 27.321661일 → 하루 평균 황경 이동량(도) */
export const MOON_DAILY_MOTION = 360 / 27.321661

/**
 * 달의 겉보기 황경(도) — Meeus 『Astronomical Algorithms』 저정밀 급수의 주요 항.
 * 평균 황경 L'(하루 13.176396° ≈ 항성월 27.321661일)에
 * 出差(6.289°), 二均差(1.274°) 등 주요 섭동을 더한다. 오차 ≈ 수 도(≈수 시간).
 */
export function moonApparentLongitude(jd: number): number {
  const d = jd - 2451545.0 // J2000.0 이후 일수
  const Lp = 218.3164477 + MOON_DAILY_MOTION * d
  const D = 297.8501921 + 12.19074912 * d // 평균 이각(Sun–Moon)
  const M = 357.5291092 + 0.98560028 * d // 태양 평균 근점이각
  const Mp = 134.9633964 + 13.06499295 * d // 달 평균 근점이각
  const F = 93.272095 + 13.22935024 * d // 달 승교점 이각
  const lon =
    Lp +
    6.289 * Math.sin(Mp * RAD) +
    1.274 * Math.sin((2 * D - Mp) * RAD) +
    0.658 * Math.sin(2 * D * RAD) +
    0.214 * Math.sin(2 * Mp * RAD) -
    0.186 * Math.sin(M * RAD) -
    0.114 * Math.sin(2 * F * RAD) +
    0.059 * Math.sin((2 * D - 2 * Mp) * RAD) +
    0.057 * Math.sin((2 * D - M - Mp) * RAD) +
    0.053 * Math.sin((2 * D + Mp) * RAD) +
    0.046 * Math.sin((2 * D - M) * RAD) +
    0.041 * Math.sin((M - Mp) * RAD) -
    0.035 * Math.sin(D * RAD) -
    0.031 * Math.sin((M + Mp) * RAD)
  return normalizeDegrees(lon)
}

function longitudeToSign(longitude: number): number {
  return Math.floor(normalizeDegrees(longitude) / 30) % 12
}

/**
 * 상승궁 근사 — 출생시간이 있을 때만.
 * 새벽 6시 무렵 상승궁 ≈ 태양궁, 이후 약 2시간마다 한 궁씩 진행한다.
 */
export function estimateRisingSign(sunSign: number, hour: number): number {
  const h = ((Math.floor(hour) % 24) + 24) % 24
  const steps = Math.round((((h - 6 + 24) % 24)) / 2)
  return (sunSign + steps) % 12
}

// ─── 차트 계산 ────────────────────────────────────────────────────────────────

export interface EastWestBirthInput {
  year: number
  month: number
  day: number
  /** 출생시간(0~23). 모르면 undefined */
  hour?: number
  /** 음력 생일이면 true */
  isLunar?: boolean
  gender?: 'male' | 'female'
}

export interface EastWestChart {
  // ── 서양 Big 3
  sunSign: number
  moonSign: number
  risingSign: number | null
  sunElement: WesternElement
  moonElement: WesternElement
  risingElement: WesternElement | null
  /** 달궁은 천문 근사치 (화면에 작게 표시) */
  moonApproximate: true
  /** 출생시간 미입력 → 상승궁 미상 */
  risingKnown: boolean
  // ── 동양 오행 (기존 사주 엔진 결과)
  /** 연주 천간 오행 — 동서 교차 매칭의 동양 정체성 */
  eastElement: EastElement
  /** 연지(年支) 0=자 … 11=해 */
  eastBranch: number
  /** 사주 주요 오행 */
  dominantElement: EastElement
  yongsin: EastElement
  elementPercent: Record<EastElement, number>
  yearPillarHanja: string
  dayPillarHanja: string
  /** 일주 천간(일간) 오행 */
  dayElement: EastElement
  /** 일주 지지 0=자 … 11=해 */
  dayBranch: number
  /** 연주 천간 한자 (예: 庚) */
  yearStemHanja: string
  /** 연지 한자 (예: 辰) */
  yearBranchHanja: string
  /** 일주 천간 한자 (일간) */
  dayMasterHanja: string
  // ── Cross-Match
  combo: ComboInfo
  rarity: number
  scores: { passion: number; intuition: number; wealth: number; destiny: number }
  window: ComboInfo['window']
}

/** 공유 링크에 담는 최소 신원 코드 — 생년월일 원문은 절대 넣지 않는다 */
export interface ChartIdentity {
  sunSign: number
  moonSign: number
  risingSign: number | null
  eastElement: EastElement
  eastBranch: number
}

export function toIdentity(chart: EastWestChart): ChartIdentity {
  return {
    sunSign: chart.sunSign,
    moonSign: chart.moonSign,
    risingSign: chart.risingSign,
    eastElement: chart.eastElement,
    eastBranch: chart.eastBranch,
  }
}

export function isValidBirthDate(year: number, month: number, day: number): boolean {
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) return false
  if (year < 1900 || year > 2100 || month < 1 || month > 12 || day < 1 || day > 31) return false
  const dt = new Date(Date.UTC(year, month - 1, day))
  return dt.getUTCFullYear() === year && dt.getUTCMonth() === month - 1 && dt.getUTCDate() === day
}

export function computeEastWestChart(input: EastWestBirthInput): EastWestChart {
  const { year, month, day } = input
  const hour = typeof input.hour === 'number' && input.hour >= 0 && input.hour < 24 ? input.hour : undefined
  if (!isValidBirthDate(year, month, day)) {
    throw new Error('Invalid birth date')
  }

  // 기존 만세력 엔진 재사용 (음력 변환·입춘·절기·일진·오행 분포까지 동일)
  const saju: SajuChart = computeSajuChart(year, month, day, hour, {
    isLunar: Boolean(input.isLunar),
    gender: input.gender === 'female' ? 'female' : 'male',
  })

  // 서양 계산은 양력 날짜 기준
  const solar = input.isLunar ? (lunarToSolar(year, month, day) ?? saju.solar) : { year, month, day }
  const jd = toJulianDay(solar.year, solar.month, solar.day, hour ?? 12)

  const sunLon = sunApparentLongitude(jd)
  const moonLon = moonApparentLongitude(jd)
  const sunSign = longitudeToSign(sunLon)
  const moonSign = longitudeToSign(moonLon)
  const risingSign = hour !== undefined ? estimateRisingSign(sunSign, hour) : null
  const sunElement = SIGN_WESTERN_ELEMENT[sunSign]
  const moonElement = SIGN_WESTERN_ELEMENT[moonSign]
  const risingElement = risingSign !== null ? SIGN_WESTERN_ELEMENT[risingSign] : null

  // 동양 오행 — 연주 천간 오행 + 연지, 그리고 사주 주요 오행
  const eastElement = saju.yearPillar.stemElement as EastElement
  const eastBranch = saju.yearPillar.branchIndex
  const dominantElement = saju.dominantElement as EastElement
  const yongsin = saju.yongsin as EastElement
  const elementPercent: Record<EastElement, number> = {
    wood: saju.elementPercent.wood,
    fire: saju.elementPercent.fire,
    earth: saju.elementPercent.earth,
    metal: saju.elementPercent.metal,
    water: saju.elementPercent.water,
  }

  const combo = getCombo(sunElement, eastElement)
  const [passion, intuition, wealth, destiny] = combo.scores

  return {
    sunSign,
    moonSign,
    risingSign,
    sunElement,
    moonElement,
    risingElement,
    moonApproximate: true,
    risingKnown: risingSign !== null,
    eastElement,
    eastBranch,
    dominantElement,
    yongsin,
    elementPercent,
    yearPillarHanja: saju.yearPillar.hanja,
    dayPillarHanja: saju.dayPillar.hanja,
    dayElement: saju.dayPillar.stemElement as EastElement,
    dayBranch: saju.dayPillar.branchIndex,
    yearStemHanja: saju.yearPillar.stemHanja,
    yearBranchHanja: saju.yearPillar.branchHanja,
    dayMasterHanja: saju.dayMaster.stem,
    combo,
    rarity: combo.rarity,
    scores: { passion, intuition, wealth, destiny },
    window: combo.window,
  }
}

// ─── 공유 코드 (URL에는 Big 3 · 오행 · 지지 코드만) ─────────────────────────

/**
 * `{sun}-{moon}-{rising|x}-{eastElemIdx}-{branchIdx}` — 예: `4-11-7-3-4`
 * 생년월일 원문·이름은 담지 않는다.
 */
export function encodeIdentityCode(id: ChartIdentity): string {
  const rise = id.risingSign === null ? 'x' : String(id.risingSign)
  const eastIdx = EAST_ELEMENTS.indexOf(id.eastElement)
  return `${id.sunSign}-${id.moonSign}-${rise}-${eastIdx}-${id.eastBranch}`
}

export function decodeIdentityCode(code: string | null | undefined): ChartIdentity | null {
  if (!code) return null
  const parts = code.trim().split('-')
  if (parts.length !== 5) return null
  const [sunRaw, moonRaw, riseRaw, eastRaw, branchRaw] = parts
  const sunSign = Number(sunRaw)
  const moonSign = Number(moonRaw)
  const eastIdx = Number(eastRaw)
  const eastBranch = Number(branchRaw)
  if (![sunSign, moonSign, eastIdx, eastBranch].every(Number.isInteger)) return null
  if (sunSign < 0 || sunSign > 11 || moonSign < 0 || moonSign > 11) return null
  if (eastIdx < 0 || eastIdx > 4 || eastBranch < 0 || eastBranch > 11) return null
  let risingSign: number | null = null
  if (riseRaw !== 'x') {
    const r = Number(riseRaw)
    if (!Number.isInteger(r) || r < 0 || r > 11) return null
    risingSign = r
  }
  return { sunSign, moonSign, risingSign, eastElement: EAST_ELEMENTS[eastIdx], eastBranch }
}

// ─── 친구 궁합 (Cosmic Compatibility) ─────────────────────────────────────────

export interface EastRelation {
  /** growth(相生) | same(比和) | temper(相剋) */
  kind: 'growth' | 'same' | 'temper'
  hanja: '相生' | '比和' | '相剋'
  /** 상세 한자: 土生金 / 金剋木 / 比和 */
  hanjaDetail: string
  /** 누가 누구에게: 'you' = YOU가 FRIEND에게, 'friend' = FRIEND가 YOU에게, 'both' = 같음 */
  from: 'you' | 'friend' | 'both'
  /** from → to 방향의 오행 */
  giver: EastElement
  receiver: EastElement
}

export interface EastWestCompatibility {
  sunScore: number
  moonScore: number
  risingScore: number | null
  synergy: number
  east: EastRelation
  westKind: 'harmony' | 'flow' | 'tension'
  westElements: [WesternElement, WesternElement]
}

/** 궁 사이 각도(0~6칸) → 조화 점수 (합=92, 삼합=90, 육합=84, 대립=74, 사각=70, 그 외=64 + ±2 결정적 보정) */
function aspectScore(a: number, b: number): number {
  const diff = Math.abs(a - b) % 12
  const d = Math.min(diff, 12 - diff)
  const base = d === 0 ? 92 : d === 4 ? 90 : d === 2 ? 84 : d === 6 ? 74 : d === 3 ? 70 : 64
  const jitter = ((a + 3 * b) % 5) - 2 // -2..+2 결정적 보정
  return Math.max(58, Math.min(98, base + jitter))
}

export function eastRelation(you: EastElement, friend: EastElement): EastRelation {
  if (you === friend) {
    return {
      kind: 'same', hanja: '比和', hanjaDetail: '比和', from: 'both', giver: you, receiver: you,
    }
  }
  if (ELEMENT_GENERATES[you as SajuElement] === (friend as SajuElement)) {
    return {
      kind: 'growth', hanja: '相生',
      hanjaDetail: `${EAST_ELEMENT_HANJA[you]}生${EAST_ELEMENT_HANJA[friend]}`,
      from: 'you', giver: you, receiver: friend,
    }
  }
  if (ELEMENT_GENERATES[friend as SajuElement] === (you as SajuElement)) {
    return {
      kind: 'growth', hanja: '相生',
      hanjaDetail: `${EAST_ELEMENT_HANJA[friend]}生${EAST_ELEMENT_HANJA[you]}`,
      from: 'friend', giver: friend, receiver: you,
    }
  }
  if (ELEMENT_CONTROLS[you as SajuElement] === (friend as SajuElement)) {
    return {
      kind: 'temper', hanja: '相剋',
      hanjaDetail: `${EAST_ELEMENT_HANJA[you]}剋${EAST_ELEMENT_HANJA[friend]}`,
      from: 'you', giver: you, receiver: friend,
    }
  }
  return {
    kind: 'temper', hanja: '相剋',
    hanjaDetail: `${EAST_ELEMENT_HANJA[friend]}剋${EAST_ELEMENT_HANJA[you]}`,
    from: 'friend', giver: friend, receiver: you,
  }
}

export function westRelation(you: WesternElement, friend: WesternElement): EastWestCompatibility['westKind'] {
  if (you === friend) return 'harmony'
  const pair = `${you}-${friend}`
  if (pair === 'fire-air' || pair === 'air-fire' || pair === 'earth-water' || pair === 'water-earth') {
    return 'flow'
  }
  return 'tension'
}

export function computeCompatibility(you: ChartIdentity, friend: ChartIdentity): EastWestCompatibility {
  const sunScore = aspectScore(you.sunSign, friend.sunSign)
  const moonScore = aspectScore(you.moonSign, friend.moonSign)
  const risingScore =
    you.risingSign !== null && friend.risingSign !== null
      ? aspectScore(you.risingSign, friend.risingSign)
      : null

  const east = eastRelation(you.eastElement, friend.eastElement)
  const youWest = SIGN_WESTERN_ELEMENT[you.sunSign]
  const friendWest = SIGN_WESTERN_ELEMENT[friend.sunSign]
  const westKind = westRelation(youWest, friendWest)

  const eastBonus = east.kind === 'growth' ? 1 : east.kind === 'same' ? 0 : -3
  const westBonus = westKind === 'tension' ? -2 : 0
  const risingPart = risingScore !== null ? risingScore : (sunScore + moonScore) / 2
  const raw = sunScore * 0.4 + moonScore * 0.35 + risingPart * 0.25 + eastBonus + westBonus
  const synergy = Math.max(55, Math.min(99, Math.round(raw)))

  return {
    sunScore,
    moonScore,
    risingScore,
    synergy,
    east,
    westKind,
    westElements: [youWest, friendWest],
  }
}

// ─── 표시 도우미 ──────────────────────────────────────────────────────────────

/** 연지(年支) 동물 이름은 i18n 키 `ew.animal.{index}` (0=쥐 … 11=돼지) */
export function eastIdentityHanja(id: Pick<ChartIdentity, 'eastElement' | 'eastBranch'>): string {
  return `${EAST_ELEMENT_HANJA[id.eastElement]}·${EAST_BRANCH_HANJA[id.eastBranch]}`
}

/** 연주 간지 한자: 예 庚辰 */
export function pillarHanja(stemHanja: string, branchHanja: string): string {
  return `${stemHanja}${branchHanja}`
}
