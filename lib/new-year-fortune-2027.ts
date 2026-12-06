/**
 * 2027 신년운세 (정미년) — 연간 총운 + 월별 운세 점수 엔진
 * ─────────────────────────────────────────────────────────────
 * `lib/saju-engine.ts`의 만세력 계산 결과(원국·일간·오행·신강약·용신)와
 * 세운(2027 정미)·월운 간지를 그대로 입력으로 받아, 사람마다 다른
 * 점수·행운 요소·주의점을 결정적으로 계산한다.
 *
 * 문장(해석)은 `lib/saju-interpretation.ts`의 12개국어 사주 문장 팩을 쓰고,
 * 이 모듈은 "숫자와 선택"만 담당한다. 같은 입력에는 항상 같은 결과가 나온다.
 */

import {
  BRANCH_ELEMENTS,
  ELEMENT_CONTROLS,
  ELEMENT_GENERATES,
  STEM_ELEMENTS,
  chartRelations,
  sewoonPillar,
  tenGodGroupOf,
  tenGodOf,
  wolwoonPillar,
  type Element,
  type SajuChart,
  type StrengthLevel,
  type TenGod,
  type TenGodGroup,
} from './saju-engine'
// 월별 점수는 총평 문장이 말하는 '가장 좋은 달/주의할 달'과 어긋나지 않도록
// 같은 신호(monthScore)를 그대로 쓴다.
import { monthScore } from './saju-interpretation'

export const NEW_YEAR_2027 = 2027

export type NewYearDomain = 'wealth' | 'career' | 'love' | 'health'
export type ScoreBand = 'good' | 'steady' | 'careful'
export type MonthRelation = 'hap' | 'chung' | 'samhap'

export const NEW_YEAR_DOMAINS: NewYearDomain[] = ['wealth', 'career', 'love', 'health']

/**
 * 그 달의 십성 그룹에 맞춰 월별 해설의 초점(카테고리)을 고른다.
 * 같은 달이라도 사람마다 다른 초점의 문장이 나오게 하는 장치다.
 */
export function monthlyCategoryForGroup(group: TenGodGroup): 'wealth' | 'business' | 'love' | 'relationships' | 'health' {
  switch (group) {
    case 'wealth':
      return 'wealth'
    case 'authority':
      return 'business'
    case 'output':
      return 'love'
    case 'peer':
      return 'relationships'
    default:
      return 'health'
  }
}

export interface NewYearDomainFortune {
  key: NewYearDomain
  score: number
  band: ScoreBand
}

export interface NewYearMonthFortune {
  month: number
  ganjiHanja: string
  ganjiKorean: string
  tenGod: TenGod
  group: TenGodGroup
  score: number
  band: ScoreBand
  relations: MonthRelation[]
}

export interface NewYearFortuneReport {
  year: number
  yearPillar: { hanja: string; korean: string }
  yearTenGod: TenGod
  yearTenGodGroup: TenGodGroup
  dayMaster: { hanja: string; korean: string; element: Element }
  strength: StrengthLevel
  yongsin: Element
  heesin: Element
  overallScore: number
  overallBand: ScoreBand
  domains: NewYearDomainFortune[]
  months: NewYearMonthFortune[]
  bestMonth: number
  cautionMonth: number
  /** 행운의 색·방향·숫자는 보완 오행(용신) 기준 */
  lucky: { colorElement: Element; directionElement: Element; numbers: string }
  /** 가장 약한 영역 + 충(沖) 여부로 만드는 주의 문구 키 */
  cautions: Array<'wealth' | 'career' | 'love' | 'health' | 'chung'>
  /** 계산에 쓰인 안정 시드(같은 프로필이면 항상 같다) */
  seed: number
}

/** 십성 그룹이 각 영역에 주는 기본 가중치 */
const GROUP_DOMAIN_BIAS: Record<TenGodGroup, Record<NewYearDomain, number>> = {
  peer: { wealth: -0.7, career: 0.2, love: -0.1, health: 0.5 },
  output: { wealth: 0.3, career: 0.4, love: 0.7, health: -0.3 },
  wealth: { wealth: 1.0, career: 0.6, love: 0.4, health: -0.4 },
  authority: { wealth: 0.2, career: 1.0, love: -0.2, health: -0.7 },
  resource: { wealth: 0.1, career: 0.3, love: 0.2, health: 1.0 },
}

/** 오행별 행운 숫자 (기존 사주 화면과 동일한 값) */
const ELEMENT_NUMBERS: Record<Element, string> = {
  wood: '3, 8',
  fire: '2, 7',
  earth: '5, 10',
  metal: '4, 9',
  water: '1, 6',
}

