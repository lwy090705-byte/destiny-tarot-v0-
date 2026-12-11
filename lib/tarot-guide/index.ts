import { majorCards } from './cards-major'
import { cupCards } from './cards-cups'
import { swordCards } from './cards-swords'
import { wandCards } from './cards-wands'
import { pentacleCards } from './cards-pentacles'
import type { TarotGuideCard, TarotGuideSuit } from './types'

export type { TarotGuideCard, TarotGuideSuit }

/** 메이저 → 컵 → 소드 → 완드 → 펜타클 순서 (lib/tarot.ts 의 카드 번호와 동일). */
export const allTarotGuideCards: TarotGuideCard[] = [
  ...majorCards,
  ...cupCards,
  ...swordCards,
  ...wandCards,
  ...pentacleCards,
]

export const TAROT_GUIDE_TOTAL = allTarotGuideCards.length

export const TAROT_SUIT_META: Record<
  TarotGuideSuit,
  { labelKo: string; labelEn: string; theme: string; element: string; description: string }
> = {
  major: {
    labelKo: '메이저 아르카나',
    labelEn: 'Major Arcana',
    theme: '삶의 큰 흐름',
    element: '전체',
    description:
      '메이저 아르카나 22장은 인생의 큰 국면을 다룹니다. 시작과 시련, 전환과 완성처럼 누구에게나 찾아오는 흐름을 상징하므로, 뽑히면 그 시기의 중심 주제를 보여 주는 카드로 읽습니다.',
  },
  cups: {
    labelKo: '컵',
    labelEn: 'Cups',
    theme: '감정·관계·직관',
    element: '물',
    description:
      '컵은 마음과 관계의 영역입니다. 사랑, 우정, 가족, 위로와 상실처럼 눈에 보이지 않는 감정의 흐름을 담습니다. 컵 카드가 많이 나오면 지금의 관심사가 관계와 마음의 안정에 있다는 뜻으로 봅니다.',
  },
  swords: {
    labelKo: '소드',
    labelEn: 'Swords',
    theme: '사고·언어·갈등',
    element: '공기',
    description:
      '소드는 생각과 말, 판단의 영역입니다. 계획과 결정, 갈등과 오해처럼 머리로 다루는 문제를 보여 줍니다. 소드가 강하게 나오면 감정보다 사실과 기준을 세워야 할 때입니다.',
  },
  wands: {
    labelKo: '완드',
    labelEn: 'Wands',
    theme: '열정·의지·일',
    element: '불',
    description:
      '완드는 의욕과 추진력의 영역입니다. 일과 창조, 도전과 경쟁처럼 앞으로 나아가는 힘을 담습니다. 완드가 많이 나오면 새로운 일을 시작하거나 밀어붙일 때라는 신호로 읽습니다.',
  },
  pentacles: {
    labelKo: '펜타클',
    labelEn: 'Pentacles',
    theme: '돈·일·건강',
    element: '땅',
    description:
      '펜타클은 현실의 영역입니다. 수입과 지출, 직장과 계약, 몸과 생활의 안정처럼 손에 잡히는 문제를 다룹니다. 펜타클이 많이 나오면 눈앞의 현실을 정리해야 할 때입니다.',
  },
}

const cardBySlug = new Map(allTarotGuideCards.map((card) => [card.slug, card]))

export function getTarotGuideCard(slug: string): TarotGuideCard | undefined {
  return cardBySlug.get(slug)
}

export function getCardsBySuit(suit: TarotGuideSuit): TarotGuideCard[] {
  return allTarotGuideCards.filter((card) => card.suit === suit)
}

/** 같은 슈트 안에서 앞뒤 카드. 메이저는 0~21 순환, 마이너는 슈트 안에서 순환. */
export function getAdjacentCards(card: TarotGuideCard): {
  prev: TarotGuideCard
  next: TarotGuideCard
} {
  const group = getCardsBySuit(card.suit)
  const index = group.findIndex((item) => item.slug === card.slug)
  const prev = group[(index - 1 + group.length) % group.length]
  const next = group[(index + 1) % group.length]
  return { prev, next }
}

/** 같은 슈트의 다른 카드 — 상세 페이지의 내부 링크용. */
export function getRelatedCards(card: TarotGuideCard, count = 6): TarotGuideCard[] {
  const group = getCardsBySuit(card.suit)
  const index = group.findIndex((item) => item.slug === card.slug)
  const related: TarotGuideCard[] = []
  for (let offset = 1; related.length < Math.min(count, group.length - 1); offset += 1) {
    related.push(group[(index + offset) % group.length])
  }
  return related
}

export function tarotGuidePath(slug: string): string {
  return `/tarot-guide/${slug}`
}
