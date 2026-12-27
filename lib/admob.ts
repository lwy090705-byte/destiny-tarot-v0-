/**
 * AdMob 광고 브리지 — Play 스토어 빌드 전용.
 *
 * 웹 화면은 AdMob 광고를 직접 그릴 수 없다. Android 껍데기(TWA/Capacitor)가
 * `window.AdMobBridge` 를 주입해 배너(네이티브 뷰), 전면, 보상형 광고를 띄우고
 * 웹은 그 다리만 호출한다.
 *
 * 다리가 없는 일반 브라우저에서는:
 *  - 배너 자리: 광고 자리 표시(placeholder)만 그린다. 가짜 광고를 만들지 않는다.
 *  - 보상형: 미리보기용 카운트다운 모달을 띄우고, 끝나면 보상을 준다(웹 검수용).
 *    실제 앱에서는 같은 함수가 AdMob 보상형 광고로 연결된다.
 *
 * ── Android 쪽이 구현해야 하는 계약 (버전 1) ─────────────────────────────
 *   window.AdMobBridge = {
 *     version: 1,
 *     showBanner(args: { placement: string, adUnitId?: string }): Promise<void>,
 *     hideBanner(): Promise<void>,
 *     showInterstitial(args: { placement: string, adUnitId?: string }):
 *       Promise<{ shown: boolean, reason?: string }>,
 *     showRewarded(args: { placement: string, adUnitId?: string }):
 *       Promise<{ status: 'rewarded' | 'dismissed' | 'unavailable' | 'failed', message?: string }>,
 *   }
 */

import { IS_PLAYSTORE } from './platform'

export type AdPlacement =
  | 'home_bottom'
  | 'tarot_result'
  | 'saju_result'
  | 'dream_list'
  | 'community_list'
  | 'points_shop'
  | 'lucky_numbers'
  /** 보상형: 프로필 보너스 룰렛/뽑기 (광고 시청 후 하루 3회) */
  | 'roulette_reward'
  /** 보상형: 포인트 부족 팝업 「광고 보고 +20P 받기」 (하루 3회) */
  | 'points_reward'

export type AdUnitIds = Partial<Record<AdPlacement, string>>

/**
 * 광고 단위 ID. Play Console/AdMob 콘솔에서 발급한 값을 환경변수로 넣는다.
 * 비어 있으면 Android 쪽 기본 광고 단위를 쓰도록 `adUnitId` 를 넘기지 않는다.
 */
function envAdUnit(placement: AdPlacement): string | undefined {
  const key = `NEXT_PUBLIC_ADMOB_${placement.toUpperCase().replace(/[^A-Z0-9]/g, '_')}`
  const raw = process.env[key]
  const value = raw?.trim()
  return value ? value : undefined
}

export type BannerShowResult = { ok: boolean; native: boolean }

type AdMobBridge = {
  version?: number
  showBanner?: (args: { placement: string; adUnitId?: string }) => Promise<void>
  hideBanner?: () => Promise<void>
  showInterstitial?: (args: {
    placement: string
    adUnitId?: string
  }) => Promise<{ shown: boolean; reason?: string }>
  showRewarded?: (args: {
    placement: string
    adUnitId?: string
  }) => Promise<{
    status: 'rewarded' | 'dismissed' | 'unavailable' | 'failed'
    message?: string
  }>
}

function getBridge(): AdMobBridge | null {
  if (typeof window === 'undefined') return null
  const bridge = (window as Window & { AdMobBridge?: AdMobBridge }).AdMobBridge
  if (!bridge) return null
  return bridge
}

/**
 * 광고 완료 이벤트를 서버(/api/play/ad-event → play_ad_events)에 기록한다.
 * 대시보드(/admin)가 광고 시청 건수를 집계하는 데 쓴다. 최선 노력 — 실패해도 앱에는 영향 없다.
 */
function logPlayAdEvent(placement: AdPlacement, adType: 'rewarded' | 'interstitial', result: string): void {
  try {
    if (typeof fetch !== 'function') return
    void fetch('/api/play/ad-event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ placement, adType, result }),
      keepalive: true,
    }).catch(() => {})
  } catch {
    /* ignore */
  }
}

