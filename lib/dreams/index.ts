import type { Language } from '../i18n'
import { dreamEntries, DREAM_TOTAL } from './data'
import { conceptsA } from './concepts-a'
import { conceptsB } from './concepts-b'
import { conceptsC } from './concepts-c'
import { copyA } from './locale-copy-a'
import { copyB } from './locale-copy-b'
import { copyC } from './locale-copy-c'
import { copyNew } from './locale-copy-new'
import type { ConceptLang, ConceptLangs } from './concept-types'
import type { LocaleCopy } from './locale-types'
import type {
  DreamColor,
  DreamEntry,
  DreamPolarity,
  DreamTheme,
  LocalizedDream,
} from './dream-types'

const conceptPhrases: Record<string, ConceptLangs> = {
  ...conceptsA,
  ...conceptsB,
  ...conceptsC,
}

const localeCopies = {
  ...copyA,
  ...copyB,
  ...copyC,
  ...copyNew,
} as Record<ConceptLang, LocaleCopy>

/** 한국어 라벨(데이터 레이어). UI 문구는 lib/i18n/dream-i18n.ts 가 따로 담당한다. */
const KO_THEME_LABEL: Record<DreamTheme, string> = {
  animal: '동물',
  wealth: '재물',
  nature: '자연',
  people: '사람',
  situation: '상황',
  place: '장소',
}

const KO_POLARITY_LABEL: Record<DreamPolarity, string> = {
  lucky: '길몽',
  ominous: '흉몽',
  warning: '경고·예지',
  psych: '심리',
}

function fill(template: string, vars: { c?: string; color?: string; number?: number }): string {
  return template
    .replace(/\{c\}/g, vars.c ?? '')
    .replace(/\{color\}/g, vars.color ?? '')
    .replace(/\{number\}/g, vars.number != null ? String(vars.number) : '')
}

function capitalize(text: string): string {
  if (!text) return text
  return text.charAt(0).toUpperCase() + text.slice(1)
}

/**
 * 제목 조립.
 * 일본어는 명사 뒤에만 'の'를 붙이고 동사구 뒤에는 바로 '夢'을 붙인다.
 * (예: 豚の夢 / 歯が抜ける夢)
 */
function buildTitle(copy: LocaleCopy, concept: string, language: ConceptLang): string {
  if (language === 'ja') {
    const endsWithKanji = /[\u4e00-\u9fff]$/.test(concept)
    return fill(endsWithKanji ? '{c}の夢' : '{c}夢', { c: concept })
  }
  return capitalize(fill(copy.title, { c: concept }))
}

function toLocalizedKo(entry: DreamEntry): LocalizedDream {
  return {
    id: entry.id,
    theme: entry.theme,
    polarity: entry.polarity,
    popularity: entry.popularity,
    title: entry.title,
    tags: [...entry.keywords, KO_THEME_LABEL[entry.theme], KO_POLARITY_LABEL[entry.polarity]],
    summary: entry.summary,
    why: entry.why,
    advice: entry.advice,
    tip: entry.tip,
    color: entry.color,
    number: entry.number,
  }
}

function toLocalized(entry: DreamEntry, index: number, language: ConceptLang): LocalizedDream {
  const copy = localeCopies[language]
  const concept = conceptPhrases[entry.id]?.[language] ?? entry.id
  const colorName = copy.color[entry.color]
  const variety = copy.variety[index % copy.variety.length]

  const title = buildTitle(copy, concept, language)
  const summary = capitalize(fill(copy.summary[entry.polarity], { c: concept }))
  // 일본어·중국어·태국어는 문장 사이에 공백을 넣지 않는다.
  const joiner = language === 'ja' || language === 'zh' || language === 'th' ? '' : ' '
  const why = [
    fill(copy.whyTheme[entry.theme], { c: concept }),
    fill(copy.whyPolarity[entry.polarity], { c: concept }),
    fill(variety, { c: concept }),
  ].join(joiner)
  const advice = [
    fill(copy.adviceTheme[entry.theme], { c: concept }),
    fill(copy.advicePolarity[entry.polarity], { c: concept }),
  ].join(joiner)
  const tip = fill(copy.tip[entry.polarity], {
    c: concept,
    color: colorName,
    number: entry.number,
  })

  return {
    id: entry.id,
    theme: entry.theme,
    polarity: entry.polarity,
    popularity: entry.popularity,
    title,
    tags: [concept, copy.themeLabel[entry.theme], copy.polarityLabel[entry.polarity]],
    summary,
    why,
    advice,
    tip,
    color: entry.color,
    number: entry.number,
  }
}

