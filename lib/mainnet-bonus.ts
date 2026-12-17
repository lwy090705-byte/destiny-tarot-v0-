"use client"

/**
 * 정식 메인넷 이동 보너스(+100P) — 클라이언트 공용 상수·요청 헬퍼.
 *
 * 흐름
 *  1) 8위 앱 셸(`isPiNetShellPage() === true`)에서 안내 팝업의 황금 버튼을 누르면
 *     `requestMainnetBonusIntent()` 로 **이동 의사**를 서버에 남기고(keepalive),
 *     최상위 창을 `https://destinytarot2286.pinet.com/?promo=mainnet100` 으로 넘긴다.
 *  2) 정식 메인넷(`isPiNetShellPage() === false`)에서 로그인(닉네임/Pi 세션)이 확인되면
 *     `claimMainnetBonus()` 가 서버에 지급을 요청한다. 서버가 `promo` 또는 기록된
 *     `intent` 를 보고 **계정당 1회**만 +100P 를 넣는다.
 *
 * 로컬 표식은 화면 표시용 캐시일 뿐이고, 실제 1회 보장은 서버(`points` 원장의
 * `mainnet_migration_100p` 행)가 한다.
 */

import { getPiSessionToken } from '@/lib/pi-session-client'

// 값(주소·포인트·point_type)은 서버 라우트도 함께 쓰므로 `mainnet-bonus-config` 에 있다.
// ("use client" 모듈의 값을 서버에서 import 하면 undefined 가 된다 — 그 파일 주석 참고)
export {
  MAINNET_MIGRATION_URL,
  MAINNET_SITE_ORIGIN,
  MAINNET_PROMO_PARAM,
  MAINNET_PROMO_VALUE,
  MAINNET_BONUS_POINTS,
  MAINNET_BONUS_POINT_TYPE,
} from '@/lib/mainnet-bonus-config'
import {
  MAINNET_PROMO_PARAM,
  MAINNET_PROMO_VALUE,
} from '@/lib/mainnet-bonus-config'

/** 팝업을 닫은 세션 표식(같은 세션에서는 다시 띄우지 않는다). */
const MODAL_DISMISSED_KEY = 'mainnet-migration-modal-dismissed'
/** 이 닉네임이 이미 +100P 를 받았다는 로컬 표식. */
const CLAIMED_KEY_PREFIX = 'mainnet-bonus-claimed'
/** 서버에 intent 를 남겼다는 표식(다른 출처에서 넘어올 때의 보조 단서). */
const INTENT_KEY_PREFIX = 'mainnet-bonus-intent'
/** 마지막으로 서버에 지급 여부를 물어본 시각(불필요한 요청을 줄인다). */
const CHECKED_KEY_PREFIX = 'mainnet-bonus-checked-at'
const CHECK_TTL_MS = 6 * 60 * 60 * 1000

function safeLocal(): Storage | null {
  if (typeof window === 'undefined') return null
  try {
    return window.localStorage
  } catch {
    return null
  }
}

function safeSession(): Storage | null {
  if (typeof window === 'undefined') return null
  try {
    return window.sessionStorage
  } catch {
    return null
  }
}

/** `?promo=mainnet100` 으로 들어왔는가. */
export function hasMainnetPromoParam(): boolean {
  if (typeof window === 'undefined') return false
  try {
    const params = new URLSearchParams(window.location.search)
    return params.get(MAINNET_PROMO_PARAM) === MAINNET_PROMO_VALUE
  } catch {
    return false
  }
}

