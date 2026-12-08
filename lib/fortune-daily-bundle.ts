import type { Language } from '@/lib/i18n'
import { getOrCreateFortuneResult } from '@/lib/fortune-cache'
import {
  buildSajuSeedKey,
  formatTodayKey,
  resolveProfileNumericSeed,
  type FortuneProfileSeedInput,
} from '@/lib/fortune-seed'
import { generateFortune } from '@/lib/fortune'
import { createPersonalization, getPersonalizationVariant } from '@/lib/myeongrihak'
import { buildDailyDetail, type DailyFortuneDetail } from '@/lib/daily-detail'
import type { FortuneCategory, FortuneResult } from '@/lib/types'

/** 오늘의 운세 결과 묶음: 영역별 6개 결과 + 시간대·조언·행운 포인트 상세. */
export type DailyFortuneBundle = {
  results: FortuneResult[]
  detail: DailyFortuneDetail
}

/**
 * 총운·재물·직장·애정·대인·건강 6개 영역.
 * (기존 총운·재물·애정·건강 4개에 직장·대인을 더해 화면 구성을 갖춘다.)
 */
const DAILY_CATEGORIES: FortuneCategory[] = [
  'total',
  'wealth',
  'business',
  'love',
  'relationships',
  'health',
]

/** 상세 보강 전 캐시(4개 영역·짧은 문장)를 재사용하지 않도록 캐시 키에 버전을 붙인다. */
const DAILY_BUNDLE_CACHE_VERSION = '|deep2'

export async function loadDailyFortuneBundle(params: {
  profile: FortuneProfileSeedInput
  language: Language
  userCode?: string | null
}): Promise<DailyFortuneBundle> {
  const { profile, language, userCode } = params
  const dayKey = formatTodayKey()
  const seedKey = buildSajuSeedKey(profile, 'daily', {
    dayKey,
    category: 'total',
    fortuneType: 'daily',
  })

  return getOrCreateFortuneResult<DailyFortuneBundle>(
    {
      seedKey: `${seedKey}${DAILY_BUNDLE_CACHE_VERSION}`,
      userCode,
      profileId: profile.profileId ?? null,
      fortuneType: 'daily',
      category: 'bundle',
      periodKey: dayKey,
      language,
    },
    () => {
      const personalization = createPersonalization(
        profile.birthYear,
        profile.birthMonth,
        profile.birthDay,
        profile.birthHour,
        profile.gender
      )
      const variant = getPersonalizationVariant(personalization, 0, 8)

      const baseSeed = profile.profileId
        ? resolveProfileNumericSeed(profile, 'daily', { dayKey, category: 'total' })
        : resolveProfileNumericSeed(profile, 'daily', { dayKey })

      const results = DAILY_CATEGORIES.map((category, index) => {
        const seed = baseSeed + index * 9973
        return generateFortune('daily', category, seed, language, variant)
      })

      return {
        results,
        detail: buildDailyDetail({ language, seed: baseSeed, results }),
      }
    }
  )
}