/** Android 껍데기가 AdMob 다리를 넣었는가. */
export function isAdMobAvailable(): boolean {
  const bridge = getBridge()
  return Boolean(bridge && (bridge.showBanner || bridge.showRewarded))
}

export async function showAdMobBanner(placement: AdPlacement): Promise<BannerShowResult> {
  const bridge = getBridge()
  if (!bridge?.showBanner) return { ok: false, native: false }
  try {
    await bridge.showBanner({ placement, adUnitId: envAdUnit(placement) })
    return { ok: true, native: true }
  } catch (err) {
    console.warn('[admob] showBanner failed', err)
    return { ok: false, native: false }
  }
}

export async function hideAdMobBanner(): Promise<void> {
  const bridge = getBridge()
  if (!bridge?.hideBanner) return
  try {
    await bridge.hideBanner()
  } catch (err) {
    console.warn('[admob] hideBanner failed', err)
  }
}

/* ── 전면 광고 20분 쿨다운 게이트 (Play 스토어 빌드) ─────────────────────────
 * 확정 규칙(2026-12-28):
 *  - 앱을 처음 켠 시각(first_open_at)부터 20분이 지나기 전에는 전면 광고를 띄우지 않는다.
 *  - 20분이 지난 뒤 타로·사주 결과에서 1번 띄우고, 실제로 뜬 시각(last_shown_at)부터
 *    다시 20분이 지나야 다음 노출을 허용한다(타로·사주 합산, 앱을 껐다 켜도 유지).
 *  - last_shown_at 은 브리지가 실제로 `shown === true` 를 돌려준 때에만 기록한다.
 *  - localStorage 를 못 쓰면(SSR·사생활 모드·용량 초과) 모듈 메모리로 대신한다.
 *  - 보상형·배너 광고에는 이 게이트를 적용하지 않는다.
 */
export const INTERSTITIAL_INTERVAL_MS = 20 * 60 * 1000
export const INTERSTITIAL_FIRST_OPEN_KEY = 'dt_play_interstitial_first_open_at'
export const INTERSTITIAL_LAST_SHOWN_KEY = 'dt_play_interstitial_last_shown_at'

/** localStorage 를 쓸 수 없을 때의 대체 저장소(탭이 살아 있는 동안만 유지). */
const interstitialMemory: Record<string, number | null> = {
  [INTERSTITIAL_FIRST_OPEN_KEY]: null,
  [INTERSTITIAL_LAST_SHOWN_KEY]: null,
}

/** 저장된 시각(ms). 없거나 비정상 값(NaN·0 이하)이면 null. */
function readGateTimestamp(key: string): number | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const raw = window.localStorage.getItem(key)
      if (raw !== null) {
        const parsed = Number(raw)
        return Number.isFinite(parsed) && parsed > 0 ? parsed : null
      }
    }
  } catch {
    /* localStorage 접근 불가 → 메모리 값 사용 */
  }
  return interstitialMemory[key] ?? null
}

function writeGateTimestamp(key: string, value: number): void {
  interstitialMemory[key] = value
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, String(value))
    }
  } catch {
    /* 저장 실패해도 메모리 값으로 유지 */
  }
}

/**
 * 앱을 켠 시각을 기록한다(이미 있으면 유지).
 * 저장값이 없거나 시계가 뒤로 가 생긴 미래 값이면 지금 시각으로 다시 기록한다.
 */
export function initInterstitialGate(now: number = Date.now()): number {
  const stored = readGateTimestamp(INTERSTITIAL_FIRST_OPEN_KEY)
  if (stored === null || stored > now) {
    writeGateTimestamp(INTERSTITIAL_FIRST_OPEN_KEY, now)
    return now
  }
  return stored
}

