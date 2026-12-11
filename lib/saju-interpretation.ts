import type { Language } from './i18n'
import type { FortuneCategory } from './types'
import { getFortuneContentLanguage } from './fortune-generator'
import { getSajuContent } from './saju-content'
import type { SajuCategoryDeep, SajuContentPack, SajuPhase } from './saju-content/types'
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

/**
 * 카테고리별로 읽어야 할 오행.
 * 재물=내가 극하는 오행(재성), 사업=나를 극하는 오행(관성), 연애=배우자성(남=재성, 여=관성),
 * 대인=일간과 같은 오행(비겁), 건강=가장 얇은 오행(부족한 기운)이다.
 */
function categoryElement(chart: SajuChart, category: FortuneCategory): Element {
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
      return chart.missingElements[0] ?? weakestElement(chart)
    default:
      return chart.dominantElement
  }
}

function deepFor(pack: SajuContentPack, category: FortuneCategory): SajuCategoryDeep | undefined {
  return pack.categoryDeep?.[category]
}

/** 카테고리 심층 문장의 치환 값 — 기준 오행·비율·가장 두터운 오행 */
function deepVars(chart: SajuChart, pack: SajuContentPack, element: Element) {
  return {
    element: pack.elements[element],
    percent: chart.elementPercent[element],
    dominant: pack.elements[chart.dominantElement],
  }
}

/** 카테고리별 십신 문장. 없으면 기존 공통 십신 문장으로 대체한다. */
function categoryTenGod(pack: SajuContentPack, category: FortuneCategory, tenGod: TenGod): string {
  return deepFor(pack, category)?.tenGod?.[tenGod] ?? pack.tenGod[tenGod] ?? ''
}

/** 카테고리별 인생 구간 문장. 없으면 기존 공통 구간 문장으로 대체한다. */
function categoryPhase(
  pack: SajuContentPack,
  category: FortuneCategory,
  phase: SajuPhase
): string {
  return deepFor(pack, category)?.phases?.[phase] ?? pack.phases[phase]
}

/**
 * 카테고리의 기준 오행이 원국에서 두터운지 얇은지를 카테고리 문장으로 설명한다.
 * 건강운은 과다한 오행(몸의 열)을 먼저 보므로 strongTone을 과다 오행에 붙인다.
 */
