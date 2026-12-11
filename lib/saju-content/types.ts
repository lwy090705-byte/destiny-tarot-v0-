import type { Element, StrengthLevel, TenGod, YinYang } from '../saju-engine'
import type { FortuneCategory } from '../types'

export type SajuPhase = 'early' | 'mid' | 'late'
export type SeasonKey = 'spring' | 'summer' | 'autumn' | 'winter' | 'earth'

/**
 * 해석 문장 팩. 모든 지원 언어가 같은 키 집합을 채워야 하며,
 * 키가 빠지면 타입 오류가 난다(번역 누락 방지).
 */
export interface SajuContentPack {
  /** 오행 이름 (목/화/토/금/수, Wood/Fire…) */
  elements: Record<Element, string>
  yinYang: Record<YinYang, string>
  /** 계절 이름 (봄/여름/가을/겨울/환절기) — 월별 운세 문장에 사용 */
  seasons: Record<SeasonKey, string>
  /** 신강/중화/신약 라벨 */
  strength: Record<StrengthLevel, string>
  /** 일간 10천간 성정 (stemIndex 0=갑 … 9=계) */
  dayMaster: Record<number, string>
  /** 과다한 오행의 작용 */
  elementStrong: Record<Element, string>
  /** 부족한 오행의 작용 */
  elementWeak: Record<Element, string>
  /** 월지 12지지의 계절 기운 (branchIndex 0=자 … 11=해) */
  season: Record<number, string>
  /** 십성 10종의 작용 */
  tenGod: Record<TenGod, string>
  /** 십성 이름 (문장에 넣을 짧은 라벨) */
  tenGodNames: Record<TenGod, string>
  /** 운세 카테고리별 초점 */
  category: Record<FortuneCategory, string>
  /** 카테고리 짧은 라벨 (문장 삽입용) */
  categoryLabels: Record<FortuneCategory, string>
  /** 개운 조언 (보완 오행별) */
  advice: Record<Element, string>
  /** 월별 문단에 섞는 태도 문장 (시드로 순환) */
  accent: string[]
  /** 초년/중년/말년 서두 */
  phases: Record<SajuPhase, string>
  /** 조립용 템플릿. {placeholder}는 해석 모듈이 치환한다. */
  templates: SajuTemplates
  /**
   * 카테고리별 심층 해석. 카테고리마다 보는 기준(오행·십신)이 달라
   * 같은 원국이라도 재물운·사업운·애정운의 문장이 서로 겹치지 않게 한다.
   * 값이 없는 카테고리(total 등)는 기존 tenGod/phases 문장으로 대체된다.
   */
  categoryDeep?: Partial<Record<FortuneCategory, SajuCategoryDeep>>
}

/**
 * 카테고리 하나의 심층 해석 묶음.
 * 치환 자리표시자: {element} 기준 오행 이름, {percent} 그 오행 비율, {dominant} 가장 두터운 오행 이름.
 */
export interface SajuCategoryDeep {
  /** 이 운을 무엇으로 읽는지 — 카테고리마다 기준이 다르다 */
  lens: string
  /** 기준 오행이 두터울 때의 작용 */
  strongTone: string
  /** 기준 오행이 얇을 때의 작용 */
  weakTone: string
  /** 오행별로 연결되는 장기·부위 (건강운에서만 사용) */
  elementOrgan?: Record<Element, string>
  /** 흐름을 쓰기 좋은 달과 주의할 달 — {best} {caution} */
  timing: string
  /** 이 카테고리에서 지금 할 일 */
  action: string
  /** 세운·월운·대운의 십신이 이 카테고리에 주는 작용 */
  tenGod?: Record<TenGod, string>
  /** 초년/중년/말년에서 이 카테고리가 드러나는 방식 */
  phases?: Record<SajuPhase, string>
}

export interface SajuTemplates {
  /** {year} {ganzhi} {month} {day} {hour} */
  chartLine: string
  /** {strength} {support} */
  strengthLine: string
  /** {element} */
  dominantLine: string
  /** {element} */
  weakLine: string
  /** {year} {ganzhi} {tenGod} */
  yearLuckLine: string
  /** {element} {percent} */
  categoryElementLine: string
  /** {month} {ganzhi} {season} */
  monthHead: string
  /** {target} */
  hapLine: string
  /** {target} */
  chungLine: string
  /** {month} */
  bestMonthLine: string
  /** {month} */
  cautionMonthLine: string
  /** {age} {ganzhi} */
  daewoonLine: string
  /** {element} {advice} */
  adviceLine: string
  /** 출생 시각 미상 표기 */
  hourUnknown: string
  /** 음력 변환 표기: {lunar} {solar} */
  lunarNote: string
  /** 원국 지지 이름: year/month/day/hour */
  targets: Record<'year' | 'month' | 'day' | 'hour', string>
  /** 십성 라벨: {tenGod} (문장 없이 이름만 필요할 때) */
  tenGodLabel: string
}

export type SajuContentTable = Record<string, SajuContentPack>
