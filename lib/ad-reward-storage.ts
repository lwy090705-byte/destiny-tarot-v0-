/**
 * Daily ad-reward watch limit (profile bonus roulette / pick draw).
 *
 * Play 스토어 빌드에서도 룰렛은 **보상형 광고(AdMob)를 본 뒤 하루 3회**까지
 * 돌릴 수 있다(오빠 지시: 하루 3회). 회전할 때마다 `showAdMobRewarded('roulette_reward')`
 * 가 먼저 뜨고, `rewarded` 로 끝난 경우에만 회전·보상이 진행된다.
 * `adRewardWatchCount`(localStorage)는 날짜가 바뀌면 0으로 초기화된다.
 */
export const DAILY_AD_REWARD_LIMIT = 3

/**
 * 포인트 부족 팝업의 「광고 보고 +10P 받기」 한도 — **하루 3회**(별도 카운터).
 * 룰렛/뽑기의 광고 보상 한도(`DAILY_AD_REWARD_LIMIT`)와는 따로 센다.
 */
export const DAILY_POINTS_AD_REWARD_LIMIT = 3
/** 포인트 부족 팝업에서 보상형 광고 1회를 본 뒤 적립되는 포인트. */
export const POINTS_AD_REWARD_AMOUNT = 10

const KEYS = {
  date: 'adRewardDate',
  watchCount: 'adRewardWatchCount',
  remaining: 'adRewardRemainingCount',
  lastAt: 'lastAdRewardAt',
  /** @deprecated legacy */
  legacyDate: 'lastRewardDate',
  /** @deprecated legacy */
  legacyCount: 'dailyRewardCount',
} as const

const POINTS_KEYS = {
  date: 'pointsAdRewardDate',
  watchCount: 'pointsAdRewardWatchCount',
  lastAt: 'pointsAdRewardLastAt',
} as const

export type AdRewardState = {
  date: string
  watchCount: number
  remainingCount: number
  lastAdRewardAt: string | null
}

/** Local calendar day YYYY-MM-DD (stable across refresh; not locale-dependent). */
export function getLocalCalendarDay(d = new Date()): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function parseWatchCount(raw: string | null, limit: number): number {
  const n = parseInt(raw ?? '', 10)
  if (!Number.isFinite(n) || n < 0) return 0
  return Math.min(n, limit)
}

function remainingFromWatchCount(watchCount: number, limit: number): number {
  return Math.max(0, limit - watchCount)
}

function persist(state: AdRewardState): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(KEYS.date, state.date)
  localStorage.setItem(KEYS.watchCount, String(state.watchCount))
  localStorage.setItem(KEYS.remaining, String(state.remainingCount))
  if (state.lastAdRewardAt) {
    localStorage.setItem(KEYS.lastAt, state.lastAdRewardAt)
  }
  // Keep legacy keys in sync for any older reads
  localStorage.setItem(KEYS.legacyCount, String(state.watchCount))
  localStorage.setItem(KEYS.legacyDate, state.date)
}

function readRawFromStorage(): {
  date: string | null
  watchCount: number
  lastAt: string | null
} {
  if (typeof window === 'undefined') {
    return { date: null, watchCount: 0, lastAt: null }
  }

  let date = localStorage.getItem(KEYS.date)
  let watchCount = parseWatchCount(localStorage.getItem(KEYS.watchCount), DAILY_AD_REWARD_LIMIT)
  let lastAt = localStorage.getItem(KEYS.lastAt)

  const legacyCountRaw = localStorage.getItem(KEYS.legacyCount)
  const legacyDateRaw = localStorage.getItem(KEYS.legacyDate)

  if (date == null && (legacyCountRaw != null || legacyDateRaw != null)) {
    const legacyCount = parseWatchCount(legacyCountRaw, DAILY_AD_REWARD_LIMIT)
    const today = getLocalCalendarDay()
    const legacyIsToday =
      legacyDateRaw === today ||
      legacyDateRaw === new Date().toDateString()

    if (legacyIsToday) {
      date = today
      watchCount = legacyCount
    } else if (legacyDateRaw) {
      date = today
      watchCount = 0
    } else if (legacyCount > 0) {
      // Count without date: treat as today to avoid wiping progress on upgrade
      date = today
      watchCount = legacyCount
    }
  }

  if (date == null && watchCount > 0) {
    date = getLocalCalendarDay()
  }

  return { date, watchCount, lastAt }
}