const catalogCache = new Map<Language, LocalizedDream[]>()

/** 선택한 언어의 꿈 목록 (한국어는 집필 원문, 그 외는 주제·기운별 번역 틀 조합). */
export function getDreamCatalog(language: Language): LocalizedDream[] {
  const cached = catalogCache.get(language)
  if (cached) return cached

  const catalog =
    language === 'ko'
      ? dreamEntries.map(toLocalizedKo)
      : dreamEntries.map((entry, index) => toLocalized(entry, index, language))

  catalogCache.set(language, catalog)
  return catalog
}

export function getDreamById(language: Language, id: string): LocalizedDream | undefined {
  return getDreamCatalog(language).find((dream) => dream.id === id)
}

export function getDreamThemeLabel(language: Language, theme: DreamTheme): string {
  if (language === 'ko') return KO_THEME_LABEL[theme]
  return localeCopies[language].themeLabel[theme]
}

export function getDreamPolarityLabel(language: Language, polarity: DreamPolarity): string {
  if (language === 'ko') return KO_POLARITY_LABEL[polarity]
  return localeCopies[language].polarityLabel[polarity]
}

export function getDreamColorName(language: Language, color: DreamColor): string {
  if (language === 'ko') {
    const ko: Record<DreamColor, string> = {
      gold: '금색',
      red: '빨간색',
      blue: '파란색',
      green: '초록색',
      white: '흰색',
      purple: '보라색',
      pink: '분홍색',
      orange: '주황색',
      silver: '은색',
      black: '검은색',
      brown: '갈색',
      turquoise: '청록색',
    }
    return ko[color]
  }
  return localeCopies[language].color[color]
}

/** 검색 비교용 정규화: 소문자 + 발음기호 제거(서·프·독·베트남어 검색 대응). */
export function normalizeDreamQuery(text: string): string {
  return text
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
}

function matchesAllTerms(haystack: string, terms: string[]): boolean {
  return terms.every((term) => haystack.includes(term))
}

/**
 * 키워드 검색 + 주제 필터.
 * - 제목·태그·요약을 모두 대상으로 하고, 여러 단어를 넣으면 모두 포함해야 남긴다.
 * - 결과는 정확도(제목 일치 > 태그 일치) → 인기 순으로 정렬한다.
 */
export function searchDreams(
  catalog: LocalizedDream[],
  query: string,
  theme: DreamTheme | 'all' = 'all'
): LocalizedDream[] {
  const normalized = normalizeDreamQuery(query)
  const terms = normalized ? normalized.split(' ') : []

  return catalog
    .filter((dream) => theme === 'all' || dream.theme === theme)
    .map((dream) => {
      const title = normalizeDreamQuery(dream.title)
      const tags = dream.tags.map(normalizeDreamQuery)
      const summary = normalizeDreamQuery(dream.summary)
      let score = 0

      if (terms.length) {
        if (!matchesAllTerms([title, ...tags, summary].join(' '), terms)) {
          return { dream, score: -1 }
        }
        for (const term of terms) {
          if (title === term) score += 6
          else if (title.startsWith(term)) score += 4
          else if (title.includes(term)) score += 3
          else if (tags.some((tag) => tag === term)) score += 2
          else if (tags.some((tag) => tag.includes(term))) score += 1
          if (summary.includes(term)) score += 1
        }
      }

      return { dream, score }
    })
    .filter((item) => item.score >= 0)
    .sort((a, b) => b.score - a.score || b.dream.popularity - a.dream.popularity)
    .map((item) => item.dream)
}

/** 인기 꿈 추천 칩: 대표 꿈 8편. */
export function getFeaturedDreams(catalog: LocalizedDream[]): LocalizedDream[] {
  const featuredIds = dreamEntries.filter((entry) => entry.featured).map((entry) => entry.id)
  return featuredIds
    .map((id) => catalog.find((dream) => dream.id === id))
    .filter((dream): dream is LocalizedDream => Boolean(dream))
}

export { DREAM_TOTAL }
export type { LocalizedDream, DreamEntry, DreamTheme, DreamPolarity, DreamColor }
