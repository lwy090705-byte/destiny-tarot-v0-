/**
 * 방문 유입 출처 분류 — `7161`(8위 App Studio 앱) / `2286`(정식 메인넷) / `web`(일반 웹).
 *
 * 같은 본진(`www.destiny-tarot.kr`)이 세 가지 경로로 열리므로, 방문 기록에 어느 경로로
 * 들어왔는지를 함께 남겨야 마스터 화면에서 유입 비중과 8위 → 신버전 전환율을 볼 수 있다.
 *
 * 판별 근거 (2026-12-17~18 실측 구조 기준):
 *  - `2286` — 정식 메인넷 PiNet 래퍼 `destinytarot2286.pinet.com`
 *      · 상위 창(ancestorOrigins) 또는 `document.referrer` 가 `destinytarot2286.pinet.com`
 *      · 주소의 `?promo=mainnet100` (8위 안내 팝업의 황금 버튼이 넘기는 표식)
 *      · 현재 호스트 자체가 `destinytarot2286.pinet.com`
 *      · 7161 표식이 아닌데 Pi Browser 환경(`isPiBrowserEnvironment()` — `PiBrowser`/`PiNetwork` UA
 *        또는 `window.Pi`) 이거나 `document.referrer`/상위 창이 `minepi.com`
 *        (Pi Browser 안에서 Directory App 2286 이 `www.destiny-tarot.kr` 를 직접 연다)
 *  - `7161` — 8위 App Studio 앱 셸
 *      · 상위 창 또는 `document.referrer` 가 `*.pinet.com`(2286 제외) 이거나 `*.vusercontent.net`
 *      · 현재 호스트가 `destinytarot7161.pinet.com` / `*.vusercontent.net`
 *      · 주소의 `?from=appstudio` · `?app=appstudio` · `?shell=1`
 *        (셸에서 본진 최상위 창으로 넘어올 때 붙는다)
 *      · 같은 탭의 sessionStorage 표식 `pinet-shell` · `appstudio-shell-v1`
 *        (셸 안에서 화면을 옮겨 쿼리·referrer 단서가 사라져도 유지)
 *  - 그 밖은 전부 `web`.
 *
 * 우선순위: `2286` 표식 → `7161` → Pi Browser 환경이면 `2286` → `web`.
 * 7161 셸에서 2286 으로 넘어가는 같은 탭 이동은 sessionStorage 에 `pinet-shell` 이 남아 있을 수
 * 있으므로 2286 표식을 먼저 보고, 7161 셸도 Pi Browser 안이므로 7161 판별을 Pi Browser 환경
 * 판별보다 먼저 한다.
 *
 * 한 문서(페이지 로드) 안에서는 처음 판별한 값을 유지한다 — `promo` 표식은
 * `MainnetBonusClaimer` 가 보너스 지급 뒤 주소에서 지우기 때문이다.
 */

import { isPiBrowserEnvironment } from '@/lib/pi-browser'

export type VisitSource = '7161' | '2286' | 'web'

export const VISIT_SOURCES: readonly VisitSource[] = ['7161', '2286', 'web'] as const

const HOST_7161 = 'destinytarot7161.pinet.com'
const HOST_2286 = 'destinytarot2286.pinet.com'
const PROMO_PARAM = 'promo'
const PROMO_VALUE = 'mainnet100'
const SHELL_SESSION_KEY = 'pinet-shell'
const APPSTUDIO_SHELL_SESSION_KEY = 'appstudio-shell-v1'

let cachedSource: VisitSource | null = null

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

function isMinepiHost(host: string): boolean {
  return /(^|\.)minepi\.com$/i.test(host)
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

function detectNow(): VisitSource {
  if (typeof window === 'undefined' || typeof document === 'undefined') return 'web'

  const host = (window.location.hostname || '').toLowerCase()
  const referrerHost = hostnameOf(document.referrer)
  const ancestors = ancestorHostnames()

  let promo: string | null = null
  let from: string | null = null
  let app: string | null = null
  let shell: string | null = null
  try {
    const params = new URLSearchParams(window.location.search || '')
    promo = params.get(PROMO_PARAM)
    from = params.get('from')
    app = params.get('app')
    shell = params.get('shell')
  } catch {
    /* 잘못된 쿼리 — 다른 단서로만 판별한다 */
  }

  // 1) 정식 메인넷(2286) — 8위 셸 표식보다 먼저 본다.
  if (
    host === HOST_2286 ||
    promo === PROMO_VALUE ||
    ancestors.includes(HOST_2286) ||
    referrerHost === HOST_2286
  ) {
    return '2286'
  }

  // 2) 8위 App Studio 앱(7161)
  if (
    host === HOST_7161 ||
    from === 'appstudio' ||
    app === 'appstudio' ||
    shell === '1' ||
    isPinetHost(host) ||
    isVusercontentHost(host) ||
    ancestors.some((h) => isPinetHost(h) || isVusercontentHost(h)) ||
    (referrerHost != null && (isPinetHost(referrerHost) || isVusercontentHost(referrerHost))) ||
    readSessionMarker(SHELL_SESSION_KEY) ||
    readSessionMarker(APPSTUDIO_SHELL_SESSION_KEY)
  ) {
    return '7161'
  }

  // 3) 7161 이 아닌 Pi Browser 환경 — Directory App 2286 이 www.destiny-tarot.kr 를 직접 연 경우.
  if (
    isPiBrowserEnvironment() ||
    (referrerHost != null && isMinepiHost(referrerHost)) ||
    ancestors.some((h) => isMinepiHost(h))
  ) {
    return '2286'
  }

  return 'web'
}

/** 이 문서(페이지 로드)의 유입 출처. 브라우저 밖(SSR)에서는 `web`. */
export function detectVisitSource(): VisitSource {
  if (cachedSource) return cachedSource
  cachedSource = detectNow()
  return cachedSource
}

/** 테스트 전용 — 문서 캐시를 비운다. */
export function __resetVisitSourceCacheForTest(): void {
  cachedSource = null
}
