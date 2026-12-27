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

/** 결과 화면 사이 전면 광고. 실패해도 화면 흐름은 막지 않는다. */
export async function showAdMobInterstitial(placement: AdPlacement): Promise<boolean> {
  const bridge = getBridge()
  if (!bridge?.showInterstitial) return false
  try {
    const res = await bridge.showInterstitial({
      placement,
      adUnitId: envAdUnit(placement),
    })
    const shown = Boolean(res?.shown)
    if (shown) logPlayAdEvent(placement, 'interstitial', 'shown')
    return shown
  } catch (err) {
    console.warn('[admob] showInterstitial failed', err)
    return false
  }
}

export type RewardedAdStatus = 'rewarded' | 'dismissed' | 'unavailable' | 'failed'
export type RewardedAdResult = { status: RewardedAdStatus; message?: string }

/** 한 세션에서 같은 자리의 전면 광고를 한 번만 띄운다(결과 화면 반복 이동 시 성가심 방지). */
const interstitialShownThisSession = new Set<string>()

export async function showAdMobInterstitialOnce(placement: AdPlacement): Promise<boolean> {
  if (interstitialShownThisSession.has(placement)) return false
  interstitialShownThisSession.add(placement)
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
