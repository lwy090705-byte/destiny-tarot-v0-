'use client'

/**
 * Pi Developer Ad Network(`Pi.Ads`) 클라이언트 연동.
 *
 * 공식 스펙(https://pi-apps.github.io/pi-sdk-docs/platform/SdkReference, 2026-12-17 확인)
 *  - 지원 여부: `Pi.nativeFeaturesList()` 배열에 `'ad_network'` 가 있어야 한다.
 *    (없으면 구버전 Pi Browser 기준이며 `ADS_NOT_SUPPORTED` 가 온다.)
 *  - 노출 순서: `Pi.Ads.isAdReady(type)` → `{ type, ready }`(빌드에 따라 boolean)
 *    → false 면 `Pi.Ads.requestAd(type)` → `{ result: 'AD_LOADED' }`
 *    → `Pi.Ads.showAd(type)` → `{ result, adId? }`
 *  - rewarded 는 `result === 'AD_REWARDED'` 일 때만 보상 대상(광고를 끝까지 봤다는 뜻).
 *    승인된 앱에서는 `adId` 가 함께 오고, 미승인·테스트 앱에서는 `adId` 가 없다.
 *
 * 이 앱의 원칙
 *  - **일반 웹 브라우저에서는 아무것도 하지 않는다.** Pi 런타임(UA `PiBrowser|PiNetwork`
 *    또는 `window.Pi` 존재)이 아니면 `sdk.minepi.com` 요청도 내지 않고 곧바로 포기한다.
 *  - **광고 때문에 기존 기능이 막히지 않는다.** 미지원·미준비·거절·오류·시간초과는 모두
 *    `{ shown:false }` 로 돌아오고, 호출부는 기존 흐름(보너스 룰렛·뽑기)을 그대로 진행한다.
 *  - 절대 throw 하지 않는다(전부 try/catch + 시간 제한).
 */

export type PiAdType = 'rewarded' | 'interstitial'

export type PiAdsSupport =
  | { supported: true; code: 'AD_NETWORK' }
  | {
      supported: false
      code:
        | 'NOT_PI_RUNTIME'
        | 'SDK_TIMEOUT'
        | 'NO_SDK'
        | 'SDK_WITHOUT_ADS'
        | 'FEATURE_LIST_FAILED'
        | 'AD_NETWORK_UNSUPPORTED'
    }

export type PiAdResult = {
  /** 광고가 실제로 화면에 떴는가. */
  shown: boolean
  /** rewarded 광고를 끝까지 봤는가(`AD_REWARDED`). */
  rewarded: boolean
  /** 승인된 Ad Network 앱에서만 온다(서버 검증용). */
  adId?: string
  /** 마지막 결과 코드 — `AD_REWARDED` / `AD_CLOSED` / `NOT_PI_RUNTIME` 등. */
  code: string
}

/** 진단용 — 마지막 시도 결과를 window 에 남긴다(실기기·Playwright 확인용). */
export type PiAdsDiagnostics = {
  support?: PiAdsSupport
  last?: PiAdResult & { type: PiAdType }
}

const FEATURE_TIMEOUT_MS = 5_000
const SDK_TIMEOUT_MS = 6_000
const READY_TIMEOUT_MS = 4_000
const REQUEST_TIMEOUT_MS = 15_000
/** rewarded 광고는 30초 안팎이라 여유를 크게 둔다(광고를 중간에 끊지 않는다). */
const SHOW_TIMEOUT_MS = 90_000

/** Pi 런타임인가 — 여기서 false 면 SDK 로딩 시도조차 하지 않는다. */
export function isPiRuntime(): boolean {
  if (typeof window === 'undefined') return false
  try {
    const ua = navigator.userAgent || ''
    if (/PiBrowser|PiNetwork/i.test(ua)) return true
    return typeof window.Pi !== 'undefined'
  } catch {
    return false
  }
}

