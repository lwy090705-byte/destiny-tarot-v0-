'use client'

import { useEffect } from 'react'
import { appStudioReturnUrl, isShellEntry, readAppStudioNick } from '@/lib/appstudio-bridge'
import { IS_PLAYSTORE } from '@/lib/platform'

/**
 * 8위 앱에서 넘어온 결제 화면의 **시스템 뒤로가기**를 앱 복귀로 바꾼다.
 *
 * 왜: PiNet 래퍼(`destinytarot7161.pinet.com`) 문서는 Pi Browser 뒤로가기로
 * 히스토리에 복원되면 흰 화면만 남는다(2026-12-11 제보). 화면 안의 `←`는
 * 앱 주소로 새로 이동하지만, 폰의 뒤로가기 버튼은 그 문서를 그대로 되살린다.
 *
 * 방법: 화면에 들어올 때 같은 주소의 히스토리 항목을 하나 쌓아 둔다. 그러면
 * 뒤로가기가 **문서를 떠나지 않고**(같은 문서 popstate) 도착하므로, 그때 앱
 * 주소로 `location.replace()` 한다. 앱은 매번 새로 뜨므로 흰 화면이 남지 않는다.
 *
 * `?from=appstudio`로 들어온 결제 화면에서만 동작한다.
 */
export function AppStudioBackGuard() {
  useEffect(() => {
    if (IS_PLAYSTORE || typeof window === 'undefined') return
    const params = new URLSearchParams(window.location.search)
    const fromApp = params.get('from') === 'appstudio' || params.get('app') === 'appstudio'
    if (!fromApp) return
    // 셸 앱(v21)에서는 본진이 곧 앱이다. 뒤로가기를 앱 주소로 바꾸면 같은 화면을
    // 다시 여는 꼬리표가 되므로 가드를 걸지 않고 브라우저 기본 동작에 맡긴다.
    if (isShellEntry()) return

    const nick = readAppStudioNick()
    const here = window.location.href

    try {
      window.history.pushState({ appstudioGuard: true }, '', here)
    } catch {
      return
    }

    let redirecting = false
    const onPopState = () => {
      if (redirecting) return
      redirecting = true
      window.location.replace(appStudioReturnUrl({ nick }))
    }

    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  return null
}
