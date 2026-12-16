/**
 * App Studio(8위 앱) ↔ 본진 왕복 다리.
 *
 * 왜 필요한가 (2026-12-11, v16):
 *  - 8위 앱(`destinytarot7161.pinet.com`)은 PiNet 래퍼 `<iframe>` 안에서 돈다.
 *    결제는 최상위 창(`www.destiny-tarot.kr`)에서 해야 Pi 지갑이 열리므로,
 *    앱 → 본진으로 **최상위 창 이동**을 한다(v15).
 *  - 그런데 결제 후 브라우저 뒤로가기로 돌아가면 PiNet 래퍼가 토큰 없이 복원되어
 *    **흰 화면**만 남는다. 그래서 본진의 `←` 버튼과 결제 완료 화면은
 *    `history.back()` 대신 **앱 주소로 새로 이동**한다.
 *  - 앱으로 돌아갈 때 `nick`(본진이 결제를 적립한 프로필 닉네임)을 실어 보내면,
 *    앱이 그 닉네임의 **실제 보유 포인트**를 바로 다시 읽어 상단 `0P`를 갱신한다.
 *
 * 파라미터 주의:
 *  - PiNet 래퍼는 넘겨받은 쿼리를 iframe src로 그대로 넘기지만 일부 이름은 걸러낸다
 *    (2026-12-11 실측: `paid`·`p`·`returned`·`from`은 iframe 주소에서 사라지고
 *     `nick`·`pid`는 그대로 전달된다). 그래서 앱은 **`nick`이 실려 왔다는 것 자체**를
 *    복귀 신호로 본다(v17). 여기서는 예전 버전 앱과의 호환을 위해 `p`·`paid`도 함께 보낸다.
 */

/** 8위 App Studio 앱(PiNet) 주소. */
export const APPSTUDIO_APP_URL = 'https://destinytarot7161.pinet.com/'

const APPSTUDIO_FROM = 'appstudio'

function searchFrom(search?: string): URLSearchParams {
  if (search != null) {
    try {
      return new URLSearchParams(search)
    } catch {
      return new URLSearchParams()
    }
  }
  if (typeof window === 'undefined') return new URLSearchParams()
  try {
    return new URLSearchParams(window.location.search)
  } catch {
    return new URLSearchParams()
  }
}

/** 이 화면이 8위 앱에서 넘어온 흐름인가 (`?from=appstudio`). */
export function isAppStudioEntry(search?: string): boolean {
  const params = searchFrom(search)
  return params.get('from') === APPSTUDIO_FROM || params.get('app') === APPSTUDIO_FROM
}

/**
 * 8위 앱이 **초경량 셸**(v21)인가 — `?shell=1`.
 *
 * 2026-12-13: 8위 앱은 본진을 여는 껍데기만 남겼다. 그 상태에서는 본진이 곧 앱이라서
 * 결제 후 '앱으로 돌아가기'가 앱 주소(`destinytarot7161.pinet.com`)로 가면 방금 보던
 * 화면을 다시 여는 꼬리표가 된다(셸 → 본진 → 셸 → 본진). 그래서 셸 흐름에서는 앱 복귀를
 * **본진 홈**으로 바꾼다.
 *
 * 표식은 처음 주소의 쿼리로 들어오고, 화면 이동(client navigation) 때 쿼리가 사라질 수
 * 있으므로 sessionStorage에도 남겨 둔다(같은 탭에서 이어지는 흐름만 해당).
 */
export const SHELL_ENTRY_FLAG = 'appstudio-shell-v1'

export function isShellEntry(search?: string): boolean {
  const params = searchFrom(search)
  if (params.get('shell') === '1') {
    if (typeof window !== 'undefined') {
      try {
        window.sessionStorage.setItem(SHELL_ENTRY_FLAG, '1')
      } catch {
        /* storage blocked — 쿼리만으로 판단한다 */
      }
    }
    return true
  }
  if (typeof window !== 'undefined') {
    try {
      return window.sessionStorage.getItem(SHELL_ENTRY_FLAG) === '1'
    } catch {
      return false
    }
  }
  return false
}

/** 8위 앱이 함께 넘겨 준 앱 닉네임(`?nick=`). 없으면 빈 문자열. */
export function readAppStudioNick(search?: string): string {
  const params = searchFrom(search)
  return (params.get('nick') ?? params.get('nickname') ?? '').trim().slice(0, 40)
}

export type AppStudioReturnOptions = {
  /** 본진이 결제를 적립한 프로필 닉네임. 앱이 이 이름으로 포인트를 다시 읽는다. */
  nick?: string | null
  /** 방금 결제가 끝났는가 (`p=1`). */
  paid?: boolean
}

/**
 * 지금 화면이 **본진 그 자체(최상위 창)** 인가 — 8위 셸 iframe 안이 아닌 곳.
 *
 * 2026-12-17: 결제는 언제나 본진 최상위 창에서 끝난다(셸에서 넘어온 흐름도
 * `escapePiNetShellToMainSite()` 가 최상위를 본진으로 옮긴다). 그 자리에서 앱 주소로
 * 되돌리면 'Download Pi Browser' 바 + 양옆 하얀 공백 + 검은 화면의 8위 셸이 다시 열린다.
 */
function isMainSiteTopLevel(): boolean {
  if (typeof window === 'undefined') return false
  try {
    if (window.top !== window) return false
  } catch {
    return false
  }
  const host = (window.location.hostname || '').toLowerCase()
  if (!host) return false
  if (/(^|\.)pinet\.com$/i.test(host)) return false
  if (/(^|\.)minepi\.com$/i.test(host)) return false
  return true
}

/** 앱으로 돌아갈 주소. 셸 앱이나 본진 최상위 창에서는 본진 홈(=`/`)이다. */
export function appStudioReturnUrl(options: AppStudioReturnOptions = {}): string {
  // 셸 앱(v21): 본진이 곧 앱이므로 앱 주소로 되돌리지 않는다(같은 화면을 두 번 여는 일 방지).
  // 본진 최상위: 결제를 마친 자리다 — 앱 주소로 보내면 깨진 셸이 다시 열리므로 홈으로 보낸다.
  if (isShellEntry() || isMainSiteTopLevel()) return '/'


  const params = new URLSearchParams()
  params.set('from', APPSTUDIO_FROM)
  if (options.paid) {
    // PiNet 래퍼가 paid는 걸러내므로 p=1을 실제 신호로 쓴다.
    params.set('p', '1')
    params.set('paid', '1')
  }
  const nick = (options.nick ?? '').trim()
  if (nick) params.set('nick', nick.slice(0, 40))
  return `${APPSTUDIO_APP_URL}?${params.toString()}`
}

/**
 * 앱 주소로 **새로 이동**한다(히스토리 뒤로가기가 아님).
 * PiNet 래퍼가 iframe을 새로 띄우므로 흰 화면이 남지 않는다.
 */
export function returnToAppStudio(options: AppStudioReturnOptions = {}): void {
  if (typeof window === 'undefined') return
  window.location.assign(appStudioReturnUrl(options))
}
