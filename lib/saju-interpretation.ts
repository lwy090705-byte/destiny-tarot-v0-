import type { Language } from './i18n'
import type { FortuneCategory } from './types'
import { getFortuneContentLanguage } from './fortune-generator'
import { getSajuContent } from './saju-content'
import type { SajuContentPack } from './saju-content/types'
import {
  BRANCH_ELEMENTS,
  ELEMENTS,
  ELEMENT_CONTROLS,
  STEM_ELEMENTS,
  chartRelations,
  findDaewoonForAge,
  seasonKeyOfBranch,
  sewoonPillar,
  tenGodOf,
  wolwoonPillar,
  type DaewoonPillar,
  type Element,
  type SajuChart,
  type TenGod,
} from './saju-engine'

/** ---------------------------------------------------------------------------
 * 사주 해석 조립 엔진
 *
 * 사주 원국(일간·오행·월령·십성·대운)과 세운/월운 간지를 문장 팩과 결합해
 * 사용자마다 다른 문단을 만든다. 기존 풀 방식(11~14개 문단 중 선택)과 달리
 * 원국 값이 문장 선택과 내용에 직접 반영된다.
 * ------------------------------------------------------------------------- */

function fill(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => {
    const value = vars[key]
    return value === undefined ? match : String(value)
  })
}

function pickOne<T>(items: readonly T[], seed: number, salt = 0): T {
  if (items.length === 0) {
    throw new Error('pickOne: empty array')
  }
  const index = Math.abs(Math.floor(seed / 7) + salt * 131) % items.length
  return items[index]
}

function packFor(language: Language): SajuContentPack {
  return getSajuContent(getFortuneContentLanguage(language))
}

function heavensPillarText(chart: SajuChart): string {
  const parts = [chart.yearPillar.hanja, chart.monthPillar.hanja, chart.dayPillar.hanja]
  if (chart.hourPillar) parts.push(chart.hourPillar.hanja)
  return parts.join('·')
}

function weakestElement(chart: SajuChart): Element {
  return ELEMENTS.reduce((lowest, el) =>
    chart.elementScores[el] < chart.elementScores[lowest] ? el : lowest
  )
}

/** 월운 점수: 용신·희신이 오는 달, 원국과 합하는 달을 높게, 충하는 달을 낮게 */
export function monthScore(chart: SajuChart, year: number, month: number): number {
  const pillar = wolwoonPillar(year, month)
  const stemElement = STEM_ELEMENTS[pillar.stemIndex]
  const branchElement = BRANCH_ELEMENTS[pillar.branchIndex]
  let score = 0
  if (stemElement === chart.yongsin) score += 2.5
  if (branchElement === chart.yongsin) score += 2.5
  if (stemElement === chart.heesin) score += 1
  if (branchElement === chart.heesin) score += 1
  if (stemElement === chart.dayMaster.element) score += 0.5
  for (const relation of chartRelations(chart, pillar.branchIndex)) {
    if (relation.relation === 'hap') score += 1
    if (relation.relation === 'samhap') score += 0.5
    if (relation.relation === 'chung') score -= 2
  }
  return score
}

function bestAndCautionMonths(chart: SajuChart, year: number): { best: number; caution: number } {
  let best = 1
  let caution = 1
  let bestScore = -Infinity
  let cautionScore = Infinity
  for (let month = 1; month <= 12; month += 1) {
    const score = monthScore(chart, year, month)
    if (score > bestScore) {
      bestScore = score
      best = month
    }
    if (score < cautionScore) {
      cautionScore = score
      caution = month
    }
  }
  if (best === caution) caution = (best % 12) + 1
  return { best, caution }
}

function relationSentence(pack: SajuContentPack, chart: SajuChart, branchIndex: number): string {
  const relations = chartRelations(chart, branchIndex)
  if (relations.length === 0) return ''
  const chung = relations.find((r) => r.relation === 'chung')
  if (chung) {
    return fill(pack.templates.chungLine, { target: pack.templates.targets[chung.target] })
  }
  const hap = relations.find((r) => r.relation === 'hap' || r.relation === 'samhap')
  if (hap) {
    return fill(pack.templates.hapLine, { target: pack.templates.targets[hap.target] })
  }
  return ''
}

function identitySentences(chart: SajuChart, pack: SajuContentPack): string[] {
  const support = Math.round(chart.strength.supportRatio * 100)
  return [
    pack.dayMaster[chart.dayMaster.stemIndex] ?? '',
    pack.season[chart.monthBranchIndex] ?? '',
    fill(pack.templates.strengthLine, {
      strength: pack.strength[chart.strength.level],
      support,
    }),
  ]
}

