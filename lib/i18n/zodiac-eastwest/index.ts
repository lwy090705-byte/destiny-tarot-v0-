import type { Language } from '../../i18n'
import { ko, en } from './ko-en'
import { ja, zh } from './ja-zh'
import { es, fr, pt } from './es-fr-pt'
import { de, ru, tr } from './de-ru-tr'
import { hi, bn } from './hi-bn'
import { vi, th, id, tl } from './vi-th-id-tl'
import { ar } from './ar'

/**
 * 별자리(Big 3) × 오행 (East × West) — 17개국어 전체 문구.
 *
 * 이 모듈은 새 기능 전용이므로 17개 언어를 **모두 정적으로** 담는다.
 * (다른 공용 문구처럼 12개 언어만 두고 새 5개 언어를 언어팩에 맡기지 않는다 —
 *  어떤 언어에서도 키 누락·영어 fallback 이 생기지 않도록.)
 */
const ZODIAC_EASTWEST: Record<Language, Record<string, string>> = {
  ko: ko,
  en: en,
  ja: ja,
  zh: zh,
  es: es,
  fr: fr,
  de: de,
  pt: pt,
  hi: hi,
  vi: vi,
  th: th,
  id: id,
  tl: tl,
  tr: tr,
  ar: ar,
  bn: bn,
  ru: ru,
}

export const ZODIAC_EASTWEST_LANGUAGES = Object.keys(ZODIAC_EASTWEST) as Language[]

export function getZodiacEastWestMessages(language: string): Record<string, string> {
  return ZODIAC_EASTWEST[language as Language] ?? ZODIAC_EASTWEST.en
}
