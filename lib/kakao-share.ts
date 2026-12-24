/**
 * 카카오톡 공유 — 카카오디벨로퍼스 JavaScript SDK (Kakao.Share.sendDefault)
 *
 * - 공개 JavaScript 키(도메인 잠금)만 쓴다: NEXT_PUBLIC_KAKAO_JS_KEY (trim).
 *   REST API 키·네이티브 앱 키·어드민 키·클라이언트 시크릿은 절대 쓰지 않는다.
 * - SDK 스크립트는 첫 화면(전역 layout)이 아니라 /share 화면이 마운트될 때
 *   지연 로드(preloadKakaoSdk)해서 초기 번들·광고 스크립트에 영향이 없게 한다.
 *   사용자가 '카카오톡' 버튼을 누르는 시점에는 이미 window.Kakao 가 초기화되어
 *   있어 sendDefault 가 클릭 제스처 안에서 동기 호출된다(Android WebView 의
 *   kakaotalk:// / intent:// 핸드오프가 제스처를 잃지 않도록).
 * - 공식 SDK: https://t1.kakaocdn.net/kakao_js_sdk/2.8.5/kakao.min.js
 *   (2026-11-11 배포 최신, SRI 해시는 카카오 문서 'JavaScript > 다운로드' 2.8.5 값과 일치 확인)
 */
import { SHARE_CANONICAL_ORIGIN, isPinetShareHost } from './referral-invite'

export const KAKAO_JS_SDK_VERSION = '2.8.5'
export const KAKAO_JS_SDK_URL = `https://t1.kakaocdn.net/kakao_js_sdk/${KAKAO_JS_SDK_VERSION}/kakao.min.js`
export const KAKAO_JS_SDK_INTEGRITY =
  'sha384-v6JKY3z4FUkWq21oZDHZe74YvuPk/WUrVLrDHTBojHXClOSa3iXy7sCXPY1jkFbj'

export const KAKAO_SHARE_OG_IMAGE_PATH = '/og-share-wizard.jpg'

export type KakaoSharePayload = {
  title: string
  description: string
  imageUrl: string
  linkUrl: string
  buttonTitle: string
}

type KakaoSdk = {
  init?: (key: string) => void
  isInitialized?: () => boolean
  Share?: {
    sendDefault?: (settings: Record<string, unknown>) => void
  }
}

function getKakaoWindow(): (Window & { Kakao?: KakaoSdk }) | null {
  if (typeof window === 'undefined') return null
  return window as Window & { Kakao?: KakaoSdk }
}

/** 공개 JavaScript 키(빌드 시 인라인되는 NEXT_PUBLIC_* 값). 비어 있으면 SDK 를 쓰지 않는다. */
export function getKakaoJsKey(): string {
  const raw = typeof process !== 'undefined' ? process.env.NEXT_PUBLIC_KAKAO_JS_KEY : ''
  return (raw ?? '').trim()
}

export function isKakaoShareConfigured(): boolean {
  return getKakaoJsKey().length > 0
}

/** Pi Browser 웹뷰인가 — intent://·kakaotalk:// 핸드오프가 조용히 멈추는 환경. */
export function isPiBrowserUserAgent(): boolean {
  if (typeof navigator === 'undefined') return false
  const ua = navigator.userAgent || ''
  return /PiBrowser|Pi\s*Browser|minepi/i.test(ua)
}

/** 모바일 기기(Android/iOS)인가. */
export function isMobileUserAgent(): boolean {
  if (typeof navigator === 'undefined') return false
  const ua = navigator.userAgent || ''
  return /Android|iPhone|iPad|iPod|Mobile/i.test(ua)
}

/**
 * 카카오톡 앱 핸드오프가 실제로 일어났는지(timeoutMs 안에 페이지가 숨거나 포커스를 잃음) 관찰한다.
 * 페이지가 계속 보이고 포커스를 유지하면 false. 리스너·타이머는 항상 정리한다.
 */
export function watchAppLaunch(timeoutMs = 1200): Promise<boolean> {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return Promise.resolve(false)
  }
  return new Promise<boolean>((resolve) => {
    let settled = false
    let timer = 0
    const cleanup = () => {
      window.removeEventListener('pagehide', onHide)
      window.removeEventListener('blur', onHide)
      document.removeEventListener('visibilitychange', onVisibility)
      window.clearTimeout(timer)
    }
    const settle = (launched: boolean) => {
      if (settled) return
      settled = true
      cleanup()
      resolve(launched)
    }
    const onHide = () => settle(true)
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') settle(true)
    }
    window.addEventListener('pagehide', onHide)
    window.addEventListener('blur', onHide)
    document.addEventListener('visibilitychange', onVisibility)
    timer = window.setTimeout(() => {
      settle(document.visibilityState === 'hidden')
    }, timeoutMs)
  })
}

/**
 * 공유 카드 이미지의 절대 URL.
 * 본진·Play 스토어 빌드는 지금 origin, PiNet 래퍼(*.pinet.com) 안에서는
 * 미리보기가 덮어써지지 않는 본진 주소를 쓴다.
 */