/** Load persisted ad reward state; resets watch count only when the calendar day changes. */
export function loadAdRewardState(): AdRewardState {
  const today = getLocalCalendarDay()
  const raw = readRawFromStorage()

  if (raw.date !== today) {
    const fresh: AdRewardState = {
      date: today,
      watchCount: 0,
      remainingCount: DAILY_AD_REWARD_LIMIT,
      lastAdRewardAt: null,
    }
    persist(fresh)
    return fresh
  }

  const state: AdRewardState = {
    date: today,
    watchCount: raw.watchCount,
    remainingCount: remainingFromWatchCount(raw.watchCount, DAILY_AD_REWARD_LIMIT),
    lastAdRewardAt: raw.lastAt,
  }
  persist(state)
  return state
}

/** Returns updated state if a watch slot remains; null if daily limit reached. */
export function incrementAdRewardWatch(): AdRewardState | null {
  const current = loadAdRewardState()
  if (current.watchCount >= DAILY_AD_REWARD_LIMIT) {
    return null
  }

  const watchCount = current.watchCount + 1
  const next: AdRewardState = {
    date: current.date,
    watchCount,
    remainingCount: remainingFromWatchCount(watchCount, DAILY_AD_REWARD_LIMIT),
    lastAdRewardAt: new Date().toISOString(),
  }
  persist(next)
  return next
}

export function canWatchAdReward(state?: AdRewardState): boolean {
  const s = state ?? loadAdRewardState()
  return s.watchCount < DAILY_AD_REWARD_LIMIT
}

/* ------------------------------------------------------------------ */
/* 포인트 부족 팝업 전용 「광고 보고 +10P 받기」 (하루 3회) 카운터      */
/* ------------------------------------------------------------------ */

function persistPointsState(state: AdRewardState): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(POINTS_KEYS.date, state.date)
  localStorage.setItem(POINTS_KEYS.watchCount, String(state.watchCount))
  if (state.lastAdRewardAt) {
    localStorage.setItem(POINTS_KEYS.lastAt, state.lastAdRewardAt)
  }
}

/** 포인트 부족 팝업의 +10P 광고 보상 상태(날짜가 바뀌면 0으로 초기화). */
export function loadPointsAdRewardState(): AdRewardState {
  const today = getLocalCalendarDay()
  if (typeof window === 'undefined') {
    return {
      date: today,
      watchCount: 0,
      remainingCount: DAILY_POINTS_AD_REWARD_LIMIT,
      lastAdRewardAt: null,
    }
  }

  const rawDate = localStorage.getItem(POINTS_KEYS.date)
  const rawCount = parseWatchCount(
    localStorage.getItem(POINTS_KEYS.watchCount),
    DAILY_POINTS_AD_REWARD_LIMIT
  )
  const lastAt = localStorage.getItem(POINTS_KEYS.lastAt)

  if (rawDate !== today) {
    const fresh: AdRewardState = {
      date: today,
      watchCount: 0,
      remainingCount: DAILY_POINTS_AD_REWARD_LIMIT,
      lastAdRewardAt: null,
    }
    persistPointsState(fresh)
    return fresh
  }

  return {
    date: today,
    watchCount: rawCount,
    remainingCount: remainingFromWatchCount(rawCount, DAILY_POINTS_AD_REWARD_LIMIT),
    lastAdRewardAt: lastAt,
  }
}

/** +10P 광고 보상 1회 차감. 이미 하루 3회를 채웠으면 null. */
export function incrementPointsAdRewardWatch(): AdRewardState | null {
  const current = loadPointsAdRewardState()
  if (current.watchCount >= DAILY_POINTS_AD_REWARD_LIMIT) return null

  const watchCount = current.watchCount + 1
  const next: AdRewardState = {
    date: current.date,
    watchCount,
    remainingCount: remainingFromWatchCount(watchCount, DAILY_POINTS_AD_REWARD_LIMIT),
    lastAdRewardAt: new Date().toISOString(),
  }
  persistPointsState(next)
  return next
}

export function canWatchPointsAdReward(state?: AdRewardState): boolean {
  const s = state ?? loadPointsAdRewardState()
  return s.watchCount < DAILY_POINTS_AD_REWARD_LIMIT
}
