/**
 * 📅 길일(택일) 캘린더 — 순수 계산 엔진 (유료 API 0원)
 * ─────────────────────────────────────────────────────────────────────────────
 * 저장소에 이미 있는 정밀 만세력 엔진(`lib/saju-engine.ts`)을 그대로 재사용해
 * 날짜별 일진(천간·지지·오행)과 전통 택일 요소를 계산한다.
 *
 * 사용하는 전통 요소 (모두 공개된 전통 규칙, 외부 유료 API 없음)
 *  1. 일진(日辰) 60갑자 — 만세력 엔진의 JDN 계산과 동일 규칙
 *  2. 건제십이신(建除十二神) — 월건(절기 기준 월지)과 일지의 차이로 정해지는 12신
 *  3. 황도일(黃道日)·흑도일(黑道日) — 大黃道 12신(청룡·명당·천형·주작·금궤·천덕·
 *     백호·옥당·천로·현무·사명·구진)을 월지 기준으로 배정
 *  4. 천을귀인일(天乙貴人日) — 일간별 천을귀인 지지
 *  5. 손 없는 날 — 음력 9·10·19·20·29·30일 (이사·개업 등에 많이 쓰는 민간 규칙)
 *  6. 월지 역마(驛馬) — 여행·출발에 가점
 *  7. 천간·지지 오행의 상생/상극, 목적별 오행 궁합
 *  8. (선택) 내 생년월일의 일간·용신·희신·기신·구신·부족 오행·일지 합충·천간합
 *
 * 모든 값은 결정적(deterministic)이며 같은 입력에는 같은 결과를 돌려준다.
 * 결과는 전통 참고·오락용이며 중요한 계약·결정의 유일한 근거로 쓰여서는 안 된다.
 */
import {
  STEMS_HANJA,
  STEMS_KR,
  BRANCHES_HANJA,
  BRANCHES_KR,
  STEM_ELEMENTS,
  BRANCH_ELEMENTS,
  ELEMENT_GENERATES,
  ELEMENT_CONTROLS,
  ELEMENTS,
  computeSajuChart,
  solarToLunar,
  lunarToSolar,
  branchRelation,
  type Element,
} from './saju-engine'

export type CalendarPurpose = 'all' | 'contract' | 'move' | 'business' | 'wedding' | 'travel'

export const CALENDAR_PURPOSES: CalendarPurpose[] = [
  'all',
  'contract',
  'move',
  'business',
  'wedding',
  'travel',
]

export type CalendarGrade = 'great' | 'good' | 'normal' | 'caution'

/** 등급 경계 — 이 점수 이상이면 해당 등급 (아래는 caution) */
export const GRADE_THRESHOLDS: Record<Exclude<CalendarGrade, 'caution'>, number> = {
  great: 86,
  good: 72,
  normal: 58,
}

export const ELEMENT_HANJA: Record<Element, string> = {
  wood: '木',
  fire: '火',
  earth: '土',
  metal: '金',
  water: '水',
}

/** 목적별로 고려하는 주 오행(첫째)·보조 오행(둘째) */
const PURPOSE_ELEMENTS: Record<CalendarPurpose, { primary: Element; secondary: Element } | null> = {
  all: null,
  contract: { primary: 'metal', secondary: 'earth' },
  move: { primary: 'earth', secondary: 'water' },
  business: { primary: 'wood', secondary: 'fire' },
  wedding: { primary: 'fire', secondary: 'earth' },
  travel: { primary: 'water', secondary: 'wood' },
}

/** 건제십이신 — 0:건 1:제 2:만 3:평 4:정 5:집 6:파 7:위 8:성 9:수 10:개 11:폐 */
export const OFFICER_HANJA = ['建', '除', '滿', '平', '定', '執', '破', '危', '成', '收', '開', '閉'] as const
export const OFFICER_KR = ['건', '제', '만', '평', '정', '집', '파', '위', '성', '수', '개', '폐'] as const
export const OFFICER_ORDER = OFFICER_HANJA

