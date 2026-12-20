import type { Language } from './i18n'
import { buildSpreadDetail, fill, getTarotDeepContent, pick } from './tarot-deep'
import type { TarotDetailBlock, TarotSpreadDetail } from './tarot-deep'
import { getTarotUpgradeContent } from './tarot-upgrade-content'
import { TAROT_CARD_MEANINGS_KO } from './tarot-card-meanings-ko'
import type {
  TarotConcernTopic,
  TarotOrientation,
  TarotPositionKind,
} from './tarot-advanced'

/**
 * 타로 심화 리딩 생성 — 고민 주제 × 스프레드 위치 × 정/역방향 조합.
 *
 * 카드 한 장의 핵심 문장은 다음 순서로 이어진다.
 *   1) 주제 렌즈 — 사용자의 고민 주제(연애·일·금전·오늘)를 정/역방향에 맞춰 비춘 문장
 *   2) 위치 렌즈 — 과거/현재/미래 또는 현재/숨겨진 변수/조언/주변 영향/결과의 자리 설명
 *   3) 카드 핵심 — 한국어는 78장 공개 사전의 카드별 정/역방향 문장, 그 외 언어는
 *      기존 심층 풀(정방향) 또는 역방향 전용 문장(`reversedCore`)
 * 외부 AI API는 쓰지 않으며, 같은 시드·같은 입력이면 언제나 같은 문장이 나온다.
 */

export function buildAdvancedCardDetail(params: {
  language: Language
  cardId: number
  cardName: string
  seed: number
  offset: number
  orientation: TarotOrientation
  positionKind: TarotPositionKind
  topic: TarotConcernTopic
}): TarotDetailBlock {
  const deep = getTarotDeepContent(params.language)
  const up = getTarotUpgradeContent(params.language)
  const koCard = params.language === 'ko' ? TAROT_CARD_MEANINGS_KO[params.cardId] : undefined
  const base = params.seed + params.offset * 41
  const card = params.cardName

  const positionLens = up.position[params.positionKind] ?? up.position.card
  const topicLens = up.topicLens[params.topic] ?? up.topicLens.today

  if (params.orientation === 'reversed') {
    const main = koCard ? koCard.reversed : fill(pick(up.reversedCore, base), { card })
    const lens = fill(topicLens.reversed, { card })
    return {
      core: `${lens} ${positionLens} ${main}`.trim(),
      advice: pick(up.reversedAdvice, base + 1),
      caution: pick(up.reversedCaution, base + 2),
      keywords:
        koCard && koCard.rev.length ? koCard.rev.slice(0, 4) : pick(up.reversedKeywords, base),
    }
  }

  const main = koCard ? koCard.upright : fill(pick(deep.core, base), { card })
  const lens = fill(topicLens.upright, { card })
  return {
    core: `${lens} ${positionLens} ${main}`.trim(),
    advice: pick(deep.advice, base + 1),
    caution: pick(deep.caution, base + 2),
    keywords:
      koCard && koCard.up.length ? koCard.up.slice(0, 4) : pick(deep.keywords, base),
  }
}

/** 쓰리카드 종합 리딩 — 기존 과거→현재→미래 흐름에 고민 주제 조언과 역방향 비중을 반영 */
export function buildAdvancedThreeSpreadDetail(params: {
  language: Language
  seed: number
  cardNames: [string, string, string]
  positionLabels?: [string, string, string]
  topic: TarotConcernTopic
  reversedCount: number
}): TarotSpreadDetail {
  const deep = getTarotDeepContent(params.language)
  const up = getTarotUpgradeContent(params.language)
  const base = buildSpreadDetail({
    language: params.language,
    seed: params.seed,
    cardNames: params.cardNames,
    positionLabels: params.positionLabels,
  })
  const shadowHeavy = params.reversedCount >= 2
  const adviceBase = shadowHeavy
    ? pick(up.reversedAdvice, params.seed + 3)
    : pick(deep.advice, params.seed + 3)
  return {
    ...base,
    advice: `${adviceBase} ${up.topicAdvice[params.topic] ?? up.topicAdvice.today}`.trim(),
    caution: shadowHeavy
      ? pick(up.reversedCaution, params.seed + 4)
      : pick(deep.caution, params.seed + 4),
  }
}

/** 파이브카드(켈틱 요약) 종합 리딩 — 현재·숨겨진 변수·조언·주변 영향·결과 */
export function buildFiveSpreadDetail(params: {
  language: Language
  seed: number
  /** 위치 순서(현재·숨겨진 변수·조언·주변 영향·결과)대로 정렬된 카드 이름 5개 */
  cardNames: string[]
  /** 위치 순서대로 정렬된 위치 라벨 5개 */
  positionLabels: string[]
  topic: TarotConcernTopic
  reversedCount: number
}): TarotSpreadDetail {
  const deep = getTarotDeepContent(params.language)
  const up = getTarotUpgradeContent(params.language)
  const base = params.seed
  const shadowHeavy = params.reversedCount >= 3
  const adviceBase = shadowHeavy
    ? pick(up.reversedAdvice, base + 3)
    : pick(deep.advice, base + 3)
  const flowValues: Record<string, string> = {
    p1: params.positionLabels[0] ?? '',
    p2: params.positionLabels[1] ?? '',
    p3: params.positionLabels[2] ?? '',
    p4: params.positionLabels[3] ?? '',
    p5: params.positionLabels[4] ?? '',
    c1: params.cardNames[0] ?? '',
    c2: params.cardNames[1] ?? '',
    c3: params.cardNames[2] ?? '',
    c4: params.cardNames[3] ?? '',
    c5: params.cardNames[4] ?? '',
  }
  return {
    core: pick(up.fiveSynthesis, base),
    flow: fill(up.fiveFlow, flowValues),
    advice: `${adviceBase} ${up.topicAdvice[params.topic] ?? up.topicAdvice.today}`.trim(),
    caution: shadowHeavy
      ? pick(up.reversedCaution, base + 4)
      : pick(deep.caution, base + 4),
    keywords: pick(deep.keywords, base + 5),
  }
}
