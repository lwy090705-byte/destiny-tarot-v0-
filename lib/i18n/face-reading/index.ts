import type { Language } from '../../i18n'
import type { FaceReadingCopy } from './types'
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

/**
 * 🔮 AI 관상 — 17개국어 전체 문구.
 * 새 기능 전용 모듈이므로 17개 언어를 모두 정적으로 담는다(영어 fallback 0).
 */
export const FACE_READING_COPY: Record<Language, FaceReadingCopy> = {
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

export const FACE_READING_LANGUAGES = Object.keys(FACE_READING_COPY) as Language[]

export function getFaceReadingCopy(language: string): FaceReadingCopy {
  return FACE_READING_COPY[language as Language] ?? FACE_READING_COPY.en
}

export type { FaceReadingCopy }
export { fillTemplate } from './types'
