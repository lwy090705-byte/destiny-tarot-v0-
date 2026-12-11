/** 타로 78장 공개 사전 데이터 타입. */
export type TarotGuideSuit = 'major' | 'cups' | 'swords' | 'wands' | 'pentacles'

export interface TarotGuideCard {
  /** lib/tarot.ts 의 카드 번호와 동일 (0~77) */
  id: number
  /** URL slug — /tarot-guide/[card] */
  slug: string
  nameKo: string
  nameEn: string
  suit: TarotGuideSuit
  /** 메이저 아르카나 숫자(0~21). 마이너는 null */
  number: number | null
  /** 카드 그림의 상징 설명 */
  symbol: string
  uprightKeywords: string[]
  reversedKeywords: string[]
  upright: string
  reversed: string
  love: string
  career: string
  money: string
  advice: string
}