function balanceSentence(chart: SajuChart, pack: SajuContentPack): string {
  const strong = [fill(pack.templates.dominantLine, { element: pack.elements[chart.dominantElement] })]
  const dominantText = pack.elementStrong[chart.dominantElement]
  if (dominantText) strong.push(dominantText)
  const weakElement = chart.missingElements[0] ?? weakestElement(chart)
  strong.push(fill(pack.templates.weakLine, { element: pack.elements[weakElement] }))
  const weakText = pack.elementWeak[weakElement]
  if (weakText) strong.push(weakText)
  return strong.join(' ')
}

function adviceSentence(chart: SajuChart, pack: SajuContentPack, seed = 0): string {
  const element: Element =
    Math.abs(Math.floor(seed / 11)) % 4 === 0 && chart.heesin !== chart.yongsin
      ? chart.heesin
      : chart.yongsin
  return fill(pack.templates.adviceLine, {
    element: pack.elements[element],
    advice: pack.advice[element],
  })
}

/** 카테고리별로 읽어야 할 오행 (재물=재성, 사업=관성, 연애=배우자성, 대인=비겁, 건강=과다 오행) */
function categoryElement(chart: SajuChart, category: FortuneCategory): Element | null {
  const dayMaster = chart.dayMaster.element
  const authority = ELEMENTS.find((el) => ELEMENT_CONTROLS[el] === dayMaster) ?? 'metal'
  switch (category) {
    case 'wealth':
      return ELEMENT_CONTROLS[dayMaster]
    case 'business':
      return authority
    case 'love':
      return chart.input.gender === 'female' ? authority : ELEMENT_CONTROLS[dayMaster]
    case 'relationships':
      return dayMaster
    case 'health':
      return chart.dominantElement
    default:
      return null
  }
}

function categoryElementSentence(
  chart: SajuChart,
  pack: SajuContentPack,
  category: FortuneCategory
): string {
  const element = categoryElement(chart, category)
  if (!element) return ''
  // 이미 원국 대표 오행으로 설명한 경우 중복을 피한다
  if (element === chart.dominantElement) return ''
  const percent = chart.elementPercent[element]
  const tone = percent >= 30 ? pack.elementStrong[element] : pack.elementWeak[element]
  return `${fill(pack.templates.categoryElementLine, {
    element: pack.elements[element],
    percent,
    category: pack.categoryLabels[category],
  })} ${tone}`
}

function daewoonSentence(pack: SajuContentPack, pillar: DaewoonPillar | null, age: number): string {
  if (!pillar) return ''
  return fill(pack.templates.daewoonLine, { age, ganzhi: pillar.hanja })
}

function joinParagraph(sentences: string[]): string {
  return sentences
    .map((s) => s.trim())
    .filter(Boolean)
    .join(' ')
    .replace(/\s+([.,!?])/g, '$1')
    .replace(/\s{2,}/g, ' ')
    .trim()
}

export interface SajuTextParams {
  chart: SajuChart
  year: number
  category: FortuneCategory
  language: Language
  seed: number
}

/** 한 해 운세 — 원국 + 세운 간지 + 카테고리 + 월운 타이밍 */
export function buildYearlySajuText(params: SajuTextParams): string {
  const { chart, year, category, language, seed } = params
  const pack = packFor(language)
  const yearPillar = sewoonPillar(year)
  const tenGod: TenGod = tenGodOf(chart.dayMaster.stemIndex, yearPillar.stemIndex)
  const { best, caution } = bestAndCautionMonths(chart, year)

  const sentences: string[] = [
    ...identitySentences(chart, pack),
    balanceSentence(chart, pack),
    fill(pack.templates.yearLuckLine, {
      year,
      ganzhi: yearPillar.hanja,
      tenGod: pack.tenGodNames[tenGod],
    }),
    pack.tenGod[tenGod] ?? '',
    relationSentence(pack, chart, yearPillar.branchIndex),
    categoryElementSentence(chart, pack, category),
    pack.category[category] ?? '',
    `${fill(pack.templates.bestMonthLine, { month: best })} ${fill(pack.templates.cautionMonthLine, { month: caution })}`,
    adviceSentence(chart, pack, seed + year),
  ]
  return joinParagraph(sentences)
}

/** 월별 운세 — 그 달의 월운 간지 + 원국 반응 + 카테고리 */
export function buildMonthlySajuText(params: SajuTextParams & { month: number }): string {
  const { chart, year, month, category, language, seed } = params
  const pack = packFor(language)
  const monthPillar = wolwoonPillar(year, month)
  const tenGod = tenGodOf(chart.dayMaster.stemIndex, monthPillar.stemIndex)
  const branch = monthPillar.branchIndex

  const sentences: string[] = [
    fill(pack.templates.monthHead, {
      month,
      ganzhi: monthPillar.hanja,
      season: pack.seasons[seasonKeyOfBranch(branch)] ?? '',
    }),
    pack.tenGod[tenGod] ?? '',
    relationSentence(pack, chart, branch),
    pack.category[category] ?? '',
    pack.accent[Math.abs(Math.floor(seed / 7) + month * 13) % pack.accent.length] ?? '',
    adviceSentence(chart, pack, seed + month * 29),
  ]
  return joinParagraph(sentences)
}

