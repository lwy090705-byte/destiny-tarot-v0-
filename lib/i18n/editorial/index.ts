import type { Language } from '@/lib/i18n'
import type {
  GuideEditorialContent,
  HomeEditorialContent,
  TarotGuideEditorialContent,
} from './types'

import { homeEditorialKo } from './home/ko'
import { homeEditorialEn } from './home/en'
import { homeEditorialJa } from './home/ja'
import { homeEditorialZh } from './home/zh'
import { homeEditorialEs } from './home/es'
import { homeEditorialFr } from './home/fr'
import { homeEditorialDe } from './home/de'
import { homeEditorialPt } from './home/pt'
import { homeEditorialHi } from './home/hi'
import { homeEditorialVi } from './home/vi'
import { homeEditorialTh } from './home/th'
import { homeEditorialId } from './home/id'

import { guideEditorialKo } from './guide/ko'
import { guideEditorialEn } from './guide/en'
import { guideEditorialJa } from './guide/ja'
import { guideEditorialZh } from './guide/zh'
import { guideEditorialEs } from './guide/es'
import { guideEditorialFr } from './guide/fr'
import { guideEditorialDe } from './guide/de'
import { guideEditorialPt } from './guide/pt'
import { guideEditorialHi } from './guide/hi'
import { guideEditorialVi } from './guide/vi'
import { guideEditorialTh } from './guide/th'
import { guideEditorialId } from './guide/id'

import { tarotGuideEditorialKo } from './tarot/ko'
import { tarotGuideEditorialEn } from './tarot/en'
import { tarotGuideEditorialJa } from './tarot/ja'
import { tarotGuideEditorialZh } from './tarot/zh'
import { tarotGuideEditorialEs } from './tarot/es'
import { tarotGuideEditorialFr } from './tarot/fr'
import { tarotGuideEditorialDe } from './tarot/de'
import { tarotGuideEditorialPt } from './tarot/pt'
import { tarotGuideEditorialHi } from './tarot/hi'
import { tarotGuideEditorialVi } from './tarot/vi'
import { tarotGuideEditorialTh } from './tarot/th'
import { tarotGuideEditorialId } from './tarot/id'

export type {
  GuideEditorialContent,
  HomeEditorialContent,
  TarotGuideEditorialContent,
} from './types'

/** Editorial content keyed by language. Korean is the SSR/default rendering. */
export const homeEditorial: Record<Language, HomeEditorialContent> = {
  ko: homeEditorialKo,
  en: homeEditorialEn,
  ja: homeEditorialJa,
  zh: homeEditorialZh,
  es: homeEditorialEs,
  fr: homeEditorialFr,
  de: homeEditorialDe,
  pt: homeEditorialPt,
  hi: homeEditorialHi,
  vi: homeEditorialVi,
  th: homeEditorialTh,
  id: homeEditorialId,
}

export const guideEditorial: Record<Language, GuideEditorialContent> = {
  ko: guideEditorialKo,
  en: guideEditorialEn,
  ja: guideEditorialJa,
  zh: guideEditorialZh,
  es: guideEditorialEs,
  fr: guideEditorialFr,
  de: guideEditorialDe,
  pt: guideEditorialPt,
  hi: guideEditorialHi,
  vi: guideEditorialVi,
  th: guideEditorialTh,
  id: guideEditorialId,
}

export const tarotGuideEditorial: Record<Language, TarotGuideEditorialContent> = {
  ko: tarotGuideEditorialKo,
  en: tarotGuideEditorialEn,
  ja: tarotGuideEditorialJa,
  zh: tarotGuideEditorialZh,
  es: tarotGuideEditorialEs,
  fr: tarotGuideEditorialFr,
  de: tarotGuideEditorialDe,
  pt: tarotGuideEditorialPt,
  hi: tarotGuideEditorialHi,
  vi: tarotGuideEditorialVi,
  th: tarotGuideEditorialTh,
  id: tarotGuideEditorialId,
}