/**
 * 건제십이신의 목적별 가점·감점.
 * (建·成·開 = 시작·성취·열림에 길, 破·危·閉 = 깨짐·위태·닫힘에 흉)
 */
const OFFICER_SCORES: Record<CalendarPurpose, number[]> = {
  all:      [ 8,  4,  2,  6,  8,  2, -22, -10, 14,  4, 14, -14],
  contract: [ 8,  4,  6,  6, 14,  8, -20,  -8, 12,  8, 10, -10],
  move:     [ 4,  6,  2,  8, -4, -4, -22, -10,  8, -2, 14, -14],
  business: [12,  2,  8,  4,  6,  2, -22, -10, 14,  6, 16, -14],
  wedding:  [ 4,  0,  2,  8, 14,  4, -22, -10, 14,  2,  6, -14],
  travel:   [ 8,  6,  0,  8,  2, -2, -20,  -8,  8,  0, 16, -12],
}

/** 손 없는 날 가점 (음력 9·10·19·20·29·30일) */
const SON_NONE_POINTS: Record<CalendarPurpose, number> = {
  all: 2,
  contract: 1,
  move: 6,
  business: 2,
  wedding: 2,
  travel: 2,
}

/** 大黃道 12신 — 靑龍·明堂·天刑·朱雀·金匱·天德·白虎·玉堂·天牢·玄武·司命·勾陳 */
const HUANGDAO_GOD_NAMES = [
  '靑龍', '明堂', '天刑', '朱雀', '金匱', '天德',
  '白虎', '玉堂', '天牢', '玄武', '司命', '勾陳',
] as const
const HUANGDAO_GOOD_INDEXES = new Set([0, 1, 4, 5, 7, 10])
export { HUANGDAO_GOD_NAMES }

/** 天乙貴人 — 일간별 귀인 지지 */
const CHEONEUL_BRANCHES: Record<number, number[]> = {
  0: [1, 7], // 甲 → 丑, 未
  1: [0, 8], // 乙 → 子, 申
  2: [11, 9], // 丙 → 亥, 酉
  3: [11, 9], // 丁 → 亥, 酉
  4: [1, 7], // 戊 → 丑, 未
  5: [0, 8], // 己 → 子, 申
  6: [1, 7], // 庚 → 丑, 未
  7: [6, 2], // 辛 → 午, 寅
  8: [5, 3], // 壬 → 巳, 卯
  9: [5, 3], // 癸 → 巳, 卯
}

/** 월지(0=자 … 11=해)별 역마 지지 — 寅午戌→申, 申子辰→寅, 巳酉丑→亥, 亥卯未→巳 */
const YEOKMA_BY_MONTH = [2, 11, 8, 5, 2, 11, 8, 5, 2, 11, 8, 5]

/** 천간합(天干合) 짝: 甲己·乙庚·丙辛·丁壬·戊癸 */
const STEM_HAP_PAIRS: Array<[number, number]> = [[0, 5], [1, 6], [2, 7], [3, 8], [4, 9]]

export type DayFactorCode =
  | 'officer_good'
  | 'officer_bad'
  | 'huangdao'
  | 'heidao'
  | 'cheoneul'
  | 'son_none'
  | 'yeokma'
  | 'flow_stem_to_branch'
  | 'flow_branch_to_stem'
  | 'flow_same'
  | 'clash'
  | 'purpose_fit'
  | 'purpose_weak'
  | 'yongsin'
  | 'heesin'
  | 'missing'
  | 'hap'
  | 'samhap'
  | 'stem_hap'
  | 'same_stem'
  | 'gisin'
  | 'gusin'
  | 'chung'

export interface DayFactor {
  code: DayFactorCode
  /** 이 요소가 더한(또는 뺀) 점수 */
  points: number
  /** 건제십이신 인덱스(0~11) */
  officer?: number
  /** 관련 오행 */
  elem?: Element
  /** 두 번째 오행(천간→지지 등) */
  elem2?: Element
}

