import type { Language } from '../../i18n'
import { ko } from './ko'
import { richKo } from './rich-ko'
import { buildPastLifeRichPack } from './rich-builder'
import type { PastLifeRichPack } from './rich-types'

/**
 * 📜 전생 리포트 (Past Life Archive) — 17개국어 문구.
 *
 * 24종 유형 카피까지 담으면 언어당 수만 자라, 한국어만 정적으로 두고
 * 나머지 16개 언어는 `loadPastLifeMessages()`가 언어팩과 같은 시점에 동적으로 받아 온다.
 * (`lib/i18n.ts`의 `loadLanguagePack()`이 언어팩을 받을 때 함께 호출)
 *
 * 풍부한 풀이(전생 이야기 확장·현생 기질·재물/일/인연 흐름·그림자·2027 실천 팁)는
 * `rich-*.ts` 에 따로 담고, 여기서 `buildPastLifeRichPack()`으로 본 팩에 합친다.
 * ko·en 은 유형별 문장 직접 저술, 나머지 15개 언어는 템플릿 + 기존 번역 문구 조합.
 */
export const PAST_LIFE_LANGUAGES: Language[] = [
  'ko',
  'en',
  'ja',
  'zh',
  'es',
  'fr',
  'de',
  'pt',
  'hi',
  'vi',
  'th',
  'id',
  'tl',
  'tr',
  'ar',
  'bn',
  'ru',
]

type Pack = Record<string, string>

const CORE_LOADERS: Record<Exclude<Language, 'ko'>, () => Promise<Pack>> = {
  en: () => import('./en').then((m) => m.en),
  ja: () => import('./ja').then((m) => m.ja),
  zh: () => import('./zh').then((m) => m.zh),
  es: () => import('./es').then((m) => m.es),
  fr: () => import('./fr').then((m) => m.fr),
  de: () => import('./de').then((m) => m.de),
  pt: () => import('./pt').then((m) => m.pt),
  hi: () => import('./hi').then((m) => m.hi),
  vi: () => import('./vi').then((m) => m.vi),
  th: () => import('./th').then((m) => m.th),
  id: () => import('./id').then((m) => m.id),
  tl: () => import('./tl').then((m) => m.tl),
  tr: () => import('./tr').then((m) => m.tr),
  ar: () => import('./ar').then((m) => m.ar),
  bn: () => import('./bn').then((m) => m.bn),
  ru: () => import('./ru').then((m) => m.ru),
}

const RICH_LOADERS: Record<Exclude<Language, 'ko'>, () => Promise<PastLifeRichPack>> = {
  en: () => import('./rich-en').then((m) => m.richEn),
  ja: () => import('./rich-ja').then((m) => m.richJa),
  zh: () => import('./rich-zh').then((m) => m.richZh),
  es: () => import('./rich-es').then((m) => m.richEs),
  fr: () => import('./rich-fr').then((m) => m.richFr),
  de: () => import('./rich-de').then((m) => m.richDe),
  pt: () => import('./rich-pt').then((m) => m.richPt),
  hi: () => import('./rich-hi').then((m) => m.richHi),
  vi: () => import('./rich-vi').then((m) => m.richVi),
  th: () => import('./rich-th').then((m) => m.richTh),
  id: () => import('./rich-id').then((m) => m.richId),
  tl: () => import('./rich-tl').then((m) => m.richTl),
  tr: () => import('./rich-tr').then((m) => m.richTr),
  ar: () => import('./rich-ar').then((m) => m.richAr),
  bn: () => import('./rich-bn').then((m) => m.richBn),
  ru: () => import('./rich-ru').then((m) => m.richRu),
}

export const PAST_LIFE_LANG_LOADERS = CORE_LOADERS

const koPack: Pack = { ...ko, ...buildPastLifeRichPack(ko, richKo) }
const cache: Partial<Record<Language, Pack>> = { ko: koPack }

/** 해당 언어 문구를 메모리에 올린다(이미 있으면 그대로). */
export async function loadPastLifeMessages(language: Language): Promise<Pack> {
  const cached = cache[language]
  if (cached) return cached
  const loader = CORE_LOADERS[language as Exclude<Language, 'ko'>]
  const richLoader = RICH_LOADERS[language as Exclude<Language, 'ko'>]
  if (!loader) return koPack
  const base = await loader()
  const rich = richLoader ? await richLoader() : richKo
  const pack: Pack = { ...base, ...buildPastLifeRichPack(base, rich) }
  cache[language] = pack
  return pack
}

/** 지금 메모리에 있는 문구(없으면 한국어). buildLangPack에서 동기로 합칠 때 쓴다. */
export function getPastLifeMessages(language: string): Pack {
  const lang = language as Language
  return cache[lang] ?? koPack
}

/** 모든 언어 문구를 한 번에 읽는 검사 전용 로더 */
export async function loadAllPastLifeMessages(): Promise<Record<string, Pack>> {
  const out: Record<string, Pack> = { ko: koPack }
  for (const lang of PAST_LIFE_LANGUAGES) {
    if (lang === 'ko') continue
    out[lang] = await loadPastLifeMessages(lang)
  }
  return out
}
