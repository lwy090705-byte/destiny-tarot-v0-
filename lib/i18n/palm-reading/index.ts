import type { Language } from '../../i18n'
import { ko, en } from './ko-en'
import { ja, zh } from './ja-zh'
import { es, fr, pt } from './es-fr-pt'
import { de, ru, tr } from './de-ru-tr'
import { hi, bn } from './hi-bn'
import { vi, th, id, tl } from './vi-th-id-tl'
import { ar } from './ar'
import { richKo, richEn } from './rich-ko-en'
import { richJa, richZh } from './rich-ja-zh'
import { richEs, richFr } from './rich-es-fr'
import { richDe, richPt } from './rich-de-pt'
import { richHi, richBn } from './rich-hi-bn'
import { richVi, richTh, richId, richTl } from './rich-vi-th-id-tl'
import { richTr, richAr, richRu } from './rich-tr-ar-ru'
import {
  camKo, camEn, camJa, camZh, camEs, camFr, camDe, camPt, camHi,
  camVi, camTh, camId, camTl, camTr, camAr, camBn, camRu,
} from './rich-camera'
import {
  enhanceKo, enhanceEn, enhanceJa, enhanceZh, enhanceEs, enhanceFr, enhanceDe, enhancePt, enhanceHi,
  enhanceVi, enhanceTh, enhanceId, enhanceTl, enhanceTr, enhanceAr, enhanceBn, enhanceRu,
} from './enhance-guide'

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

/** PR #22 심화 리포트 문구 — 선별 상세 풀이 · 항목별 운세 · 손형 심화 · 일 성향/팁 3가지 */
const PALM_READING_RICH: Record<Language, Record<string, string>> = {
  ko: richKo,
  en: richEn,
  ja: richJa,
  zh: richZh,
  es: richEs,
  fr: richFr,
  de: richDe,
  pt: richPt,
  hi: richHi,
  vi: richVi,
  th: richTh,
  id: richId,
  tl: richTl,
  tr: richTr,
  ar: richAr,
  bn: richBn,
  ru: richRu,
}

/** 앱 안 손바닥 촬영 카메라 모달(금빛 손 가이드) 문구 */
const PALM_READING_CAMERA: Record<Language, Record<string, string>> = {
  ko: camKo,
  en: camEn,
  ja: camJa,
  zh: camZh,
  es: camEs,
  fr: camFr,
  de: camDe,
  pt: camPt,
  hi: camHi,
  vi: camVi,
  th: camTh,
  id: camId,
  tl: camTl,
  tr: camTr,
  ar: camAr,
  bn: camBn,
  ru: camRu,
}

const PALM_READING_ENHANCE: Record<Language, Record<string, string>> = {
  ko: enhanceKo,
  en: enhanceEn,
  ja: enhanceJa,
  zh: enhanceZh,
  es: enhanceEs,
  fr: enhanceFr,
  de: enhanceDe,
  pt: enhancePt,
  hi: enhanceHi,
  vi: enhanceVi,
  th: enhanceTh,
  id: enhanceId,
  tl: enhanceTl,
  tr: enhanceTr,
  ar: enhanceAr,
  bn: enhanceBn,
  ru: enhanceRu,
}

export const PALM_READING_LANGUAGES = Object.keys(PALM_READING) as Language[]

const mergedCache = new Map<Language, Record<string, string>>()

export function getPalmReadingMessages(language: string): Record<string, string> {
  const lang = (language as Language) in PALM_READING ? (language as Language) : 'en'
  const cached = mergedCache.get(lang)
  if (cached) return cached
  const merged = {
    ...PALM_READING[lang],
    ...PALM_READING_RICH[lang],
    ...PALM_READING_CAMERA[lang],
    ...PALM_READING_ENHANCE[lang],
  }
  mergedCache.set(lang, merged)
  return merged
}
