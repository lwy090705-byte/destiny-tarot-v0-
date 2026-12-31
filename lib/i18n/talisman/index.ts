import type { Language } from '../../i18n'
import { talismanKo } from './ko'
import { talismanEn } from './en'
import { talismanJa } from './ja'
import { talismanZh } from './zh'
import { talismanEs } from './es'
import { talismanFr } from './fr'
import { talismanDe } from './de'
import { talismanPt } from './pt'
import { talismanHi } from './hi'
import { talismanVi } from './vi'
import { talismanTh } from './th'
import { talismanId } from './id'
import { talismanTl } from './tl'
import { talismanTr } from './tr'
import { talismanAr } from './ar'
import { talismanBn } from './bn'
import { talismanRu } from './ru'

export const TALISMAN_MESSAGES: Record<Language, Record<string, string>> = {
  ko: talismanKo,
  en: talismanEn,
  ja: talismanJa,
  zh: talismanZh,
  es: talismanEs,
  fr: talismanFr,
  de: talismanDe,
  pt: talismanPt,
  hi: talismanHi,
  vi: talismanVi,
  th: talismanTh,
  id: talismanId,
  tl: talismanTl,
  tr: talismanTr,
  ar: talismanAr,
  bn: talismanBn,
  ru: talismanRu,
}

export function getTalismanMessages(language: string): Record<string, string> {
  return TALISMAN_MESSAGES[language as Language] ?? TALISMAN_MESSAGES.en
}