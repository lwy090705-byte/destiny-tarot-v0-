/**
 * 꿈해몽(Dream Interpretation) 데이터 타입.
 *
 * - 한국어 원문은 `data-*.ts` 에 사람이 직접 집필한다.
 * - 다른 11개 언어는 `concepts.ts`(꿈 소재 표현) + `templates.ts`(주제·기운별 문장)로
 *   같은 뜻이 되도록 조합한다. (search.ts → index.ts)
 */

export type DreamTheme = 'animal' | 'wealth' | 'nature' | 'people' | 'situation' | 'place'

/** 길몽 / 흉몽 / 경고·예지 / 심리 */
export type DreamPolarity = 'lucky' | 'ominous' | 'warning' | 'psych'

export type DreamColor =
  | 'gold'
  | 'red'
  | 'blue'
  | 'green'
  | 'white'
  | 'purple'
  | 'pink'
  | 'orange'
  | 'silver'
  | 'black'
  | 'brown'
  | 'turquoise'

/** 한국어 원문 한 건. */
export interface DreamEntry {
  /** 안정적인 식별자 (검색·상세·번역 조회 키) */
  id: string
  theme: DreamTheme
  polarity: DreamPolarity
  /** 1(낮음) ~ 5(매우 높음). 인기 꿈 추천 칩과 기본 정렬에 사용한다. */
  popularity: 1 | 2 | 3 | 4 | 5
  title: string
  keywords: string[]
  /** 목록 카드에 보이는 한 줄 요약 */
  summary: string
  /** 왜 이런 꿈을 꾸는지 */
  why: string
  /** 현실에서의 조언 */
  advice: string
  /** 행운 팁 */
  tip: string
  color: DreamColor
  number: number
  /** 첫 화면 인기 칩에 노출할 꿈인지 */
  featured?: boolean
}

/** 화면에서 쓰는 번역된 한 건. */
export interface LocalizedDream {
  id: string
  theme: DreamTheme
  polarity: DreamPolarity
  popularity: 1 | 2 | 3 | 4 | 5
  title: string
  /** 검색에 함께 걸리는 태그 (소재 표현 + 주제 + 기운) */
  tags: string[]
  summary: string
  why: string
  advice: string
  tip: string
  color: DreamColor
  number: number
}

export const DREAM_THEMES: DreamTheme[] = [
  'animal',

  'wealth',
  'nature',
  'people',
  'situation',
  'place',
]

export const DREAM_POLARITIES: DreamPolarity[] = ['lucky', 'ominous', 'warning', 'psych']