/** 지금 전면 광고를 띄워도 되는가 — 최초 실행 20분 대기 + 마지막 노출 20분 간격. */
export function canShowInterstitial(now: number = Date.now()): boolean {
  const firstOpenAt = initInterstitialGate(now)
  if (now - firstOpenAt < INTERSTITIAL_INTERVAL_MS) return false
  let lastShownAt = readGateTimestamp(INTERSTITIAL_LAST_SHOWN_KEY)
  if (lastShownAt !== null && lastShownAt > now) {
    // 기기 시계가 뒤로 간 경우: 미래 값 때문에 영구 차단되지 않도록 지금 시각으로 맞춘다.
    lastShownAt = now
    writeGateTimestamp(INTERSTITIAL_LAST_SHOWN_KEY, now)
  }
  if (lastShownAt !== null && now - lastShownAt < INTERSTITIAL_INTERVAL_MS) return false
  return true
}

/** 전면 광고가 실제로 표시(shown === true)됐을 때만 호출한다. */
function markInterstitialShown(now: number = Date.now()): void {
  writeGateTimestamp(INTERSTITIAL_LAST_SHOWN_KEY, now)
}

/** 동시 중복 호출 방지 — 브리지 응답을 기다리는 동안 다른 호출을 막는다. */
let interstitialInFlight = false

/** 결과 화면 사이 전면 광고. 실패해도 화면 흐름은 막지 않는다. 20분 공통 쿨다운을 거친다. */
export async function showAdMobInterstitial(placement: AdPlacement): Promise<boolean> {
  if (interstitialInFlight) return false
  const bridge = getBridge()
  if (!bridge?.showInterstitial) return false
  const now = Date.now()
  if (!canShowInterstitial(now)) return false
  interstitialInFlight = true
  try {
    const res = await bridge.showInterstitial({
      placement,
      adUnitId: envAdUnit(placement),
    })
    const shown = Boolean(res?.shown)
    if (shown) {
      // 실제로 뜬 시점을 기록한다. shown=false(호출 실패·미표시)면 기록하지 않는다.
      markInterstitialShown(Date.now())
      logPlayAdEvent(placement, 'interstitial', 'shown')
    }
    return shown
  } catch (err) {
    console.warn('[admob] showInterstitial failed', err)
    return false
  } finally {
    interstitialInFlight = false
  }
}

export type RewardedAdStatus = 'rewarded' | 'dismissed' | 'unavailable' | 'failed'
export type RewardedAdResult = { status: RewardedAdStatus; message?: string }

/**
 * 결과 화면(타로·사주)에서 부르는 전면 광고 진입점.
 * 예전 세션당 자리별 1회 제한은 40분 뒤 2번째 노출까지 영구 차단해 버려서,
 * 이제는 타로·사주가 같은 20분 공통 쿨다운(canShowInterstitial)을 공유한다.
 */
export async function showAdMobInterstitialOnce(placement: AdPlacement): Promise<boolean> {
  if (interstitialInFlight) return false
  if (!canShowInterstitial()) return false
  return showAdMobInterstitial(placement)
}

/** 보상형 광고. 다리가 없으면 `unavailable` — 화면은 미리보기 모달로 대신한다. */
export async function showAdMobRewarded(placement: AdPlacement): Promise<RewardedAdResult> {
  const bridge = getBridge()
  if (!bridge?.showRewarded) return { status: 'unavailable' }
  try {
    const res = await bridge.showRewarded({
      placement,
      adUnitId: envAdUnit(placement),
    })
    const status = res?.status
    if (
      status === 'rewarded' ||
      status === 'dismissed' ||
      status === 'unavailable' ||
      status === 'failed'
    ) {
      if (status !== 'unavailable') logPlayAdEvent(placement, 'rewarded', status)
      return { status, message: res.message }
    }
    logPlayAdEvent(placement, 'rewarded', 'failed')
    return { status: 'failed', message: 'Empty rewarded response' }
  } catch (err) {
    logPlayAdEvent(placement, 'rewarded', 'failed')
    return {
      status: 'failed',
      message: err instanceof Error ? err.message : 'Rewarded ad error',
    }
  }
}

// Play 스토어 빌드에서 이 모듈이 클라이언트에 로드되는 시점(홈 첫 진입의 ad-slot 이
// 이미 import 중)이 곧 앱을 켠 시점이다. 여기서 최초 시각을 바로 기록해 둔다.
if (typeof window !== 'undefined' && IS_PLAYSTORE) {
  initInterstitialGate()
}
