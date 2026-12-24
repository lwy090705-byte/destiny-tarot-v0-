'use client'

/**
 * 구버전(8위 App Studio) 셸 판정과 `mm9` 안내 팝업 강제 열기.
 *
 * 왜 필요한가 (2026-12-25):
 *  - 8위 앱 셸(`destinytarot7161.pinet.com`)은 이제 본진을 iframe 으로 감싸는 껍데기다.
 *    흐름: `destinytarot7161.pinet.com`(PiNet 래퍼) → `*.vusercontent.net`(v23 초경량 셸)
 *          → `https://www.destiny-tarot.kr/?from=appstudio&shell=1&skipIntro=1`(iframe)
 *    셸이 최상위로 열리면(vusercontent 셸의 location.replace 또는 셸 밖으로 나가는
 *    `escapePiNetShellToMainSite`) 본진이 **최상위 창**에서 `?from=appstudio&shell=1` 로 열린다.
 *  - mm9 팝업은 "정식 메인넷 신버전에서만 열리는 새 기능"으로
 *    `전생 리포트` · `별자리 × 오행` 을 약속한다. 그런데 구버전 셸에서도 팝업만 닫으면
 *    두 기능 화면이 그대로 열렸다. 그래서 구버전 셸에서는 두 기능을 잠그고,
 *    잠긴 카드를 누르면 mm9 팝업을 **다시** 연다(닫음 표식 무시).
 *
 * 절대 잠그면 안 되는 곳 (2026-12-25 기준):
 *  - 정식 메인넷 `destinytarot2286.pinet.com` 래퍼 안 (`?promo=mainnet100` 포함)
 *  - `www.destiny-tarot.kr` 직접 진입, `?promo=mainnet100` 으로 들어온 `+100P` 이동 사용자
 *  - Play Store 웹 `destiny-tarot-playstore.vercel.app` (`.vercel.app` 프리뷰 포함)
 *
 * 판정 순서(visit-source.ts 와 같은 우선순위):
 *  ① 2286 표식(호스트·상위 창·referrer·`?promo=mainnet100`) → false
 *  ② 지금 프레임/주소가 8위 셸 그 자체(7161 pinet · vusercontent · `?from=appstudio` · `?shell=1`) → true
 *  ③ 같은 탭 세션 표식(`pinet-shell` · `appstudio-shell-v1`) → true
 *  단, `+100P` 이동으로 2286 에 들어온 세션(`mainnet-popup-entry`)은 ③보다 먼저 걸러 false.
 *
 * 이 모듈은 청크마다 사본이 생길 수 있으므로(pi-client.ts 주석 참고) 팝업 열기 신호는
 * window 전역(이벤트 + 대기 표식)으로 옮긴다.
 */

/** 8위 App Studio 앱(PiNet) 호스트. */
export const LEGACY_SHELL_HOST_7161 = 'destinytarot7161.pinet.com'
/** 정식 메인넷 PiNet 래퍼 호스트 — 절대 잠그지 않는다. */
const MAINNET_SHELL_HOST_2286 = 'destinytarot2286.pinet.com'

const SHELL_SESSION_KEY = 'pinet-shell'
const APPSTUDIO_SHELL_SESSION_KEY = 'appstudio-shell-v1'
/** 같은 탭에서 `?promo=mainnet100`(mm9 황금 버튼)으로 2286 에 들어왔다는 표식 — visit-source.ts 와 같은 키. */
const MAINNET_POPUP_SESSION_KEY = 'mainnet-popup-entry'
const PROMO_PARAM = 'promo'
const PROMO_VALUE = 'mainnet100'

/** 잠긴 카드를 눌렀을 때 mm9 안내 팝업을 강제로 여는 window 이벤트 이름. */
export const OPEN_MIGRATION_MODAL_EVENT = 'dt:open-migration-modal'
/** 이벤트가 리스너 등록 전에 지나가도 잡도록 window 에 남기는 대기 표식. */
const PENDING_OPEN_KEY = '__dtOpenMigrationModalPending'

function hostnameOf(url: string | null | undefined): string | null {
  if (!url) return null
  try {
    return new URL(url).hostname.toLowerCase() || null
  } catch {
    return null
  }
}

function isPinetHost(host: string): boolean {
  return /(^|\.)pinet\.com$/i.test(host)
}

function isVusercontentHost(host: string): boolean {
  return /(^|\.)vusercontent\.net$/i.test(host)
}

/** Play Store 웹(`destiny-tarot-playstore.vercel.app`)과 Vercel 프리뷰 — 구버전 셸이 아니다. */
function isNeverLockHost(host: string | null | undefined): boolean {
  if (!host) return false
  const h = host.toLowerCase()
  return h.endsWith('.vercel.app')
}

