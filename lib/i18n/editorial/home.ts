import type { Language } from '@/lib/i18n'
import type { HomeEditorialContent } from './types'

// 한국어 본문은 첫 HTML(서버 렌더·SEO·애드센스 심사)에 그대로 들어가야 하므로 정적 import한다.
import { homeEditorialKo } from './home/ko'

/**
 * 홈 하단 안내글(about·how-to·features·FAQ·링크)의 12개국어 문구.
 *
 * 예전에는 `lib/i18n/editorial/index.ts`가 홈·가이드·타로사전 3개 섹션 × 12개국어
 * (36개 파일, 원본 약 560KB)를 한 번에 정적 import해서, 홈 첫 화면 번들에도
 * 쓰지 않는 문구가 전부 실렸다(2026-12-12 실측 초기 JS 1.27MB 전송).
 *
 * 이제 홈은 `home/*`만 쓰고, 한국어만 정적으로 싣는다. 다른 언어는 그 언어를
 * 선택했을 때 `loadHomeEditorial()`이 동적 import로 받아 채운다. 채우기 전에는
 * 한국어 본문이 보인다(문구가 비거나 키가 노출되지 않는다).
 */
export const homeEditorial: Record<Language, HomeEditorialContent> = {
  ko: homeEditorialKo,
  // 아래 값들은 loadHomeEditorial()이 끝나면 그 언어 본문으로 교체된다.
  en: homeEditorialKo,
  ja: homeEditorialKo,
  zh: homeEditorialKo,
  es: homeEditorialKo,
  fr: homeEditorialKo,
  de: homeEditorialKo,
  pt: homeEditorialKo,
  hi: homeEditorialKo,
  vi: homeEditorialKo,
  th: homeEditorialKo,
  id: homeEditorialKo,
  tl: homeEditorialKo,
  tr: homeEditorialKo,
  ar: homeEditorialKo,
  bn: homeEditorialKo,
  ru: homeEditorialKo,
}

type PackedLanguage = Exclude<Language, 'ko'>

const HOME_LOADERS: Record<PackedLanguage, () => Promise<HomeEditorialContent>> = {
  en: () => import('./home/en').then((m) => m.homeEditorialEn),
  ja: () => import('./home/ja').then((m) => m.homeEditorialJa),
  zh: () => import('./home/zh').then((m) => m.homeEditorialZh),
  es: () => import('./home/es').then((m) => m.homeEditorialEs),
  fr: () => import('./home/fr').then((m) => m.homeEditorialFr),
  de: () => import('./home/de').then((m) => m.homeEditorialDe),
  pt: () => import('./home/pt').then((m) => m.homeEditorialPt),
  hi: () => import('./home/hi').then((m) => m.homeEditorialHi),
  vi: () => import('./home/vi').then((m) => m.homeEditorialVi),
  th: () => import('./home/th').then((m) => m.homeEditorialTh),
  id: () => import('./home/id').then((m) => m.homeEditorialId),
  tl: () => import('./pack-tl').then((m) => m.homeTl),
  tr: () => import('./pack-tr').then((m) => m.homeTr),
  ar: () => import('./pack-ar').then((m) => m.homeAr),
  bn: () => import('./pack-bn').then((m) => m.homeBn),
  ru: () => import('./pack-ru').then((m) => m.homeRu),
}

const loaded = new Set<Language>(['ko'])
const loading = new Map<Language, Promise<void>>()

export function isHomeEditorialLoaded(language: Language): boolean {
  return loaded.has(language)
}

/** 그 언어의 홈 안내글을 한 번만 받아 `homeEditorial[language]`에 채운다. */
export function loadHomeEditorial(language: Language): Promise<void> {
  if (loaded.has(language)) return Promise.resolve()
  const existing = loading.get(language)
  if (existing) return existing

  const loader = HOME_LOADERS[language as PackedLanguage]
  if (!loader) {
    loaded.add(language)
    return Promise.resolve()
  }

  const task = loader()
    .then((content) => {
      homeEditorial[language] = content
      loaded.add(language)
    })
    .catch((err) => {
      console.error('[editorial] home content load failed', language, err)
    })
    .finally(() => {
      loading.delete(language)
    })

  loading.set(language, task)
  return task
}

export type { HomeEditorialContent } from './types'
