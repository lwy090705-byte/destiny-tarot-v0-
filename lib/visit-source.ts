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
 * 2286 세부 구분 (2026-12-19 추가 — 팝업 경유 vs 직접 진입):
 *  - `2286_popup`  — 8위 앱의 신버전 안내 팝업을 타고 온 방문
 *      · 주소에 `?promo=mainnet100` 이 붙어 들어온 순간(팝업 황금 버튼이 넘기는 표식),
 *        또는 같은 탭 세션에서 그 표식으로 진입한 기록(sessionStorage `mainnet-popup-entry`)이 있을 때.
 *        `MainnetBonusClaimer` 가 +100P 지급 뒤 주소에서 `promo` 를 지우기 때문에, 표식을 본
 *        즉시 세션에 남겨 새로고침·화면 이동 뒤에도 팝업 경유로 유지한다.
 *  - `2286_direct` — 그 밖의 2286 진입 (Pi Browser Directory App 2286 · 주소 직접 입력 등).
 *  기존 `2286` 전체 집계는 그대로 두고, 2286 방문일 때만 세부 값(`detectVisitSourceDetail`)을
 *  함께 기록한다. 2286 이 아닌 방문의 세부 값은 없다(null).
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
/** 2286(정식 메인넷) 방문의 세부 구분 — 팝업 경유 / 직접 진입. */
export type MainnetDetailSource = '2286_popup' | '2286_direct'

export const VISIT_SOURCES: readonly VisitSource[] = ['7161', '2286', 'web'] as const
export const MAINNET_DETAIL_SOURCES: readonly MainnetDetailSource[] = [
  '2286_popup',
  '2286_direct',
] as const

const HOST_7161 = 'destinytarot7161.pinet.com'
const HOST_2286 = 'destinytarot2286.pinet.com'
const PROMO_PARAM = 'promo'
const PROMO_VALUE = 'mainnet100'
const SHELL_SESSION_KEY = 'pinet-shell'
const APPSTUDIO_SHELL_SESSION_KEY = 'appstudio-shell-v1'
/** 같은 탭 세션에서 `?promo=mainnet100`(팝업 경유)으로 들어왔다는 표식. */
const MAINNET_POPUP_SESSION_KEY = 'mainnet-popup-entry'

let cachedSource: VisitSource | null = null
let cachedDetail: MainnetDetailSource | null = null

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

function hasPromoParamNow(): boolean {
  if (typeof window === 'undefined') return false
  try {
    const params = new URLSearchParams(window.location.search || '')
    return params.get(PROMO_PARAM) === PROMO_VALUE
  } catch {
    return false
  }
}

/**
 * 주소에 `?promo=mainnet100` 이 있으면 같은 탭 세션 표식을 남긴다.
 * 한 번 남으면 `MainnetBonusClaimer` 가 주소에서 promo 를 지우거나 다른 화면으로
 * 옮겨도 같은 세션의 2286 방문은 팝업 경유로 판별된다.
 */
function rememberPopupEntryFromUrl(): boolean {
  if (!hasPromoParamNow()) return false
  try {
    window.sessionStorage.setItem(MAINNET_POPUP_SESSION_KEY, '1')
  } catch {
    /* sessionStorage 를 못 써도 URL 의 promo 표식만으로 이번 로드는 판별된다 */
  }
  return true
}

// 브라우저에서 이 모듈이 로드되는 즉시 promo 표식을 세션에 남긴다 —
// `MainnetBonusClaimer` 가 보너스 지급 뒤 주소에서 promo 를 지우기 전에 잡기 위해서다.
const popupEntryOnLoad = rememberPopupEntryFromUrl()

type VisitDetection = { source: VisitSource; detail: MainnetDetailSource | null }

function mainnetDetection(popupEntry: boolean): VisitDetection {
  return { source: '2286', detail: popupEntry ? '2286_popup' : '2286_direct' }
}

function detectNow(): VisitDetection {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return { source: 'web', detail: null }
  }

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

  const promoNow = promo === PROMO_VALUE
  if (promoNow) rememberPopupEntryFromUrl()
  // 팝업 경유 단서: 이번 로드의 promo 표식 · 모듈 로드 시점의 promo 표식 · 같은 탭 세션 표식.
  const popupEntry = promoNow || popupEntryOnLoad || readSessionMarker(MAINNET_POPUP_SESSION_KEY)

  // 1) 정식 메인넷(2286) — 8위 셸 표식보다 먼저 본다.
  if (
    host === HOST_2286 ||
    promoNow ||
    ancestors.includes(HOST_2286) ||
    referrerHost === HOST_2286
  ) {
    return mainnetDetection(popupEntry)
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
    return { source: '7161', detail: null }
  }

  // 3) 7161 이 아닌 Pi Browser 환경 — Directory App 2286 이 www.destiny-tarot.kr 를 직접 연 경우.
  if (
    isPiBrowserEnvironment() ||
    (referrerHost != null && isMinepiHost(referrerHost)) ||
    ancestors.some((h) => isMinepiHost(h))
  ) {
    return mainnetDetection(popupEntry)
  }

  return { source: 'web', detail: null }
}

function detect(): VisitDetection {
  if (!cachedSource) {
    const result = detectNow()
    cachedSource = result.source
    cachedDetail = result.detail
  }
  return { source: cachedSource, detail: cachedDetail }
}

/** 이 문서(페이지 로드)의 유입 출처. 브라우저 밖(SSR)에서는 `web`. */
export function detectVisitSource(): VisitSource {
  return detect().source
}

/**
 * 2286(정식 메인넷) 방문의 세부 구분 — `2286_popup`(팝업 경유) / `2286_direct`(직접 진입).
 * 7161 · web 방문이면 null.
 */
export function detectVisitSourceDetail(
  source: VisitSource = detectVisitSource()
): MainnetDetailSource | null {
  if (source !== '2286') return null
  return detect().detail
}

/** 테스트 전용 — 문서 캐시를 비운다. */
export function __resetVisitSourceCacheForTest(): void {
  cachedSource = null
  cachedDetail = null
}
