import type { Language } from '../../i18n'
import { ko, en } from './ko-en'
import { ja, zh } from './ja-zh'
import { es, fr, pt } from './es-fr-pt'
import { de, ru, tr } from './de-ru-tr'
import { hi, bn } from './hi-bn'
import { vi, th, id, tl } from './vi-th-id-tl'
import { ar } from './ar'

/**
 * 연말 3연타 업데이트 — 홈 자물쇠 티저·다음 업데이트 투표 문구 (17개국어 전체).
 *
 * 새 기능 전용 모듈이므로 17개 언어를 모두 정적으로 담는다.
 * (12개 언어만 두고 새 5개 언어를 언어팩에 맡기면 키 누락·영어 fallback 이 생긴다.)
 */
const YEAR_END_TEASER: Record<Language, Record<string, string>> = {
  ko,
  en,
  ja,
  zh,
  es,
  fr,
  de,
  pt,
  hi,
  vi,
  th,
  id,
  tl,
  tr,
  ar,
  bn,
  ru,
}

export const YEAR_END_TEASER_LANGUAGES = Object.keys(YEAR_END_TEASER) as Language[]

export function getYearEndTeaserMessages(language: string): Record<string, string> {
  return YEAR_END_TEASER[language as Language] ?? YEAR_END_TEASER.en
}