export interface CalendarHourSlot {
  branchIndex: number
  branchHanja: string
  branchKr: string
  /** 'HH:00' (24시간제) */
  start: string
  end: string
}

export interface DayInfo {
  ymd: string
  year: number
  month: number
  day: number
  dayOfWeek: number
  // 일진
  stemIndex: number
  branchIndex: number
  stemHanja: string
  branchHanja: string
  ganjiHanja: string
  ganjiKorean: string
  stemElement: Element
  branchElement: Element
  // 전통 요소
  monthBranchIndex: number
  officerIndex: number
  huangdaoGodIndex: number
  isHuangdao: boolean
  isHeidao: boolean
  isCheoneul: boolean
  isYeokma: boolean
  isSonNone: boolean
  lunarDay: number | null
  // 결과
  score: number
  grade: CalendarGrade
  reasons: DayFactor[]
  avoids: DayFactor[]
  bestHours: CalendarHourSlot[]
  personalApplied: boolean
}

export interface CalendarPersonalInput {
  year: number
  month: number
  day: number
  calendarType: 'solar' | 'lunar'
}

export interface CalendarPersonal {
  /** 입력 그대로 */
  input: CalendarPersonalInput
  /** 실제 계산에 쓰인 양력 날짜 */
  solar: { year: number; month: number; day: number }
  dayMasterStemIndex: number
  dayMasterStemHanja: string
  dayMasterStemKr: string
  dayMasterElement: Element
  yongsin: Element
  heesin: Element
  gisin: Element
  gusin: Element
  missingElements: Element[]
  dayBranchIndex: number
  strengthLevel: string
  /** 캐시 키 */
  key: string
}

export interface CalendarDayCell {
  ymd: string
  year: number
  month: number
  day: number
  dayOfWeek: number
  inMonth: boolean
  info: DayInfo | null
}

// ─── 날짜 유틸 ────────────────────────────────────────────────────────────────

export function ymdString(year: number, month: number, day: number): string {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

export function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate()
}

export function isValidSolarDate(year: number, month: number, day: number): boolean {
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) return false
  if (year < 1900 || year > 2100 || month < 1 || month > 12 || day < 1) return false
  return day <= daysInMonth(year, month)
}

export function dayOfWeekOf(year: number, month: number, day: number): number {
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay()
}

export function gradeOfScore(score: number): CalendarGrade {
  if (score >= GRADE_THRESHOLDS.great) return 'great'
  if (score >= GRADE_THRESHOLDS.good) return 'good'
  if (score >= GRADE_THRESHOLDS.normal) return 'normal'
  return 'caution'
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

// ─── 내 사주(선택) ────────────────────────────────────────────────────────────

/** 요소 X를 극하는(누르는) 오행 */
function controllerOf(target: Element): Element {
  return ELEMENTS.find((el) => ELEMENT_CONTROLS[el] === target) ?? 'metal'
}

export function computeCalendarPersonal(input: CalendarPersonalInput): CalendarPersonal | null {
  const { year, month, day, calendarType } = input
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) return null
  if (year < 1900 || year > 2100 || month < 1 || month > 12 || day < 1) return null

  if (calendarType === 'lunar') {
    if (day > 30) return null
    const converted = lunarToSolar(year, month, day)
    if (!converted) return null
  } else if (!isValidSolarDate(year, month, day)) {
    return null
  }

  const chart = computeSajuChart(year, month, day, undefined, {
    isLunar: calendarType === 'lunar',
    gender: 'male',
    jaSiNextDay: false,
  })
  const yongsin = chart.yongsin
  const heesin = chart.heesin
  const key = `p:${calendarType}:${year}-${month}-${day}`
  return {
    input: { year, month, day, calendarType },
    solar: chart.solar,
    dayMasterStemIndex: chart.dayMaster.stemIndex,
    dayMasterStemHanja: chart.dayMaster.stem,
    dayMasterStemKr: chart.dayMaster.stemKr,
    dayMasterElement: chart.dayMaster.element,
    yongsin,
    heesin,
    gisin: controllerOf(yongsin),
    gusin: controllerOf(heesin),
    missingElements: chart.missingElements,
    dayBranchIndex: chart.dayPillar.branchIndex,
    strengthLevel: chart.strength.level,
    key,
  }
}

