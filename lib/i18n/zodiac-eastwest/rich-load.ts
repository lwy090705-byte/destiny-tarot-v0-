/**
 * ✨ 별자리×오행 · 우주 궁합 심화 리포트 로더
 *
 *  · 한국어(ko)는 첫 화면(SSR)에 필요하므로 rich-ko.ts 를 정적으로 바로 쓴다.
 *  · 영어(en)와 나머지 15개 언어는 언어팩과 같은 시점에 동적으로 불러와
 *    초기 JS 번들을 키우지 않는다(lib/i18n.ts loadLanguagePack 에서 호출).
 */

import { getZodiacEastWestMessages } from './index'
import { buildRichKeysFromFragments, flattenRichMessages } from './rich-compose'
import { richKo } from './rich-ko'

const richCache = new Map<string, Record<string, string>>()

export function getZodiacEastWestRichKo(): Record<string, string> {
  const cached = richCache.get('ko')
  if (cached) return cached
  const out = flattenRichMessages(richKo)
  richCache.set('ko', out)
  return out
}

export async function loadZodiacEastWestRichMessages(language: string): Promise<Record<string, string>> {
  if (language === 'ko') return getZodiacEastWestRichKo()
  const cached = richCache.get(language)
  if (cached) return cached

  const base = getZodiacEastWestMessages(language)
  let out: Record<string, string> = {}

  switch (language) {
    case 'en': {
      const m = await import('./rich-en')
      out = flattenRichMessages(m.richEn)
      break
    }
    case 'ja': {
      const m = await import('./rich-ja-zh')
      out = buildRichKeysFromFragments(m.richJa, base)
      break
    }
    case 'zh': {
      const m = await import('./rich-ja-zh')
      out = buildRichKeysFromFragments(m.richZh, base)
      break
    }
    case 'es': {
      const m = await import('./rich-es-fr-pt')
      out = buildRichKeysFromFragments(m.richEs, base)
      break
    }
    case 'fr': {
      const m = await import('./rich-es-fr-pt')
      out = buildRichKeysFromFragments(m.richFr, base)
      break
    }
    case 'pt': {
      const m = await import('./rich-es-fr-pt')
      out = buildRichKeysFromFragments(m.richPt, base)
      break
    }
    case 'de': {
      const m = await import('./rich-de-ru-tr')
      out = buildRichKeysFromFragments(m.richDe, base)
      break
    }
    case 'ru': {
      const m = await import('./rich-de-ru-tr')
      out = buildRichKeysFromFragments(m.richRu, base)
      break
    }
    case 'tr': {
      const m = await import('./rich-de-ru-tr')
      out = buildRichKeysFromFragments(m.richTr, base)
      break
    }
    case 'hi': {
      const m = await import('./rich-hi-bn')
      out = buildRichKeysFromFragments(m.richHi, base)
      break
    }
    case 'bn': {
      const m = await import('./rich-hi-bn')
      out = buildRichKeysFromFragments(m.richBn, base)
      break
    }
    case 'vi': {
      const m = await import('./rich-vi-th-id-tl')
      out = buildRichKeysFromFragments(m.richVi, base)
      break
    }
    case 'th': {
      const m = await import('./rich-vi-th-id-tl')
      out = buildRichKeysFromFragments(m.richTh, base)
      break
    }
    case 'id': {
      const m = await import('./rich-vi-th-id-tl')
      out = buildRichKeysFromFragments(m.richId, base)
      break
    }
    case 'tl': {
      const m = await import('./rich-vi-th-id-tl')
      out = buildRichKeysFromFragments(m.richTl, base)
      break
    }
    case 'ar': {
      const m = await import('./rich-ar')
      out = buildRichKeysFromFragments(m.richAr, base)
      break
    }
    default:
      out = {}
  }

  richCache.set(language, out)
  return out
}
