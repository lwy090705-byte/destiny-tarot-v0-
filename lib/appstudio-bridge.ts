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

/** 앱으로 돌아갈 주소. */
export function appStudioReturnUrl(options: AppStudioReturnOptions = {}): string {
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