// ─── 하루 계산 ────────────────────────────────────────────────────────────────

const dayInfoCache = new Map<string, DayInfo>()

export function clearCalendarCache(): void {
  dayInfoCache.clear()
}

function elementAffinityScore(dayElem: Element, purpose: CalendarPurpose): { score: number; kind: 'fit' | 'weak' | null } {
  const target = PURPOSE_ELEMENTS[purpose]
  if (!target) return { score: 0, kind: null }
  const { primary, secondary } = target
  if (dayElem === primary) return { score: 7, kind: 'fit' }
  if (dayElem === secondary) return { score: 4, kind: 'fit' }
  if (ELEMENT_GENERATES[dayElem] === primary) return { score: 4, kind: 'fit' }
  if (ELEMENT_GENERATES[primary] === dayElem) return { score: 1, kind: null }
  if (ELEMENT_CONTROLS[dayElem] === primary) return { score: -5, kind: 'weak' }
  if (ELEMENT_CONTROLS[primary] === dayElem) return { score: -3, kind: 'weak' }
  return { score: 0, kind: null }
}

function hourSlotOf(branchIndex: number): CalendarHourSlot {
  const startHour = (branchIndex * 2 + 23) % 24
  const endHour = (startHour + 2) % 24
  const pad = (h: number) => String(h).padStart(2, '0')
  return {
    branchIndex,
    branchHanja: BRANCHES_HANJA[branchIndex],
    branchKr: BRANCHES_KR[branchIndex],
    start: `${pad(startHour)}:00`,
    end: `${pad(endHour)}:00`,
  }
}

/** 오늘 일진과 어울리는 시간대(12시진) 중 상위 2개 — 화면에는 시간순으로 보여 준다 */
function pickBestHours(
  purpose: CalendarPurpose,
  dayStemIndex: number,
  dayBranchIndex: number,
  personal: CalendarPersonal | null,
): CalendarHourSlot[] {
  const scored: Array<{ branchIndex: number; score: number }> = []
  const cheoneul = CHEONEUL_BRANCHES[dayStemIndex] ?? []
  const target = PURPOSE_ELEMENTS[purpose]

  for (let h = 0; h < 12; h += 1) {
    let score = 0
    const rel = branchRelation(dayBranchIndex, h)
    if (rel === 'hap') score += 4
    else if (rel === 'samhap') score += 2
    else if (rel === 'chung') score -= 5

    const hourElem = BRANCH_ELEMENTS[h]
    if (target) {
      if (hourElem === target.primary) score += 2
      else if (hourElem === target.secondary) score += 1
    }
    if (personal) {
      if (hourElem === personal.yongsin) score += 3
      else if (hourElem === personal.heesin) score += 2
      else if (hourElem === personal.gisin) score -= 2
      else if (hourElem === personal.gusin) score -= 1
    }
    if (cheoneul.includes(h)) score += 1
    scored.push({ branchIndex: h, score })
  }

  scored.sort((a, b) => b.score - a.score || a.branchIndex - b.branchIndex)
  const picked = scored.slice(0, 2).map((s) => s.branchIndex)
  picked.sort((a, b) => {
    const sa = (a * 2 + 23) % 24
    const sb = (b * 2 + 23) % 24
    return sa - sb
  })
  return picked.map(hourSlotOf)
}