/** 주소창에서 promo 표식을 지운다(새로고침해도 지급 요청이 반복되지 않게). */
export function clearMainnetPromoParam(): void {
  if (typeof window === 'undefined' || !hasMainnetPromoParam()) return
  try {
    const url = new URL(window.location.href)
    url.searchParams.delete(MAINNET_PROMO_PARAM)
    window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`)
  } catch {
    /* 주소를 못 바꿔도 지급 로직에는 영향 없다 */
  }
}

export function markMigrationModalDismissed(): void {
  const store = safeSession()
  if (!store) return
  try {
    store.setItem(MODAL_DISMISSED_KEY, '1')
  } catch {
    /* ignore */
  }
}

export function wasMigrationModalDismissed(): boolean {
  const store = safeSession()
  if (!store) return false
  try {
    return store.getItem(MODAL_DISMISSED_KEY) === '1'
  } catch {
    return false
  }
}

function nickKey(prefix: string, nickname: string): string {
  return `${prefix}:${nickname.trim().toLowerCase()}`
}

export function markMainnetBonusClaimedLocally(nickname: string): void {
  const store = safeLocal()
  if (!store || !nickname.trim()) return
  try {
    store.setItem(nickKey(CLAIMED_KEY_PREFIX, nickname), String(Date.now()))
  } catch {
    /* ignore */
  }
}

export function isMainnetBonusClaimedLocally(nickname: string): boolean {
  const store = safeLocal()
  if (!store || !nickname.trim()) return false
  try {
    return Boolean(store.getItem(nickKey(CLAIMED_KEY_PREFIX, nickname)))
  } catch {
    return false
  }
}

export function markMainnetBonusIntentLocally(nickname: string): void {
  const store = safeLocal()
  if (!store) return
  try {
    store.setItem(nickKey(INTENT_KEY_PREFIX, nickname || 'guest'), String(Date.now()))
  } catch {
    /* ignore */
  }
}

export function hasMainnetBonusIntentLocally(nickname: string): boolean {
  const store = safeLocal()
  if (!store) return false
  try {
    return Boolean(store.getItem(nickKey(INTENT_KEY_PREFIX, nickname || 'guest')))
  } catch {
    return false
  }
}

/** 최근에 서버에 지급 여부를 물어봤는가(닉네임별 6시간). */
export function checkedMainnetBonusRecently(nickname: string): boolean {
  const store = safeLocal()
  if (!store) return false
  try {
    const raw = store.getItem(nickKey(CHECKED_KEY_PREFIX, nickname))
    if (!raw) return false
    const at = Number(raw)
    return Number.isFinite(at) && Date.now() - at < CHECK_TTL_MS
  } catch {
    return false
  }
}

export function markMainnetBonusChecked(nickname: string): void {
  const store = safeLocal()
  if (!store) return
  try {
    store.setItem(nickKey(CHECKED_KEY_PREFIX, nickname), String(Date.now()))
  } catch {
    /* ignore */
  }
}

function bonusHeaders(): HeadersInit {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  const token = getPiSessionToken()
  if (token) {
    headers.Authorization = `Bearer ${token}`
    headers['X-Pi-Session'] = token
  }
  return headers
}

export type MainnetBonusIntentInput = {
  nickname?: string
  piUid?: string | null
  source?: string
}

/**
 * 이동 의사를 서버에 남긴다(`fetch` + `keepalive`).
 *
 * 팝업 버튼을 누른 직후 최상위 창을 넘기기 때문에 `keepalive` 로 보낸다
 * (문서가 사라짐과 동시에 끊기는 브라우저도 있어, 실제 호출부는 `sendBeacon` 을
 *  먼저 시도하고 이 함수를 대체 수단으로 쓴다). 실패해도 이동은 계속한다.
 */
export function requestMainnetBonusIntent(input: MainnetBonusIntentInput): Promise<void> {
  markMainnetBonusIntentLocally(input.nickname ?? '')
  if (typeof window === 'undefined') return Promise.resolve()
  try {
    return fetch('/api/shared/mainnet-bonus/intent', {
      method: 'POST',
      headers: bonusHeaders(),
      credentials: 'include',
      keepalive: true,
      body: JSON.stringify({
        nickname: input.nickname ?? '',
        piUid: input.piUid ?? null,
        source: input.source ?? 'shell-cta',
      }),
    })
      .then(() => undefined)
      .catch(() => undefined)
  } catch {
    /* 네트워크 실패 — 이동은 그대로 진행한다 */
    return Promise.resolve()
  }
}

/** `sendBeacon` 으로 이동 의사를 보낸다 — 화면을 넘겨도 브라우저가 보낼 때까지 들고 간다. */
export function sendMainnetBonusIntentBeacon(input: MainnetBonusIntentInput): boolean {
  markMainnetBonusIntentLocally(input.nickname ?? '')
  if (typeof navigator === 'undefined' || typeof navigator.sendBeacon !== 'function') {
    return false
  }
  try {
    const payload = JSON.stringify({
      nickname: input.nickname ?? '',
      piUid: input.piUid ?? null,
      source: input.source ?? 'shell-cta',
    })
    // 같은 출처(www.destiny-tarot.kr iframe → 같은 주소)라 preflight 없이 전달된다.
    return navigator.sendBeacon(
      '/api/shared/mainnet-bonus/intent',
      new Blob([payload], { type: 'application/json' })
    )
  } catch {
    return false
  }
}

export type MainnetBonusClaimResult = {
  ok: boolean
  /** 이번 호출에서 서버가 지급 대상으로 봤는가(promo/intent). */
  eligible: boolean
  /** 이번 호출에서 +100P 가 새로 들어갔는가. */
  claimed: boolean
  /** 이미 받은 계정인가. */
  alreadyClaimed: boolean
  /** 지급 후 잔액(서버가 알려 줄 때만). */
  points?: number
  /** 로그인 정보가 없어 지급하지 못했는가. */
  loginRequired?: boolean
}

const EMPTY_RESULT: MainnetBonusClaimResult = {
  ok: false,
  eligible: false,
  claimed: false,
  alreadyClaimed: false,
}

/**
 * 서버에 +100P 지급을 요청한다. 1회 보장은 서버가 하므로, 이 함수는 실패해도
 * 화면을 막지 않는다(다음 방문에서 다시 시도된다).
 */
export async function claimMainnetBonus(input: {
  nickname?: string
  piUid?: string | null
  promo?: boolean
}): Promise<MainnetBonusClaimResult> {
  if (typeof window === 'undefined') return EMPTY_RESULT
  try {
    const res = await fetch('/api/shared/mainnet-bonus/claim', {
      method: 'POST',
      headers: bonusHeaders(),
      credentials: 'include',
      cache: 'no-store',
      body: JSON.stringify({
        nickname: input.nickname ?? '',
        piUid: input.piUid ?? null,
        promo: Boolean(input.promo),
      }),
    })
    const data = (await res.json().catch(() => null)) as
      | (Partial<MainnetBonusClaimResult> & { points?: number })
      | null
    if (!res.ok) {
      return {
        ...EMPTY_RESULT,
        loginRequired: res.status === 401,
        alreadyClaimed: data?.alreadyClaimed === true,
      }
    }
    return {
      ok: data?.ok !== false,
      eligible: data?.eligible === true,
      claimed: data?.claimed === true,
      alreadyClaimed: data?.alreadyClaimed === true,
      points: typeof data?.points === 'number' ? data.points : undefined,
    }
  } catch (err) {
    console.error('[mainnet-bonus] claim failed', err instanceof Error ? err.message : err)
    return EMPTY_RESULT
  }
}
