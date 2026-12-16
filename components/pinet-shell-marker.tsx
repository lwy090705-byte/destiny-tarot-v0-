'use client'

import { useEffect } from 'react'
import { isPiNetShellPage } from '@/lib/pi-client'

/**
 * 8위 App Studio 셸(`*.pinet.com`) iframe 안에서 **첫 화면이 뜨는 순간** 그 사실을
 * sessionStorage(`pinet-shell`)에 남긴다.
 *
 * 왜 필요한가 (2026-12-17): 셸 iframe 안에서 사용자가 홈 → `/support` 등으로 이동하면
 * `document.referrer` 가 `www.destiny-tarot.kr`(자기 자신)나 빈 값으로 바뀐다.
 * `location.ancestorOrigins` 가 없는 엔진(iOS WKWebView 계열)에서는 그때 셸 판정이
 * false 가 되어 결제가 셸 안에서 시도되고 `PI_AUTH_FAILED [step=auth 45.0s]` 로 끝난다.
 * 판정 단서를 첫 화면에서 미리 남겨 두면, 이후 화면에서는 표식만으로 셸임을 안다.
 *
 * 화면에는 아무것도 그리지 않고, 클라이언트 마운트 뒤에만 동작한다(SSR 영향 없음).
 */
export function PinetShellMarker() {
  useEffect(() => {
    // isPiNetShellPage() 가 참일 때 내부에서 sessionStorage 표식을 남긴다.
    void isPiNetShellPage()
  }, [])

  return null
}
