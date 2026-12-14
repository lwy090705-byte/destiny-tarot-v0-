import type { FortuneContentLanguage } from '../fortune-generator'
import type { SajuContentPack } from './types'
import { koPack } from './ko'
import { enPack } from './en'
import { jaPack } from './ja'
import { zhPack } from './zh'
import { esPack } from './es'
import { frPack } from './fr'
import { dePack } from './de'
import { ptPack } from './pt'
import { hiPack } from './hi'
import { viPack } from './vi'
import { thPack } from './th'
import { idPack } from './id'
import { tlPack } from './tl'
import { trPack } from './tr'
import { arPack } from './ar'
import { bnPack } from './bn'
import { ruPack } from './ru'

/**
 * 12개국어 사주 해석 문장팩.
 * FortuneContentLanguage 전체를 키로 요구하므로 언어가 추가되면 타입 오류가 난다.
 */
export const SAJU_CONTENT: Record<FortuneContentLanguage, SajuContentPack> = {
  ko: koPack,
  en: enPack,
  ja: jaPack,
  zh: zhPack,
  es: esPack,
  fr: frPack,
  de: dePack,
  pt: ptPack,
  hi: hiPack,
  vi: viPack,
  th: thPack,
  id: idPack,
  tl: tlPack,
  tr: trPack,
  ar: arPack,
  bn: bnPack,
  ru: ruPack,
}

export function getSajuContent(language: FortuneContentLanguage): SajuContentPack {
  return SAJU_CONTENT[language] ?? SAJU_CONTENT.en
}

export type { SajuContentPack }
