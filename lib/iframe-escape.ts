/**
 * 본진이 **다른 화면의 iframe 안**에 떠 있으면 Pi 로그인·결제가 안 된다.
 *
 * 왜인가 (2026-12-13, 8위 앱 셸 v22 실측):
 *  - Pi SDK는 `window.parent.postMessage(..., getHostPlatformURL())`로만 말하고
 *    응답도 그 오리진에서만 받는다. iframe 안 본진의 부모는 PiNet이 아니라
 *    셸(`destinytarot7161.pinet.com`)이라 다리가 끊긴다.
 *  - 본진도 리퍼러가 `*.pinet.com`이면 결제를 스스로 막는다(`lib/pi-payment-client.ts`).
 *  - 2026-12-11 v15에서도 같은 이유로 PiNet iframe 안 본진이 `PI_BROWSER_REQUIRED`로
 *    막혔고 `window.top` 탈출로 풀었다.
 *
 * 그래서 사용자가 Pi 버튼을 누른 **그 제스처 안에서** 최상위 창을 이 주소로 넘긴다.
 * 최상위로 넘어가면 부모가 Pi Browser 호스트가 되어 로그인·결제가 정상 동작한다.
 *
 * 반드시 **await 없이, 클릭 처리의 동기 구간에서** 부를 것(제스처가 살아 있어야
 * 교차 오리진 iframe의 최상위 이동이 허용된다).
 *
 * 최상위 창(일반 방문자)에서는 아무것도 하지 않고 `false`만 돌려준다.
 */
export function escapeToTopIfFramed(): boolean {
  if (typeof window === 'undefined') return false
  try {
    if (window.top === window) return false // 이미 최상위 — 아무것도 하지 않는다
    const url = new URL(window.location.href)
    // 8위 앱 셸 흐름이면 인트로·앱 복귀 표식을 유지한 채 넘긴다.
    if (window.sessionStorage.getItem('appstudio-shell-v1') === '1') {
      if (!url.searchParams.has('from')) url.searchParams.set('from', 'appstudio')
      url.searchParams.set('shell', '1')
      url.searchParams.set('skipIntro', '1')
    }
    window.top?.location.replace(url.toString())
    return true
  } catch {
    return false
  }
}
