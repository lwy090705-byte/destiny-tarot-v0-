import type { Language } from '../../i18n'
import { ko } from './ko'

/**
 * 📅 길일(택일) 캘린더 — 17개국어 문구.
 *
 * 한국어만 정적으로 두고, 나머지 16개 언어는 `loadAuspiciousCalendarMessages()`가
 * 언어팩(`loadLanguagePack`)과 같은 시점에 동적으로 받아 온다.
 * (`lib/i18n.ts`의 buildLangPack / loadLanguagePack에 연결)
 */
export const AUSPICIOUS_CALENDAR_LANGUAGES: Language[] = [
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

const cache: Partial<Record<Language, Pack>> = { ko }

const LOADERS: Record<Exclude<Language, 'ko'>, () => Promise<Pack>> = {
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

/** 해당 언어 문구를 메모리에 올린다(이미 있으면 그대로). */
export async function loadAuspiciousCalendarMessages(language: Language): Promise<Pack> {
  if (cache[language]) return cache[language] as Pack
  if (language === 'ko') return ko
  const loader = LOADERS[language as Exclude<Language, 'ko'>]
  if (!loader) return ko
  const pack = await loader()
  cache[language] = pack
  return pack
}

/** 지금 메모리에 있는 문구(없으면 한국어). buildLangPack에서 동기로 합칠 때 쓴다. */
export function getAuspiciousCalendarMessages(language: string): Pack {
  const lang = language as Language
  return cache[lang] ?? ko
}

/** 모든 언어 문구를 한 번에 읽는 검사 전용 로더 */
export async function loadAllAuspiciousCalendarMessages(): Promise<Record<string, Pack>> {
  const out: Record<string, Pack> = { ko }
  for (const lang of AUSPICIOUS_CALENDAR_LANGUAGES) {
    if (lang === 'ko') continue
    out[lang] = await loadAuspiciousCalendarMessages(lang)
  }
  return out
}
