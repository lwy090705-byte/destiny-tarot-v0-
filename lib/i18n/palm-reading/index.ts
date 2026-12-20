import type { Language } from '../../i18n'
import { ko, en } from './ko-en'
import { ja, zh } from './ja-zh'
import { es, fr, pt } from './es-fr-pt'
import { de, ru, tr } from './de-ru-tr'
import { hi, bn } from './hi-bn'
import { vi, th, id, tl } from './vi-th-id-tl'
import { ar } from './ar'

/**
 * ✋ 선택형 손금 풀이 — 17개국어 전체 문구.
 *
 * 별자리×오행(`lib/i18n/zodiac-eastwest`)과 같은 방식으로 17개 언어를 모두
 * 정적으로 담는다 — 어떤 언어에서도 키 누락·영어 fallback 이 생기지 않도록.
 * `scripts/check-palm-reading-i18n.mjs` 가 키 집합·빈 값·한글 혼입·placeholder 를 전수 검사한다.
 */
const PALM_READING: Record<Language, Record<string, string>> = {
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

export const PALM_READING_LANGUAGES = Object.keys(PALM_READING) as Language[]

export function getPalmReadingMessages(language: string): Record<string, string> {
  return PALM_READING[language as Language] ?? PALM_READING.en
}