const DOMAIN_WEIGHT: Record<NewYearDomain, number> = {
  wealth: 0.28,
  career: 0.28,
  love: 0.22,
  health: 0.22,
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

function round1(value: number): number {
  return Math.round(value * 10) / 10
}

/** 시드·소금으로 0~1 사이 결정적 난수 (같은 입력 → 같은 값) */
function unitNoise(seed: number, salt: number): number {
  let h = Math.imul((Math.abs(seed | 0) + 0x9e3779b9) | 0, 2654435761) ^ Math.imul(salt + 7, 40503)
  h = Math.imul(h ^ (h >>> 15), 2246822507)
  h = (h ^ (h >>> 13)) >>> 0
  return (h % 10000) / 10000
}

function bandOf(score: number, good = 7.0, steady = 5.5): ScoreBand {
  if (score >= good) return 'good'
  if (score >= steady) return 'steady'
  return 'careful'
}

/**
 * 세운/월운 오행이 원국에 들어올 때의 가점·감점.
 * 용신·희신이면 힘을 실어 주고, 일간을 극하거나 용신을 극하면 눌린다.
 */
export function elementAffinity(chart: SajuChart, element: Element): number {
  const yongsin = chart.yongsin
  const heesin = chart.heesin
  const dayMaster = chart.dayMaster.element

  if (element === yongsin) return 1.1
  if (element === heesin) return 0.6
  if (ELEMENT_GENERATES[element] === yongsin) return 0.4
  if (ELEMENT_GENERATES[yongsin] === element) return 0.1
  if (ELEMENT_CONTROLS[element] === yongsin) return -0.9
  if (ELEMENT_CONTROLS[element] === dayMaster) return -0.6
  if (ELEMENT_CONTROLS[yongsin] === element) return -0.4
  return 0
}

/** 원국 지지와의 합·충 관계를 점수로 환산 */
export function relationAffinity(chart: SajuChart, branchIndex: number): number {
  const relations = chartRelations(chart, branchIndex)
  let score = 0
  for (const relation of relations) {
    if (relation.relation === 'hap') score += 0.7
    else if (relation.relation === 'samhap') score += 0.35
    else if (relation.relation === 'chung') score -= 0.8
  }
  return clamp(score, -1.3, 1.3)
}

function relationsOf(chart: SajuChart, branchIndex: number): MonthRelation[] {
  const kinds = new Set<MonthRelation>()
  for (const relation of chartRelations(chart, branchIndex)) {
    kinds.add(relation.relation)
  }
  // 합과 충이 동시에 잡히면 충을 먼저 보여 준다(주의가 우선).
  return (['chung', 'hap', 'samhap'] as MonthRelation[]).filter((k) => kinds.has(k))
}

/**
 * 2027 신년운세 계산 본체.
 * @param chart 만세력 엔진으로 계산한 원국
 * @param seed  프로필 기반 안정 시드 (없으면 원국 값으로 대체)
 */
export function buildNewYearFortune2027(
  chart: SajuChart,
  seed = chart.input.year * 10000 + chart.input.month * 100 + chart.input.day
): NewYearFortuneReport {
  const year = NEW_YEAR_2027
  const yearPillar = sewoonPillar(year)
  const yearTenGod = tenGodOf(chart.dayMaster.stemIndex, yearPillar.stemIndex)
  const yearTenGodGroup = tenGodGroupOf(yearTenGod)
  const yearStemElement = STEM_ELEMENTS[yearPillar.stemIndex]
  const yearBranchElement = BRANCH_ELEMENTS[yearPillar.branchIndex]

  const yearElementScore = elementAffinity(chart, yearStemElement) * 0.55 + elementAffinity(chart, yearBranchElement) * 0.25
  const yearRelationScore = relationAffinity(chart, yearPillar.branchIndex)

  const domains: NewYearDomainFortune[] = NEW_YEAR_DOMAINS.map((key, index) => {
    const noise = (unitNoise(seed, index + 11) - 0.5) * 0.9
    const raw =
      5.6 +
      GROUP_DOMAIN_BIAS[yearTenGodGroup][key] +
      yearElementScore +
      yearRelationScore * 0.5 +
      noise
    const score = round1(clamp(raw, 3.4, 9.4))
    return { key, score, band: bandOf(score) }
  })

  const overallRaw = domains.reduce((sum, domain) => sum + domain.score * DOMAIN_WEIGHT[domain.key], 0)
  const overallScore = round1(clamp(overallRaw, 3.6, 9.4))

  const months: NewYearMonthFortune[] = []
  for (let month = 1; month <= 12; month += 1) {
    const pillar = wolwoonPillar(year, month)
    const tenGod = tenGodOf(chart.dayMaster.stemIndex, pillar.stemIndex)
    const signal = monthScore(chart, year, month)
    const score = round1(clamp(5.2 + signal * 0.55, 3.2, 9.3))
    months.push({
      month,
      ganjiHanja: pillar.hanja,
      ganjiKorean: pillar.korean,
      tenGod,
      group: tenGodGroupOf(tenGod),
      score,
      band: bandOf(score, 7.0, 5.0),
      relations: relationsOf(chart, pillar.branchIndex),
    })
  }

  let bestMonth = months[0].month
  let cautionMonth = months[0].month
  let bestScore = months[0].score
  let cautionScore = months[0].score
  for (const monthFortune of months) {
    if (monthFortune.score > bestScore) {
      bestScore = monthFortune.score
      bestMonth = monthFortune.month
    }
    if (monthFortune.score < cautionScore) {
      cautionScore = monthFortune.score
      cautionMonth = monthFortune.month
    }
  }
  if (bestMonth === cautionMonth) {
    cautionMonth = (bestMonth % 12) + 1
  }

  const weakest = domains.reduce((low, domain) => (domain.score < low.score ? domain : low), domains[0])
  const cautions: NewYearFortuneReport['cautions'] = [weakest.key]
  if (yearRelationScore < 0) cautions.push('chung')

  const luckyElement = chart.yongsin

  return {
    year,
    yearPillar: { hanja: yearPillar.hanja, korean: yearPillar.korean },
    yearTenGod,
    yearTenGodGroup,
    dayMaster: {
      hanja: chart.dayMaster.stem,
      korean: chart.dayMaster.stemKr,
      element: chart.dayMaster.element,
    },
    strength: chart.strength.level,
    yongsin: chart.yongsin,
    heesin: chart.heesin,
    overallScore,
    overallBand: bandOf(overallScore),
    domains,
    months,
    bestMonth,
    cautionMonth,
    lucky: {
      colorElement: luckyElement,
      directionElement: luckyElement,
      numbers: ELEMENT_NUMBERS[luckyElement],
    },
    cautions,
    seed,
  }
}