function categoryToneSentence(
  chart: SajuChart,
  pack: SajuContentPack,
  category: FortuneCategory
): string {
  const deep = deepFor(pack, category)
  if (!deep) return ''
  const element = categoryElement(chart, category)
  const percent = chart.elementPercent[element]
  const dominantPercent = chart.elementPercent[chart.dominantElement]
  if (category === 'health' && dominantPercent >= 30 && chart.dominantElement !== element) {
    const organ = deep.elementOrgan?.[chart.dominantElement] ?? ''
    return `${fill(deep.strongTone, deepVars(chart, pack, chart.dominantElement))} ${organ}`.trim()
  }
  const organ = category === 'health' ? deep.elementOrgan?.[element] ?? '' : ''
  return `${fill(percent >= 25 ? deep.strongTone : deep.weakTone, deepVars(chart, pack, element))} ${organ}`.trim()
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

/**
 * 한 해 운세 — 카테고리마다 읽는 기준을 다르게 잡아 문단 자체를 분리한다.
 * 총운만 원국 기질·오행 균형을 앞세우고, 나머지 카테고리는 그 운의 기준 오행과
 * 세운 십신이 실제로 어떻게 작용하는지부터 말한다.
 */
export function buildYearlySajuText(params: SajuTextParams): string {
  const { chart, year, category, language, seed } = params
  const pack = packFor(language)
  const yearPillar = sewoonPillar(year)
  const tenGod: TenGod = tenGodOf(chart.dayMaster.stemIndex, yearPillar.stemIndex)
  const { best, caution } = bestAndCautionMonths(chart, year)
  const deep = deepFor(pack, category)

  const sentences: string[] = []

  if (category === 'total' || !deep) {
    sentences.push(...identitySentences(chart, pack), balanceSentence(chart, pack))
  } else {
    sentences.push(fill(deep.lens, deepVars(chart, pack, categoryElement(chart, category))))
    sentences.push(categoryToneSentence(chart, pack, category))
  }

  sentences.push(
    fill(pack.templates.yearLuckLine, {
      year,
      ganzhi: yearPillar.hanja,
      tenGod: pack.tenGodNames[tenGod],
    })
  )
  sentences.push(categoryTenGod(pack, category, tenGod))

  if (category === 'total' || category === 'love' || category === 'relationships') {
    sentences.push(relationSentence(pack, chart, yearPillar.branchIndex))
  }

  if (deep) {
    sentences.push(fill(deep.timing, { best, caution }))
  } else {
    sentences.push(
      `${fill(pack.templates.bestMonthLine, { month: best })} ${fill(pack.templates.cautionMonthLine, { month: caution })}`
    )
  }

  sentences.push(deep?.action ?? pack.category[category] ?? adviceSentence(chart, pack, seed + year))
  if (category === 'total' || !deep) sentences.push(adviceSentence(chart, pack, seed + year))

  return joinParagraph(sentences)
}

/**
 * 같은 달 6개 카테고리가 서로 다른 문장을 갖게 하는 카테고리별 시드 소금값.
 * accent 문장 배열은 6개이므로 salt를 0~5로 두면 카테고리마다 다른 문장이 선택된다.
 */
const CATEGORY_SEED_SALT: Record<FortuneCategory, number> = {
  total: 0,
  wealth: 1,
  business: 2,
  love: 3,
  relationships: 4,
  health: 5,
}

/**
 * 월별 운세 — 그 달의 월운 십신을 카테고리 관점으로 읽는다.
 * 같은 달이라도 재물운은 재물의 언어로, 애정운은 감정의 언어로 해석된다.
 */
export function buildMonthlySajuText(params: SajuTextParams & { month: number }): string {
  const { chart, year, month, category, language, seed } = params
  const pack = packFor(language)
  const monthPillar = wolwoonPillar(year, month)
  const tenGod = tenGodOf(chart.dayMaster.stemIndex, monthPillar.stemIndex)
  const branch = monthPillar.branchIndex
  const deep = deepFor(pack, category)
  // 카테고리마다 accent·advice가 같은 문장으로 겹치지 않도록 시드에 카테고리 값을 더한다.
  const categorySalt = CATEGORY_SEED_SALT[category] ?? 0

  const sentences: string[] = [
    fill(pack.templates.monthHead, {
      month,
      ganzhi: monthPillar.hanja,
      season: pack.seasons[seasonKeyOfBranch(branch)] ?? '',
    }),
  ]

  if (category === 'total' || !deep) {
    sentences.push(pack.tenGod[tenGod] ?? '', pack.category[category] ?? '')
  } else {
    // 카테고리마다 보는 기준 오행이 다르므로, 무엇을 기준으로 읽는지(lens)와
    // 그 오행이 두터운지 얇은지(tone)를 먼저 말해 문단 자체를 분리한다.
    sentences.push(fill(deep.lens, deepVars(chart, pack, categoryElement(chart, category))))
    sentences.push(categoryToneSentence(chart, pack, category))
    sentences.push(categoryTenGod(pack, category, tenGod))
  }

  if (category === 'love' || category === 'relationships') {
    sentences.push(relationSentence(pack, chart, branch))
  }

  sentences.push(
    pack.accent[
      // accent 문장은 6개이고 salt*131의 나머지가 카테고리마다 달라져 같은 달이라도 다른 문장이 온다.
      Math.abs(Math.floor(seed / 7) + month * 13 + categorySalt * 131) % pack.accent.length
    ] ?? '',
    // adviceSentence는 seed를 11로 나눠 용신/희신을 고르므로, salt*11이면 카테고리마다
    // 보완 오행이 달라져 개운 조언도 같은 문장으로 끝나지 않는다.
    adviceSentence(chart, pack, seed + month * 29 + categorySalt * 11)
  )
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

  const deep = deepFor(pack, category)

  const early = joinParagraph([
    categoryPhase(pack, category, 'early'),
    daewoonSentence(pack, earlyPillar, earlyPillar?.startAge ?? chart.daewoon.startAgeYears),
    earlyPillar ? categoryTenGod(pack, category, earlyPillar.tenGod) : '',
    category === 'total' || !deep ? pack.dayMaster[chart.dayMaster.stemIndex] ?? '' : '',
  ])

  const mid = joinParagraph([
    categoryPhase(pack, category, 'mid'),
    daewoonSentence(pack, midPillar, midPillar?.startAge ?? 40),
    midPillar ? categoryTenGod(pack, category, midPillar.tenGod) : '',
    category === 'total' || !deep ? balanceSentence(chart, pack) : categoryToneSentence(chart, pack, category),
  ])

  const late = joinParagraph([
    categoryPhase(pack, category, 'late'),
    daewoonSentence(pack, latePillar, latePillar?.startAge ?? 60),
    latePillar ? categoryTenGod(pack, category, latePillar.tenGod) : '',
    pickOne(pack.accent, seed, 5),
    deep?.action ?? adviceSentence(chart, pack),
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
  const { chart, year, language } = params
  const pack = packFor(language)
  const categoryOf: Record<NewYearDomainKey, FortuneCategory> = {
    wealth: 'wealth',
    career: 'business',
    love: 'love',
    health: 'health',
  }
  const yearTenGod = tenGodOf(chart.dayMaster.stemIndex, sewoonPillar(year).stemIndex)

  const textFor = (key: NewYearDomainKey): string => {
    const category = categoryOf[key]
    const element = categoryElement(chart, category)
    const deep = deepFor(pack, category)
    if (!deep) {
      return joinParagraph([pack.category[category], pack.advice[chart.dominantElement] ?? ''])
    }
    return joinParagraph([
      fill(deep.lens, deepVars(chart, pack, element)),
      categoryTenGod(pack, category, yearTenGod),
    ])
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
