import type { Language } from '../../i18n'
import type { FaceReadingCopy, FaceRichCopy, FaceReadingFullCopy } from './types'
import { ko } from './ko'
import { en } from './en'
import { ja } from './ja'
import { zh } from './zh'
import { es } from './es'
import { fr } from './fr'
import { de } from './de'
import { pt } from './pt'
import { hi } from './hi'
import { vi } from './vi'
import { th } from './th'
import { id } from './id'
import { tl } from './tl'
import { tr } from './tr'
import { ar } from './ar'
import { bn } from './bn'
import { ru } from './ru'
import { richKo } from './rich-ko'
import { richEn } from './rich-en'
import { richJa } from './rich-ja'
import { richZh } from './rich-zh'
import { richEs } from './rich-es'
import { richFr } from './rich-fr'
import { richDe } from './rich-de'
import { richPt } from './rich-pt'
import { richHi } from './rich-hi'
import { richVi } from './rich-vi'
import { richTh } from './rich-th'
import { richId } from './rich-id'
import { richTl } from './rich-tl'
import { richTr } from './rich-tr'
import { richAr } from './rich-ar'
import { richBn } from './rich-bn'
import { richRu } from './rich-ru'

const BASE_COPY: Record<Language, FaceReadingCopy> = {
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

const RICH_COPY: Record<Language, FaceRichCopy> = {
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

/**
 * 🔮 AI 관상 — 17개국어 전체 문구(기본 + 결과 리포트 rich 확장).
 * 새 기능 전용 모듈이므로 17개 언어를 모두 정적으로 담는다(영어 fallback 0).
 */
export const FACE_READING_COPY: Record<Language, FaceReadingFullCopy> = (
  Object.keys(BASE_COPY) as Language[]
).reduce(
  (acc, lang) => {
    acc[lang] = { ...BASE_COPY[lang], rich: RICH_COPY[lang] }
    return acc
  },
  {} as Record<Language, FaceReadingFullCopy>,
)

export const FACE_READING_LANGUAGES = Object.keys(FACE_READING_COPY) as Language[]

export function getFaceReadingCopy(language: string): FaceReadingFullCopy {
  return FACE_READING_COPY[language as Language] ?? FACE_READING_COPY.en
}

export type { FaceReadingCopy, FaceRichCopy, FaceReadingFullCopy }
export { fillTemplate } from './types'
