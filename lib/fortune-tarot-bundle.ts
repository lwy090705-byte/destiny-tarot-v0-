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
import { buildCardDetail, buildSpreadDetail, type TarotDetailBlock, type TarotSpreadDetail } from '@/lib/tarot-deep'
import type { TarotReading } from '@/lib/types'

export type TarotCardInterpretation = {
  position: string
  message: string
  detail: TarotDetailBlock
}

export type TarotCachedPayload = {
  reading: TarotReading
  cardInterpretations: TarotCardInterpretation[]
  /** 1장 뽑기: 그 카드의 심층 리딩 / 3장 뽑기: 세 장을 묶은 종합 리딩 */
  overall: TarotDetailBlock
  /** 3장 뽑기에서만 채워진다(과거→현재→미래 흐름 포함). */
  spread?: TarotSpreadDetail
}

/**
 * 심층 리딩 필드가 없는 예전 캐시를 재사용하지 않도록 캐시 키에 버전을 붙인다.
 */
const TAROT_CACHE_VERSION = '|deep3'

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
  mode: 'one' | 'three',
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
  // mode(1장/3장)는 기간과 무관하게 daily를 기본으로 둔다.
  void mode
  return { periodKind: 'daily', periodKey: formatTodayKey(now) }
}

export async function loadTarotReading(params: {
  profile: FortuneProfileSeedInput
  tarotKind: string
  cardIds: number[]
  mode: 'one' | 'three'
  language: Language
  userCode?: string | null
  wishText?: string
  positionLabels?: string[]
  period?: TarotReadingPeriod
}): Promise<TarotCachedPayload> {
  const { periodKind, periodKey } = resolveTarotPeriod(
    params.mode,
    params.wishText,
    params.period ?? 'daily'
  )
  const seedKey = buildTarotSeedKey({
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

  return getOrCreateFortuneResult<TarotCachedPayload>(
    {
      seedKey: `${seedKey}${TAROT_CACHE_VERSION}`,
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

      // 세 장의 문장이 서로 겹치면 리딩이 반복되어 보이므로, 이미 쓴 문장 인덱스는 피해서 고른다.
      const usedMessageIndexes = new Set<number>()
      const cardInterpretations: TarotCardInterpretation[] = params.cardIds.map((cardId, idx) => {
        let msgIndex = tarotMessageIndex(cardId, idx, seedNumber)
        let guard = 0
        while (usedMessageIndexes.has(msgIndex) && guard < 8) {
          msgIndex = (msgIndex + 1) % 8
          guard += 1
        }
        usedMessageIndexes.add(msgIndex)
        return {
          position: params.positionLabels?.[idx] ?? String(idx + 1),
          message: getTarotMessage(params.language, params.tarotKind, msgIndex),
          detail: buildCardDetail({
            language: params.language,
            cardName: getCardName(cardId, params.language),
            seed: seedNumber,
            offset: idx + 1,
          }),
        }
      })

      if (params.mode === 'three') {
        const spread = buildSpreadDetail({
          language: params.language,
          seed: seedNumber,
          cardNames: [
            getCardName(params.cardIds[0], params.language),
            getCardName(params.cardIds[1], params.language),
            getCardName(params.cardIds[2], params.language),
          ],
          positionLabels: [
            params.positionLabels?.[0] ?? '1',
            params.positionLabels?.[1] ?? '2',
            params.positionLabels?.[2] ?? '3',
          ],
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
        }
      }

      return {
        reading,
        cardInterpretations,
        overall: cardInterpretations[0].detail,
      }
    }
  )
}