function ancestorHostnames(): string[] {
  if (typeof window === 'undefined') return []
  try {
    const origins = window.location.ancestorOrigins
    if (!origins || typeof origins.length !== 'number') return []
    const hosts: string[] = []
    for (let i = 0; i < origins.length; i += 1) {
      const host = hostnameOf(origins[i])
      if (host) hosts.push(host)
    }
    return hosts
  } catch {
    return []
  }
}

function readSessionMarker(key: string): boolean {
  if (typeof window === 'undefined') return false
  try {
    return window.sessionStorage.getItem(key) === '1'
  } catch {
    return false
  }
}

function hasMainnetPromoNow(): boolean {
  if (typeof window === 'undefined') return false
  try {
    const params = new URLSearchParams(window.location.search || '')
    return params.get(PROMO_PARAM) === PROMO_VALUE
  } catch {
    return false
  }
}

/**
 * 지금 화면이 **구버전 8위 App Studio 셸(`destinytarot7161.pinet.com`) 흐름**인가.
 *
 * - iframe 안(7161 pinet · vusercontent 상위 창/referrer) → true
 * - 최상위 창이라도 `?from=appstudio` · `?app=appstudio` · `?shell=1` → true
 * - 같은 탭에서 셸 표식(`pinet-shell` · `appstudio-shell-v1`)이 남아 있으면 true
 * - 2286 래퍼·`?promo=mainnet100`·+100P 이동 세션·`.vercel.app` 은 언제나 false
 *
 * 값을 캐시하지 않아 매 호출이 지금 상태를 그대로 반영한다(클라이언트 마운트 뒤에만 호출).
 */
export function isLegacyAppStudioShell(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false

  const host = (window.location.hostname || '').toLowerCase()
  if (isNeverLockHost(host)) return false

  const ancestors = ancestorHostnames()
  const referrerHost = hostnameOf(document.referrer)

  // ① 정식 메인넷(2286) 표식 — 8위 셸 표식보다 먼저 본다.
  //    (같은 탭에 남은 셸 sessionStorage 보다 2286 표식이 우선이다.)
  if (
    host === MAINNET_SHELL_HOST_2286 ||
    ancestors.includes(MAINNET_SHELL_HOST_2286) ||
    referrerHost === MAINNET_SHELL_HOST_2286 ||
    ancestors.some(isNeverLockHost) ||
    isNeverLockHost(referrerHost) ||
    hasMainnetPromoNow()
  ) {
    return false
  }

  // ② 지금 프레임/주소가 8위 셸 그 자체 — 7161 pinet 래퍼·vusercontent 셸 안.
  if (
    host === LEGACY_SHELL_HOST_7161 ||
    isPinetHost(host) ||
    isVusercontentHost(host) ||
    ancestors.some((h) => isPinetHost(h) || isVusercontentHost(h)) ||
    (referrerHost != null && (isPinetHost(referrerHost) || isVusercontentHost(referrerHost)))
  ) {
    return true
  }

  // ③ 주소의 셸 쿼리 표식 — 최상위 창으로 넘어온 7161 흐름.
  try {
    const params = new URLSearchParams(window.location.search || '')
    if (
      params.get('from') === 'appstudio' ||
      params.get('app') === 'appstudio' ||
      params.get('shell') === '1'
    ) {
      return true
    }
  } catch {
    /* malformed query — 세션 표식만으로 판정한다 */
  }

  // ④ 같은 탭 세션 표식 — 화면을 옮겨 쿼리가 사라져도 유지된다.
  //    단 `+100P` 이동으로 2286 에 들어온 세션은 셸 표식이 남아 있어도 잠그지 않는다.
  if (readSessionMarker(MAINNET_POPUP_SESSION_KEY)) return false
  return readSessionMarker(SHELL_SESSION_KEY) || readSessionMarker(APPSTUDIO_SHELL_SESSION_KEY)
}

/**
 * mm9(정식 메인넷 이동 안내) 팝업을 강제로 연다 — 사용자가 이미 `✕`/`계속 이용하기`로
 * 닫았어도 다시 뜬다.
 */
export function openMigrationModal(): void {
  if (typeof window === 'undefined') return
  try {
    ;(window as unknown as Record<string, unknown>)[PENDING_OPEN_KEY] = true
  } catch {
    /* ignore */
  }
  try {
    window.dispatchEvent(new Event(OPEN_MIGRATION_MODAL_EVENT))
  } catch {
    /* ignore */
  }
}

/** 대기 중인 강제 열기 표식을 한 번 소비한다(팝업 컴포넌트가 리스너 등록 시·이벤트 수신 시). */
export function consumePendingMigrationModalOpen(): boolean {
  if (typeof window === 'undefined') return false
  const w = window as unknown as Record<string, unknown>
  if (w[PENDING_OPEN_KEY] === true) {
    w[PENDING_OPEN_KEY] = false
    return true
  }
  return false
}
