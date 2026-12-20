import type { Language } from '@/lib/i18n'
import { getOrCreateFortuneResult } from '@/lib/fortune-cache'
import {
  buildTarotSeedKey,
  formatMonthPeriodKey,
  formatTodayKey,
  formatYearPeriodKey,
  hashSeedKeyToNumber,
  type FortuneProfileSeedInput,
  type TarotPeriodKind,
} from '@/lib/fortune-seed'
import {
  generateTarotReading,
  tarotMessageIndex,
  getTarotMessage,
  getCardName,
} from '@/lib/tarot'
import type { TarotDetailBlock, TarotSpreadDetail } from '@/lib/tarot-deep'
import {
  buildAdvancedCardDetail,
  buildAdvancedThreeSpreadDetail,
  buildFiveSpreadDetail,
} from '@/lib/tarot-advanced-reading'
import { getTarotUpgradeContent } from '@/lib/tarot-upgrade-content'
import {
  SPREAD_POSITION_KINDS,
  encodeOrientations,
  type TarotConcernTopic,
  type TarotSpreadType,
} from '@/lib/tarot-advanced'
import type { TarotReading } from '@/lib/types'

export type TarotCardInterpretation = {
  position: string
  message: string
  detail: TarotDetailBlock
  /** 카드 번호(0~77) — 결과 화면에서 카드 이미지·이름을 다시 찾을 때 쓴다. */
  cardId: number
  /** 이 자리의 카드가 역방향인지 */
  reversed: boolean
}

export type TarotCachedPayload = {
  reading: TarotReading
  cardInterpretations: TarotCardInterpretation[]
  /** 1장 뽑기: 그 카드의 심층 리딩 / 3·5장 뽑기: 스프레드를 묶은 종합 리딩 */
  overall: TarotDetailBlock
  /** 3장·5장 뽑기에서만 채워진다(위치 흐름 포함). */
  spread?: TarotSpreadDetail
  /** 이 리딩에 쓰인 배열법 */
  spreadType: TarotSpreadType
  /** 이 리딩에 쓰인 고민 주제 */
  topic: TarotConcernTopic
  /** 고민 주제에 맞춘 한 줄 조언(사용자가 입력한 고민 원문은 저장하지 않는다) */
  topicAdvice: string
  /** 역방향으로 나온 카드 수 */
  reversedCount: number
}

/**
 * 심층 리딩 필드가 없는 예전 캐시를 재사용하지 않도록 캐시 키에 버전을 붙인다.
 * deep4: 스프레드 3종·고민 주제·정/역방향 리딩이 도입되며 형식이 바뀌었다.
 */
const TAROT_CACHE_VERSION = '|deep4'

/** 기간 선택 탭에서 고를 수 있는 리딩 주기 — 오늘 / 이번 달 / 올해 */
export type TarotReadingPeriod = 'daily' | 'monthly' | 'yearly'

/**
 * 고른 기간에 알맞은 periodKind와 periodKey를 돌려준다.
 * - daily: 날짜 키(YYYY-MM-DD) — 오늘 하루 동안 같은 리딩
 * - monthly: 월 키(YYYY-MM) — 이번 달 동안 같은 리딩
 * - yearly: 연 키(YYYY) — 올해 동안 같은 리딩
 * 소원 타로(wishText)는 기간과 무관하게 날짜 키를 쓴다.
 */
export function resolveTarotPeriod(
  mode: TarotSpreadType,
  wishText?: string,
  period: TarotReadingPeriod = 'daily'
): { periodKind: TarotPeriodKind; periodKey: string } {
  const now = new Date()
  if (wishText?.trim()) {
    return { periodKind: 'wish', periodKey: formatTodayKey(now) }
  }
  if (period === 'monthly') {
    return { periodKind: 'monthly', periodKey: formatMonthPeriodKey(now) }
  }
  if (period === 'yearly') {
    return { periodKind: 'yearly', periodKey: formatYearPeriodKey(now) }
  }
  // 스프레드(1장/3장/5장)는 기간과 무관하게 daily를 기본으로 둔다.
  void mode
  return { periodKind: 'daily', periodKey: formatTodayKey(now) }
}