export interface LifetimeSajuTexts {
  early: string
  mid: string
  late: string
}

/** 평생운 — 초년/중년/말년을 대운 흐름과 원국으로 설명 */
export function buildLifetimeSajuTexts(params: {
  chart: SajuChart
  category: FortuneCategory
  language: Language
  seed: number
}): LifetimeSajuTexts {
  const { chart, category, language, seed } = params
  const pack = packFor(language)
  const earlyPillar =
    chart.daewoon.pillars[0] ?? findDaewoonForAge(chart.daewoon, 20)
  const midPillar = findDaewoonForAge(chart.daewoon, 45)
  const latePillar = findDaewoonForAge(chart.daewoon, 65)

  const early = joinParagraph([
    pack.phases.early,
    daewoonSentence(pack, earlyPillar, earlyPillar?.startAge ?? chart.daewoon.startAgeYears),
    earlyPillar ? pack.tenGod[earlyPillar.tenGod] ?? '' : '',
    pack.dayMaster[chart.dayMaster.stemIndex] ?? '',
  ])

  const mid = joinParagraph([
    pack.phases.mid,
    daewoonSentence(pack, midPillar, midPillar?.startAge ?? 40),
    midPillar ? pack.tenGod[midPillar.tenGod] ?? '' : '',
    pack.category[category] ?? '',
    balanceSentence(chart, pack),
  ])

  const late = joinParagraph([
    pack.phases.late,
    daewoonSentence(pack, latePillar, latePillar?.startAge ?? 60),
    latePillar ? pack.tenGod[latePillar.tenGod] ?? '' : '',
    pickOne(pack.accent, seed, 5),
    adviceSentence(chart, pack),
  ])

  return { early, mid, late }
}

export type NewYearDomainKey = 'wealth' | 'career' | 'love' | 'health'

/**
 * 신년운세(연간 4영역) 해설 — 영역별로 짧은 문단을 만든다.
 * 총평과 달리 원국 소개 문장은 넣지 않아, 네 영역을 나란히 읽어도 군더더기가 없다.
 * `seed`는 호출부 호환을 위해 받아 두되 문장 선택에는 쓰지 않는다(영역 간 중복 방지).
 */
export function buildNewYearDomainTexts(params: {
  chart: SajuChart
  year: number
  language: Language
  seed: number
}): Record<NewYearDomainKey, string> {
  const { chart, language } = params
  const pack = packFor(language)
  const categoryOf: Record<NewYearDomainKey, FortuneCategory> = {
    wealth: 'wealth',
    career: 'business',
    love: 'love',
    health: 'health',
  }

  const textFor = (key: NewYearDomainKey): string => {
    const category = categoryOf[key]
    const element = categoryElement(chart, category)
    if (key === 'health') {
      // 건강운은 생활 리듬을 먼저 말하고, 과다한 오행을 달래는 개운 문장을 붙인다.
      return joinParagraph([
        pack.category.health,
        pack.advice[chart.dominantElement] ?? '',
      ])
    }
    const percentLine =
      element && pack.templates.categoryElementLine
        ? fill(pack.templates.categoryElementLine, {
            element: pack.elements[element],
            percent: chart.elementPercent[element],
            category: pack.categoryLabels[category],
          })
        : ''
    if (key === 'love') {
      return joinParagraph([
        pack.category.love,
        percentLine,
        pack.category.relationships,
      ])
    }
    return joinParagraph([pack.category[category], percentLine])
  }

  return {
    wealth: textFor('wealth'),
    career: textFor('career'),
    love: textFor('love'),
    health: textFor('health'),
  }
}

/** 진단/디버그용 요약 (PR 문서·검증 스크립트에서 사용) */
export function buildSajuSummaryText(chart: SajuChart, language: Language = 'ko'): string {
  const pack = packFor(language)
  return joinParagraph([
    fill(pack.templates.chartLine, {
      pillars: heavensPillarText(chart),
      hour: chart.hourPillar ? '' : pack.templates.hourUnknown,
    }),
    ...identitySentences(chart, pack),
    balanceSentence(chart, pack),
    adviceSentence(chart, pack),
  ])
}

/** 음력 변환 안내 (음력 입력일 때만) */
export function buildLunarNote(chart: SajuChart, language: Language): string {
  if (!chart.input.isLunar) return ''
  const pack = packFor(language)
  return fill(pack.templates.lunarNote, {
    lunar: `${chart.input.year}-${chart.input.month}-${chart.input.day}`,
    solar: `${chart.solar.year}-${chart.solar.month}-${chart.solar.day}`,
  })
}