function diagnostics(): PiAdsDiagnostics | null {
  if (typeof window === 'undefined') return null
  const w = window as Window & { __destinyPiAds?: PiAdsDiagnostics }
  if (!w.__destinyPiAds) w.__destinyPiAds = {}
  return w.__destinyPiAds
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T | null> {
  return new Promise((resolve) => {
    let settled = false
    const timer = window.setTimeout(() => {
      if (settled) return
      settled = true
      resolve(null)
    }, ms)
    Promise.resolve(promise)
      .then((value) => {
        if (settled) return
        settled = true
        window.clearTimeout(timer)
        resolve(value)
      })
      .catch(() => {
        if (settled) return
        settled = true
        window.clearTimeout(timer)
        resolve(null)
      })
  })
}

let supportPromise: Promise<PiAdsSupport> | null = null

async function probeSupport(): Promise<PiAdsSupport> {
  if (!isPiRuntime()) return { supported: false, code: 'NOT_PI_RUNTIME' }

  // `Pi.init` 은 pi-client 한 곳에서만 부른다(결제·인증과 같은 초기화 상태를 공유).
  let Pi: PiSDK | undefined
  try {
    const { ensurePiInitialized } = await import('@/lib/pi-client')
    const ready = await withTimeout(ensurePiInitialized(), SDK_TIMEOUT_MS)
    if (!ready) return { supported: false, code: 'SDK_TIMEOUT' }
    Pi = ready
  } catch {
    return { supported: false, code: 'NO_SDK' }
  }

  if (!Pi) return { supported: false, code: 'NO_SDK' }
  if (typeof Pi.nativeFeaturesList !== 'function' || !Pi.Ads) {
    return { supported: false, code: 'SDK_WITHOUT_ADS' }
  }

  const features = await withTimeout(
    (async () => {
      try {
        return await Pi!.nativeFeaturesList!()
      } catch {
        return null
      }
    })(),
    FEATURE_TIMEOUT_MS
  )

  if (!features) return { supported: false, code: 'FEATURE_LIST_FAILED' }
  if (!Array.isArray(features) || !features.includes('ad_network')) {
    return { supported: false, code: 'AD_NETWORK_UNSUPPORTED' }
  }

  return { supported: true, code: 'AD_NETWORK' }
}

/** Pi Ads 지원 여부(문서당 한 번만 조회하고 캐시). */
export function getPiAdsSupport(): Promise<PiAdsSupport> {
  if (!supportPromise) {
    supportPromise = probeSupport().catch(() => ({ supported: false, code: 'NO_SDK' }) as PiAdsSupport)
    void supportPromise.then((support) => {
      const store = diagnostics()
      if (store) store.support = support
    })
  }
  return supportPromise
}

/**
 * 광고 한 편을 띄운다. 어떤 경우에도 throw 하지 않는다.
 * rewarded 는 `rewarded === true` 일 때만 보상한다(그 외에는 기존 동작 유지).
 */
export async function showPiAd(type: PiAdType): Promise<PiAdResult> {
  const finish = (result: PiAdResult): PiAdResult => {
    const store = diagnostics()
    if (store) store.last = { ...result, type }
    return result
  }

  if (typeof window === 'undefined' || !isPiRuntime()) {
    return finish({ shown: false, rewarded: false, code: 'NOT_PI_RUNTIME' })
  }

  try {
    const support = await getPiAdsSupport()
    if (!support.supported) {
      return finish({ shown: false, rewarded: false, code: support.code })
    }

    const Ads = window.Pi?.Ads
    if (!Ads) return finish({ shown: false, rewarded: false, code: 'SDK_WITHOUT_ADS' })

    // 1) 준비된 광고가 있는가.
    let ready = false
    const readyResponse = await withTimeout(
      (async () => {
        try {
          return await Ads.isAdReady(type)
        } catch {
          return null
        }
      })(),
      READY_TIMEOUT_MS
    )
    if (typeof readyResponse === 'boolean') ready = readyResponse
    else if (readyResponse && typeof readyResponse === 'object') ready = Boolean(readyResponse.ready)

    // 2) 없으면 한 번 요청해서 채운다.
    if (!ready) {
      const requestResponse = await withTimeout(
        (async () => {
          try {
            return await Ads.requestAd(type)
          } catch {
            return null
          }
        })(),
        REQUEST_TIMEOUT_MS
      )
      const requestCode =
        typeof requestResponse === 'string' ? requestResponse : requestResponse?.result
      ready = requestCode === 'AD_LOADED'
      if (!ready) {
        return finish({ shown: false, rewarded: false, code: requestCode || 'AD_NOT_READY' })
      }
    }

    // 3) 노출.
    const showResponse = await withTimeout(
      (async () => {
        try {
          return await Ads.showAd(type)
        } catch (error) {
          return { type, result: 'SHOW_REJECTED', adId: undefined, _error: String(error) } as PiAdsShowResponse
        }
      })(),
      SHOW_TIMEOUT_MS
    )

    if (!showResponse) return finish({ shown: true, rewarded: false, code: 'SHOW_TIMEOUT' })

    const code = showResponse.result || 'UNKNOWN'
    const shown =
      code !== 'AD_DISPLAY_ERROR' &&
      code !== 'AD_NETWORK_ERROR' &&
      code !== 'ADS_NOT_SUPPORTED' &&
      code !== 'AD_NOT_AVAILABLE' &&
      code !== 'SHOW_REJECTED'

    return finish({
      shown,
      rewarded: type === 'rewarded' && code === 'AD_REWARDED',
      adId: showResponse.adId,
      code,
    })
  } catch {
    return finish({ shown: false, rewarded: false, code: 'ERROR' })
  }
}

/** 보상형 광고(끝까지 보면 `rewarded: true`). */
export function showPiRewardedAd(): Promise<PiAdResult> {
  return showPiAd('rewarded')
}

/** 전면형 광고(보상 없음, 실패해도 흐름을 막지 않는다). */
export function showPiInterstitialAd(): Promise<PiAdResult> {
  return showPiAd('interstitial')
}

declare global {
  interface Window {
    __destinyPiAds?: PiAdsDiagnostics
  }
}