export async function loadTarotReading(params: {
  profile: FortuneProfileSeedInput
  tarotKind: string
  cardIds: number[]
  mode: TarotSpreadType
  language: Language
  userCode?: string | null
  wishText?: string
  positionLabels?: string[]
  period?: TarotReadingPeriod
  /** 카드별 방향(뽑은 순서대로). 생략하면 모두 정방향 */
  orientations?: boolean[]
  /** 고민 주제 — 생략하면 'today' */
  topic?: TarotConcernTopic
}): Promise<TarotCachedPayload> {
  const { periodKind, periodKey } = resolveTarotPeriod(
    params.mode,
    params.wishText,
    params.period ?? 'daily'
  )
  const baseSeedKey = buildTarotSeedKey({
    profileId: params.profile.profileId ?? 'anonymous',
    userCode: params.profile.userCode,
    nickname: params.profile.nickname,
    name: params.profile.name,
    birthYear: params.profile.birthYear,
    birthMonth: params.profile.birthMonth,
    birthDay: params.profile.birthDay,
    birthHour: params.profile.birthHour,
    gender: params.profile.gender,
    calendarType: params.profile.isLunar ? 'lunar' : 'solar',
    tarotKind: params.tarotKind,
    cardIds: params.cardIds,
    periodKind,
    periodKey,
    wishText: params.wishText,
  })

  const orientationFlags = params.cardIds.map((_, idx) => Boolean(params.orientations?.[idx]))
  const topic: TarotConcernTopic = params.topic ?? 'today'
  // 카드 순서(자리) · 정/역방향 · 고민 주제까지 캐시 키에 반영해 같은 조합만 같은 리딩을 쓴다.
  // (사용자가 입력한 고민 문구는 개인정보이므로 키·저장 데이터에 넣지 않는다.)
  const seedKey = `${baseSeedKey}|spread:${params.mode}|order:${params.cardIds.join(',')}|orient:${encodeOrientations(orientationFlags)}|topic:${topic}${TAROT_CACHE_VERSION}`

  return getOrCreateFortuneResult<TarotCachedPayload>(
    {
      seedKey,
      userCode: params.userCode,
      profileId: params.profile.profileId ?? null,
      fortuneType: 'tarot',
      category: params.tarotKind,
      periodKey,
      language: params.language,
    },
    () => {
      const seedNumber = hashSeedKeyToNumber(seedKey)
      const reading = generateTarotReading(
        params.cardIds.map((id) => ({ id, nameKr: '' })),
        params.language,
        params.tarotKind,
        seedNumber
      )

      const positionKinds = SPREAD_POSITION_KINDS[params.mode]
      const positionLabels = params.cardIds.map(
        (_, idx) => params.positionLabels?.[idx] ?? String(idx + 1)
      )

      // 여러 장의 문장이 서로 겹치면 리딩이 반복되어 보이므로, 이미 쓴 문장 인덱스는 피해서 고른다.
      const usedMessageIndexes = new Set<number>()
      const cardInterpretations: TarotCardInterpretation[] = params.cardIds.map((cardId, idx) => {
        let msgIndex = tarotMessageIndex(cardId, idx, seedNumber)
        let guard = 0
        while (usedMessageIndexes.has(msgIndex) && guard < 8) {
          msgIndex = (msgIndex + 1) % 8
          guard += 1
        }
        usedMessageIndexes.add(msgIndex)
        const reversed = orientationFlags[idx]
        return {
          position: positionLabels[idx],
          message: getTarotMessage(params.language, params.tarotKind, msgIndex),
          detail: buildAdvancedCardDetail({
            language: params.language,
            cardId,
            cardName: getCardName(cardId, params.language),
            seed: seedNumber,
            offset: idx + 1,
            orientation: reversed ? 'reversed' : 'upright',
            positionKind: positionKinds[idx] ?? 'card',
            topic,
          }),
          cardId,
          reversed,
        }
      })

      const reversedCount = orientationFlags.filter(Boolean).length
      const upgrade = getTarotUpgradeContent(params.language)
      const topicAdvice = upgrade.topicAdvice[topic] ?? upgrade.topicAdvice.today

      if (params.mode === 'three') {
        const spread = buildAdvancedThreeSpreadDetail({
          language: params.language,
          seed: seedNumber,
          cardNames: [
            getCardName(params.cardIds[0], params.language),
            getCardName(params.cardIds[1], params.language),
            getCardName(params.cardIds[2], params.language),
          ],
          positionLabels: [
            positionLabels[0] ?? '1',
            positionLabels[1] ?? '2',
            positionLabels[2] ?? '3',
          ],
          topic,
          reversedCount,
        })

        return {
          reading,
          cardInterpretations,
          overall: {
            core: spread.core,
            advice: spread.advice,
            caution: spread.caution,
            keywords: spread.keywords,
          },
          spread,
          spreadType: params.mode,
          topic,
          topicAdvice,
          reversedCount,
        }
      }

      if (params.mode === 'five') {
        const spread = buildFiveSpreadDetail({
          language: params.language,
          seed: seedNumber,
          cardNames: params.cardIds.map((id) => getCardName(id, params.language)),
          positionLabels,
          topic,
          reversedCount,
        })

        return {
          reading,
          cardInterpretations,
          overall: {
            core: spread.core,
            advice: spread.advice,
            caution: spread.caution,
            keywords: spread.keywords,
          },
          spread,
          spreadType: params.mode,
          topic,
          topicAdvice,
          reversedCount,
        }
      }

      return {
        reading,
        cardInterpretations,
        overall: cardInterpretations[0].detail,
        spreadType: 'one',
        topic,
        topicAdvice,
        reversedCount,
      }
    }
  )
}
