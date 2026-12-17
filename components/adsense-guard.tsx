'use client'

import { useEffect } from 'react'
import { isPiBrowserEnvironment } from '@/lib/pi-browser'
import { isPiNetShellPage } from '@/lib/pi-client'

/**
 * 애드센스 최종 잠금장치.
 *
 * `app/layout.tsx` 의 파스 시점 로더(`lib/adsense-policy.ts`)가 1차로 막지만,
 * Pi Browser 는 **문서가 뜬 뒤에** `window.Pi` 와 Pi 브릿지가 생기고, 8위 셸은
 * 화면을 옮기면 `document.referrer` 가 비는 등 1차 판정이 흔들릴 수 있다.
 * 그래서 마운트 직후 한 번, 1.5초 뒤 한 번 더 같은 규칙으로 확인한다.
 *
 * - Pi 환경으로 판정되면 `pagead2` 스크립트를 즉시 제거하고 `window.adsbygoogle`
 *   을 no-op 으로 바꾼다(이미 붙은 태그가 남아 광고를 더 부르지 못하게).
 * - 일반 웹이면 아무것도 하지 않는다 — 스크립트가 (예: 확장 프로그램이 지운 경우)
 *   없을 때만 다시 붙인다.
 */
export function AdsenseGuard() {
  useEffect(() => {
    const enforce = () => {
      const api = typeof window === 'undefined' ? undefined : window.__destinyAdsense
      let piRuntime = false
      try {
        piRuntime = isPiBrowserEnvironment() || isPiNetShellPage()
      } catch {
        piRuntime = false
      }

      if (!api) {
        // 인라인 로더가 실행되지 못한 환경(아주 오래된 브라우저·정책 차단).
        if (piRuntime) {
          document
            .querySelectorAll('script[src*="pagead2.googlesyndication.com"]')
            .forEach((node) => node.parentNode?.removeChild(node))
          return
        }
        if (document.querySelector('script[src*="pagead2.googlesyndication.com"]')) return
        const script = document.createElement('script')
        script.async = true
        script.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-3800755907918334'
        script.crossOrigin = 'anonymous'
        script.setAttribute('data-adsense', '1')
        document.head.appendChild(script)
        return
      }

      if (piRuntime) {
        api.block(isPiBrowserEnvironment() ? 'pi-browser' : 'pinet-shell')
        return
      }

      api.apply()
    }

    enforce()
    const timer = window.setTimeout(enforce, 1500)
    return () => window.clearTimeout(timer)
  }, [])

  return null
}