export function getDayInfo(
  year: number,
  month: number,
  day: number,
  purpose: CalendarPurpose,
  personal: CalendarPersonal | null = null,
): DayInfo {
  const ymd = ymdString(year, month, day)
  const cacheKey = `${ymd}|${purpose}|${personal ? personal.key : 'general'}`
  const cached = dayInfoCache.get(cacheKey)
  if (cached) return cached

  const chart = computeSajuChart(year, month, day, undefined, { jaSiNextDay: false })
  const dayPillar = chart.dayPillar
  const stemIndex = dayPillar.stemIndex
  const branchIndex = dayPillar.branchIndex
  const stemElement = dayPillar.stemElement
  const branchElement = dayPillar.branchElement
  const monthBranchIndex = chart.monthBranchIndex

  // 건제십이신: 월건(월지)과 일지가 같으면 建(0), 다음 일지가 除(1) …
  const officerIndex = ((branchIndex - monthBranchIndex) % 12 + 12) % 12
  // 大黃道 12신: 월지에 따라 靑龍이 시작하는 지지가 달라진다.
  const huangStart = (monthBranchIndex * 2 + 8) % 12
  const huangdaoGodIndex = ((branchIndex - huangStart) % 12 + 12) % 12
  const isHuangdao = HUANGDAO_GOOD_INDEXES.has(huangdaoGodIndex)
  const isHeidao = !isHuangdao
  const isCheoneul = (CHEONEUL_BRANCHES[stemIndex] ?? []).includes(branchIndex)
  const isYeokma = YEOKMA_BY_MONTH[monthBranchIndex] === branchIndex

  let lunarDay: number | null = null
  let isSonNone = false
  try {
    const lunar = solarToLunar(year, month, day)
    if (lunar) {
      lunarDay = lunar.day
      isSonNone = [9, 10, 19, 20, 29, 30].includes(lunar.day)
    }
  } catch {
    /* 1900~2050 밖이면 손 없는 날 판정 생략 */
  }

  const reasons: DayFactor[] = []
  const avoids: DayFactor[] = []
  let modifier = 0

  const addGood = (factor: DayFactor) => {
    modifier += factor.points
    reasons.push(factor)
  }
  const addBad = (factor: DayFactor) => {
    modifier += factor.points
    avoids.push(factor)
  }

  // 1) 건제십이신
  const officerScore = OFFICER_SCORES[purpose][officerIndex]
  if (officerScore > 0) {
    addGood({ code: 'officer_good', points: officerScore, officer: officerIndex })
  } else if (officerScore < 0) {
    addBad({ code: 'officer_bad', points: officerScore, officer: officerIndex })
  }

  // 2) 황도일 / 흑도일
  if (isHuangdao) addGood({ code: 'huangdao', points: 6 })
  else addBad({ code: 'heidao', points: -6 })

  // 3) 천간·지지 오행의 흐름
  if (ELEMENT_GENERATES[stemElement] === branchElement) {
    addGood({ code: 'flow_stem_to_branch', points: 5, elem: stemElement, elem2: branchElement })
  } else if (ELEMENT_GENERATES[branchElement] === stemElement) {
    addGood({ code: 'flow_branch_to_stem', points: 4, elem: branchElement, elem2: stemElement })
  } else if (stemElement === branchElement) {
    addGood({ code: 'flow_same', points: 2, elem: stemElement })
  } else if (ELEMENT_CONTROLS[stemElement] === branchElement) {
    addBad({ code: 'clash', points: -5, elem: stemElement, elem2: branchElement })
  } else if (ELEMENT_CONTROLS[branchElement] === stemElement) {
    addBad({ code: 'clash', points: -3, elem: branchElement, elem2: stemElement })
  }

  // 4) 목적 오행 궁합 (천간 + 지지)
  if (purpose !== 'all') {
    const stemAff = elementAffinityScore(stemElement, purpose)
    const branchAff = elementAffinityScore(branchElement, purpose)
    const hasFit = stemAff.kind === 'fit' || branchAff.kind === 'fit'
    const hasWeak = stemAff.kind === 'weak' || branchAff.kind === 'weak'
    if (hasFit) {
      const fitElem = stemAff.kind === 'fit' ? stemElement : branchElement
      const pts = (stemAff.kind === 'fit' ? stemAff.score : 0) + (branchAff.kind === 'fit' ? Math.round(branchAff.score * 0.6) : 0)
      addGood({ code: 'purpose_fit', points: pts, elem: fitElem })
      if (hasWeak) {
        // 한쪽이 맞고 한쪽이 어긋나면 어긋남도 함께 알린다(작게).
        const weakPts = (stemAff.kind === 'weak' ? stemAff.score : 0) + (branchAff.kind === 'weak' ? Math.round(branchAff.score * 0.6) : 0)
        if (weakPts < 0) addBad({ code: 'purpose_weak', points: weakPts, elem: stemAff.kind === 'weak' ? stemElement : branchElement })
      }
    } else if (hasWeak) {
      const weakElem = stemAff.kind === 'weak' ? stemElement : branchElement
      const pts = (stemAff.kind === 'weak' ? stemAff.score : 0) + (branchAff.kind === 'weak' ? Math.round(branchAff.score * 0.6) : 0)
      addBad({ code: 'purpose_weak', points: pts, elem: weakElem })
    }
  }

  // 5) 손 없는 날
  const sonPts = SON_NONE_POINTS[purpose]
  if (isSonNone && sonPts > 0) addGood({ code: 'son_none', points: sonPts })

  // 6) 천을귀인일
  if (isCheoneul) addGood({ code: 'cheoneul', points: 8 })

  // 7) 월지 역마 — 여행·출발에 가점
  if (isYeokma && (purpose === 'travel' || purpose === 'move' || purpose === 'all')) {
    const pts = purpose === 'travel' ? 5 : purpose === 'move' ? 2 : 2
    addGood({ code: 'yeokma', points: pts })
  }

  // 8) 내 생년월일(선택) 맞춤
  if (personal) {
    // (a) 천간·지지 오행 vs 용신·희신·기신·구신
    const weightOf = (el: Element, isStem: boolean): number => {
      const w = isStem ? 1 : 0.55
      if (el === personal.yongsin) return 12 * w
      if (el === personal.heesin) return 8 * w
      if (el === personal.gisin) return -10 * w
      if (el === personal.gusin) return -6 * w
      return 0
    }
    const elemParts: Array<{ elem: Element; isStem: boolean }> = [
      { elem: stemElement, isStem: true },
      { elem: branchElement, isStem: false },
    ]
    let personalElemScore = 0
    let favKind: 'yongsin' | 'heesin' | null = null
    let favElem: Element | null = null
    let badKind: 'gisin' | 'gusin' | null = null
    let badElem: Element | null = null
    for (const part of elemParts) {
      const pts = weightOf(part.elem, part.isStem)
      personalElemScore += pts
      if (pts > 0) {
        const kind = part.elem === personal.yongsin ? 'yongsin' : 'heesin'
        if (!favKind || (kind === 'yongsin' && favKind !== 'yongsin')) {
          favKind = kind
          favElem = part.elem
        }
      } else if (pts < 0) {
        const kind = part.elem === personal.gisin ? 'gisin' : 'gusin'
        if (!badKind || (kind === 'gisin' && badKind !== 'gisin')) {
          badKind = kind
          badElem = part.elem
        }
      }
    }
    const roundedElemScore = Math.round(personalElemScore)
    if (roundedElemScore > 0 && favKind && favElem) {
      addGood({ code: favKind, points: roundedElemScore, elem: favElem })
    } else if (roundedElemScore < 0 && badKind && badElem) {
      if (badKind === 'gisin') addBad({ code: 'gisin', points: roundedElemScore, elem: personal.yongsin, elem2: badElem })
      else addBad({ code: 'gusin', points: roundedElemScore, elem: personal.heesin, elem2: badElem })
    }

    // (b) 부족한 오행을 채우는 날
    if (personal.missingElements.length > 0) {
      if (personal.missingElements.includes(stemElement)) {
        addGood({ code: 'missing', points: 4, elem: stemElement })
      } else if (personal.missingElements.includes(branchElement)) {
        addGood({ code: 'missing', points: 2, elem: branchElement })
      }
    }

    // (c) 내 일지와의 관계 (육합·삼합·충)
    const rel = branchRelation(personal.dayBranchIndex, branchIndex)
    if (rel === 'hap') addGood({ code: 'hap', points: 6 })
    else if (rel === 'samhap') addGood({ code: 'samhap', points: 3 })
    else if (rel === 'chung') addBad({ code: 'chung', points: -8 })

    // (d) 내 일간과 천간합 / 같은 천간
    if (stemIndex === personal.dayMasterStemIndex) {
      addGood({ code: 'same_stem', points: 2 })
    } else if (STEM_HAP_PAIRS.some(([a, b]) =>
      (a === stemIndex && b === personal.dayMasterStemIndex) ||
      (b === stemIndex && a === personal.dayMasterStemIndex))) {
      addGood({ code: 'stem_hap', points: 4 })
    }
  }

  // 기본 62점(평균적 일진)에 요소별 가점·감점을 더한다. 대길(86+)은 여러 길신이
  // 겹치는 날에만 드물게 나오고, 주의(58 미만)는 흉신·충이 겹친 날에 나온다.
  const rawScore = 62 + modifier
  const score = Math.round(clamp(rawScore, 5, 100))
  const grade = gradeOfScore(score)

  reasons.sort((a, b) => b.points - a.points)
  avoids.sort((a, b) => a.points - b.points)

  const info: DayInfo = {
    ymd,
    year,
    month,
    day,
    dayOfWeek: dayOfWeekOf(year, month, day),
    stemIndex,
    branchIndex,
    stemHanja: STEMS_HANJA[stemIndex],
    branchHanja: BRANCHES_HANJA[branchIndex],
    ganjiHanja: `${STEMS_HANJA[stemIndex]}${BRANCHES_HANJA[branchIndex]}`,
    ganjiKorean: `${STEMS_KR[stemIndex]}${BRANCHES_KR[branchIndex]}`,
    stemElement,
    branchElement,
    monthBranchIndex,
    officerIndex,
    huangdaoGodIndex,
    isHuangdao,
    isHeidao,
    isCheoneul,
    isYeokma,
    isSonNone,
    lunarDay,
    score,
    grade,
    reasons,
    avoids,
    bestHours: pickBestHours(purpose, stemIndex, branchIndex, personal),
    personalApplied: Boolean(personal),
  }
  dayInfoCache.set(cacheKey, info)
  return info
}

