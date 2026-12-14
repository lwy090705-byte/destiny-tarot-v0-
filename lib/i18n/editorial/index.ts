import type { Language } from '@/lib/i18n'
import type {
  GuideEditorialContent,
  TarotGuideEditorialContent,
} from './types'

// 가이드(/guide)와 타로 카드 사전(/tarot-guide)은 홈과 다른 화면이다.
// 홈 첫 화면 번들에 이 문구들이 실리지 않도록 섹션별 모듈로 나누어 두었다.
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

import { guideTl, tarotTl } from './pack-tl'
import { guideTr, tarotTr } from './pack-tr'
import { guideAr, tarotAr } from './pack-ar'
import { guideBn, tarotBn } from './pack-bn'
import { guideRu, tarotRu } from './pack-ru'

export type {
  GuideEditorialContent,
  HomeEditorialContent,
  TarotGuideEditorialContent,
} from './types'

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
  tl: guideTl,
  tr: guideTr,
  ar: guideAr,
  bn: guideBn,
  ru: guideRu,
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
  tl: tarotTl,
  tr: tarotTr,
  ar: tarotAr,
  bn: tarotBn,
  ru: tarotRu,
}

/**
 * 홈 안내글은 `./home`으로 옮겼다(비한국어는 동적 import).
 * 예전 경로로 import하던 곳이 있으면 이 재수출을 쓰면 되지만,
 * 그렇게 하면 홈 번들에 다시 실리므로 홈 화면에서는 `./home`을 직접 import한다.
 */
export { homeEditorial, loadHomeEditorial, isHomeEditorialLoaded } from './home'
