'use client'

/**
 * Detect Pi Browser / Pi webview.
 * Regular Chrome/Safari must not auto-trigger Pi auth API traffic.
 *
 * 순서: UA(`PiBrowser`/`PiNetwork`) → `window.Pi` 존재.
 * `window.Pi` 는 Pi SDK 스크립트가 실행되면 생기므로, 일반 웹에 SDK 를 깔면 이 검사가
 * 참이 되어 Pi UI 가 열린다. 그래서 SDK 는 `app/layout.tsx` 의 early 로더에서
 * **Pi Browser UA 일 때만** 받고(일반 브라우저는 `sdk.minepi.com` 요청 0건),
 * 부팅 사전 로딩(`lib/pi-auth-context.tsx`)도 이 함수로만 결정한다.
 */
export function isPiBrowserEnvironment(): boolean {
  if (typeof window === 'undefined') return false

  const ua = navigator.userAgent || ''
  if (/PiBrowser/i.test(ua)) return true
  if (/PiNetwork/i.test(ua)) return true

  // Pi injects window.Pi early in its browser; absence usually means normal browser
  try {
    if (typeof (window as Window & { Pi?: unknown }).Pi !== 'undefined') {
      return true
    }
  } catch {
    /* ignore */
  }

  return false
}