// ─── 월간 달력 ────────────────────────────────────────────────────────────────

/** 일요일 시작 6주(42칸) 달력 셀. 앞뒤 다른 달의 날짜는 info=null */
export function buildMonthCells(
  year: number,
  month: number,
  purpose: CalendarPurpose,
  personal: CalendarPersonal | null = null,
): CalendarDayCell[] {
  const firstDow = dayOfWeekOf(year, month, 1)
  const start = new Date(Date.UTC(year, month - 1, 1 - firstDow))
  const cells: CalendarDayCell[] = []
  for (let i = 0; i < 42; i += 1) {
    const cur = new Date(start.getTime() + i * 24 * 60 * 60 * 1000)
    const cy = cur.getUTCFullYear()
    const cm = cur.getUTCMonth() + 1
    const cd = cur.getUTCDate()
    const inMonth = cy === year && cm === month
    cells.push({
      ymd: ymdString(cy, cm, cd),
      year: cy,
      month: cm,
      day: cd,
      dayOfWeek: cur.getUTCDay(),
      inMonth,
      info: inMonth ? getDayInfo(cy, cm, cd, purpose, personal) : null,
    })
  }
  return cells
}

/** 그 달의 길일 상위 N개(점수 내림차순, 같으면 빠른 날짜 우선) */
export function getTopDays(
  year: number,
  month: number,
  purpose: CalendarPurpose,
  personal: CalendarPersonal | null = null,
  count = 3,
): DayInfo[] {
  const days = daysInMonth(year, month)
  const list: DayInfo[] = []
  for (let d = 1; d <= days; d += 1) {
    list.push(getDayInfo(year, month, d, purpose, personal))
  }
  list.sort((a, b) => b.score - a.score || a.day - b.day)
  return list.slice(0, count)
}