export function getKakaoShareImageUrl(): string {
  if (typeof window === 'undefined') return `${SHARE_CANONICAL_ORIGIN}${KAKAO_SHARE_OG_IMAGE_PATH}`
  const { hostname, origin } = window.location
  const base = isPinetShareHost(hostname) ? SHARE_CANONICAL_ORIGIN : origin
  return `${base.replace(/\/$/, '')}${KAKAO_SHARE_OG_IMAGE_PATH}`
}

let sdkPromise: Promise<boolean> | null = null

function initializeKakao(sdk: KakaoSdk, key: string): boolean {
  try {
    if (typeof sdk.init === 'function' && !sdk.isInitialized?.()) {
      sdk.init(key)
    }
    return Boolean(sdk.Share && typeof sdk.Share.sendDefault === 'function' && sdk.isInitialized?.())
  } catch {
    return false
  }
}

/** SDK 스크립트를 한 번만 불러오고 Kakao.init 까지 끝낸다. 성공 여부를 돌려준다. */
function ensureKakaoSdk(): Promise<boolean> {
  const key = getKakaoJsKey()
  if (!key) return Promise.resolve(false)
  if (typeof document === 'undefined') return Promise.resolve(false)

  const win = getKakaoWindow()
  if (!win) return Promise.resolve(false)

  if (win.Kakao && initializeKakao(win.Kakao, key)) return Promise.resolve(true)
  if (sdkPromise) return sdkPromise

  const promise = new Promise<boolean>((resolve) => {
    const finish = () => {
      const sdk = getKakaoWindow()?.Kakao
      resolve(sdk ? initializeKakao(sdk, key) : false)
    }

    const existing = document.querySelector<HTMLScriptElement>('script[data-kakao-js-sdk="true"]')
    if (existing) {
      if (existing.dataset.loaded === 'true' || getKakaoWindow()?.Kakao) {
        finish()
        return
      }
      existing.addEventListener('load', finish, { once: true })
      existing.addEventListener('error', () => resolve(false), { once: true })
      return
    }

    const script = document.createElement('script')
    script.src = KAKAO_JS_SDK_URL
    script.async = true
    script.integrity = KAKAO_JS_SDK_INTEGRITY
    script.crossOrigin = 'anonymous'
    script.dataset.kakaoJsSdk = 'true'
    script.addEventListener('load', () => {
      script.dataset.loaded = 'true'
      finish()
    })
    script.addEventListener('error', () => {
      // 실패한 스크립트 태그는 남기지 않는다(다음 호출이 이 태그를 다시 기다리며 멈추지 않도록).
      script.remove()
      resolve(false)
    })
    document.head.appendChild(script)
  })
  sdkPromise = promise
  // 일시적 CDN·네트워크 실패로 false 가 되면 캐시를 비워 다음 클릭에서 다시 시도할 수 있게 한다.
  void promise.then((ok) => {
    if (!ok && sdkPromise === promise) sdkPromise = null
  })

  return promise
}

/** /share 마운트 시 호출 — 탭하기 전에 SDK 를 미리 불러와 초기화해 둔다. */
export function preloadKakaoSdk(): void {
  if (!isKakaoShareConfigured()) return
  void ensureKakaoSdk()
}

/** SDK 가 로드·초기화되어 있고 Share.sendDefault 를 바로 부를 수 있는가. */
export function isKakaoShareReady(): boolean {
  const win = getKakaoWindow()
  if (!win?.Kakao) return false
  try {
    return Boolean(
      win.Kakao.Share &&
        typeof win.Kakao.Share.sendDefault === 'function' &&
        win.Kakao.isInitialized?.()
    )
  } catch {
    return false
  }
}

function buildFeedSettings(payload: KakaoSharePayload): Record<string, unknown> {
  const link = { mobileWebUrl: payload.linkUrl, webUrl: payload.linkUrl }
  return {
    objectType: 'feed',
    content: {
      title: payload.title,
      description: payload.description,
      imageUrl: payload.imageUrl,
      link,
    },
    buttons: [{ title: payload.buttonTitle, link }],
    // 카카오톡 미설치 시 설치 페이지로 안내 (공식 기본 템플릿 옵션, 기본값 false)
    installTalk: true,
  }
}

function dispatchKakaoShare(payload: KakaoSharePayload): 'kakao' | 'fallback' {
  const win = getKakaoWindow()
  const shareModule = win?.Kakao?.Share
  const send = shareModule?.sendDefault
  if (typeof send !== 'function') return 'fallback'
  try {
    send.call(shareModule, buildFeedSettings(payload))
    return 'kakao'
  } catch {
    return 'fallback'
  }
}

/**
 * 카카오톡 공유 실행.
 * - SDK 가 준비돼 있으면 첫 await 전에 동기로 sendDefault 를 호출한다(제스처 유지).
 * - 아직 로딩 중이면 로드를 기다린 뒤 호출한다.
 * - 키 없음·SDK 차단·오류면 'fallback' — 호출한 화면이 navigator.share → 링크 복사로 이어 간다.
 */
export async function shareViaKakao(payload: KakaoSharePayload): Promise<'kakao' | 'fallback'> {
  if (isKakaoShareReady()) {
    return dispatchKakaoShare(payload)
  }
  const ready = await ensureKakaoSdk()
  if (!ready) return 'fallback'
  return dispatchKakaoShare(payload)
}
