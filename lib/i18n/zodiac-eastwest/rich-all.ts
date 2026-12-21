/**
 * 검수 전용 집계기 — scripts/check-zodiac-eastwest-i18n.mjs 가 17개 언어의
 * 심화 문구 키를 한꺼번에 검사하기 위해 쓴다. 앱 코드는 이 파일을 import 하지 않는다
 * (앱은 rich-load.ts 로 언어별 동적 import 만 한다 → 첫 화면 번들 영향 0).
 */

import { getZodiacEastWestMessages } from './index'
import { buildRichKeysFromFragments, flattenRichMessages } from './rich-compose'
import { richKo } from './rich-ko'
import { richEn } from './rich-en'
import { richJa, richZh } from './rich-ja-zh'
import { richEs, richFr, richPt } from './rich-es-fr-pt'
import { richDe, richRu, richTr } from './rich-de-ru-tr'
import { richHi, richBn } from './rich-hi-bn'
import { richVi, richTh, richId, richTl } from './rich-vi-th-id-tl'
import { richAr } from './rich-ar'

export function getZodiacEastWestRichAll(language: string): Record<string, string> {
  const base = getZodiacEastWestMessages(language)
  switch (language) {
    case 'ko':
      return flattenRichMessages(richKo)
    case 'en':
      return flattenRichMessages(richEn)
    case 'ja':
      return buildRichKeysFromFragments(richJa, base)
    case 'zh':
      return buildRichKeysFromFragments(richZh, base)
    case 'es':
      return buildRichKeysFromFragments(richEs, base)
    case 'fr':
      return buildRichKeysFromFragments(richFr, base)
    case 'pt':
      return buildRichKeysFromFragments(richPt, base)
    case 'de':
      return buildRichKeysFromFragments(richDe, base)
    case 'ru':
      return buildRichKeysFromFragments(richRu, base)
    case 'tr':
      return buildRichKeysFromFragments(richTr, base)
    case 'hi':
      return buildRichKeysFromFragments(richHi, base)
    case 'bn':
      return buildRichKeysFromFragments(richBn, base)
    case 'vi':
      return buildRichKeysFromFragments(richVi, base)
    case 'th':
      return buildRichKeysFromFragments(richTh, base)
    case 'id':
      return buildRichKeysFromFragments(richId, base)
    case 'tl':
      return buildRichKeysFromFragments(richTl, base)
    case 'ar':
      return buildRichKeysFromFragments(richAr, base)
    default:
      return {}
  }
}
