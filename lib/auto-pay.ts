import { isPiNetShellPage } from '@/lib/pi-client'

/**
 * 8위 앱(셸)에서 `결제하기`를 **한 번** 누른 흐름을 본진에서 이어받는다.
 *
 * 왜 필요한가 (2026-12-17):
 *  - 8위 셸 안에서는 Pi 지갑이 열리지 않아, `결제하기`를 누르면 최상위 창이 본진의
 *    같은 화면(`/support`·`/premium`·`/points-shop`)으로 넘어간다.
 *  - 그런데 넘어간 본진에서 사용자가 `결제하기`를 **또** 눌러야 지갑이 열렸다
 *    (두 번 누르는 결제). 그래서 셸이 고른 금액·플랜을 `autoPay=1`과 함께 실어 보내고,
 *    본진은 그 값을 초기 선택으로 세워 두고 도착하자마자 결제 핸들러를 한 번 부른다.
 *
 * 안전 규칙:
 *  - `autoPay`는 **셸 밖(최상위 본진)** 에서만 소비한다. `isPiNetShellPage()` 가 true 인
 *    셸 iframe 안에서는 절대 자동 결제를 시작하지 않는다.
 *  - 소비한 즉시 `window.history.replaceState` 로 주소에서 지운다 — 새로고침해도 같은
 *    결제가 두 번 시작되지 않는다(주소를 복사해 다시 열어도 마찬가지).
 *  - 소비한 값은 sessionStorage 에 **잠깐** 남긴다: 본진 화면이 마운트 직후 한 번 더
 *    다시 그려지는 경우(공용 안내·게이트가 뜰 때)에도 같은 금액으로 결제가 이어지게.
 *    결제가 시작되면(`markAutoPayStarted`) 그 사본을 지우고 표식을 남겨, 같은 탭에서
 *    다시 열어도 자동 결제가 되풀이되지 않는다.
 *  - 실제 결제 금액은 서버가 상품·금액을 다시 확인한다(`/api/pi/approve`·`/complete`).
 */
export type AutoPayIntent = {
  /** `?amount=5` — 후원·포인트 충전 금액(Pi). */
  amountPi: number | null
  /** `?plan=monthly|quarterly|yearly` — 프리미엄 플랜. */
  planId: string | null
  /** `?months=3` — 프리미엄 기간(플랜을 고를 때 함께 쓴다). */
  months: number | null
  /** `?points=50` — 포인트로 지정해 넘어온 경우. */
  points: number | null
}

const AUTO_PAY_FLAGS = ['autoPay', 'autopay', 'auto_pay']
const PENDING_KEY = 'autopay-pending-v1'
const STARTED_KEY = 'autopay-started-v1'
/** 넘겨받은 값이 유효한 시간(ms) — 결제를 고르고 지갑까지의 짧은 흐름만 덮는다. */
const INTENT_TTL_MS = 120_000

type PendingAutoPay = { intent: AutoPayIntent; path: string; at: number }

function positiveNumber(raw: string | null): number | null {
  if (raw === null) return null
  const value = Number(raw)
  if (!Number.isFinite(value) || value <= 0) return null
  return Math.round(value * 100) / 100
}

function currentPath(): string {
  if (typeof window === 'undefined') return ''
  return window.location.pathname || ''
}

function writePending(intent: AutoPayIntent): void {
  try {
    const payload: PendingAutoPay = { intent, path: currentPath(), at: Date.now() }
    window.sessionStorage.setItem(PENDING_KEY, JSON.stringify(payload))
  } catch {
    /* storage 차단 — 이번 문서의 state 만으로 진행한다 */
  }
}

function readPending(): AutoPayIntent | null {
  try {
    const raw = window.sessionStorage.getItem(PENDING_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as PendingAutoPay
    if (!parsed || typeof parsed !== 'object' || !parsed.intent) return null
    if (Date.now() - Number(parsed.at) > INTENT_TTL_MS) {
      window.sessionStorage.removeItem(PENDING_KEY)
      return null
    }
    // 다른 화면에서 넘어온 값으로 결제하지 않는다(같은 경로에만 이어 준다).
    if (parsed.path && parsed.path !== currentPath()) return null
    return parsed.intent
  } catch {
    return null
  }
}

/** 같은 탭에서 이 흐름으로 결제가 이미 시작됐는가(마운트가 반복돼도 결제는 1회). */
function autoPayStartedRecently(): boolean {
  try {
    const raw = window.sessionStorage.getItem(STARTED_KEY)
    if (!raw) return false
    const at = Number(raw)
    if (!Number.isFinite(at) || Date.now() - at > INTENT_TTL_MS) return false
    return true
  } catch {
    return false
  }
}

/** 자동 결제를 실제로 시작했을 때 부른다 — 남은 사본을 지우고 표식을 남긴다. */
export function markAutoPayStarted(): void {
  if (typeof window === 'undefined') return
  try {
    window.sessionStorage.removeItem(PENDING_KEY)
    window.sessionStorage.setItem(STARTED_KEY, String(Date.now()))
  } catch {
    /* ignore */
  }
}

/**
 * 현재 주소의 `autoPay=1` 을 **한 번만** 읽고 즉시 지운다.
 * 자동 결제 조건이 아니거나 셸 iframe 안이면 `null`.
 */
export function consumeAutoPayIntent(): AutoPayIntent | null {
  if (typeof window === 'undefined') return null
  // 셸 안에서는 자동 결제 금지 — 여기서 지갑을 열어 봐야 브릿지가 끊겨 있다.
  if (isPiNetShellPage()) return null
  if (autoPayStartedRecently()) return null

  let params: URLSearchParams
  try {
    params = new URLSearchParams(window.location.search)
  } catch {
    return null
  }

  const flag = AUTO_PAY_FLAGS.map((key) => (params.get(key) ?? '').trim().toLowerCase()).find(
    (value) => value !== ''
  )

  // 주소 표식이 없으면, 마운트가 한 번 더 일어난 경우를 위해 남겨 둔 사본을 쓴다.
  if (!flag || !['1', 'true', 'yes', 'on'].includes(flag)) return readPending()

  const intent: AutoPayIntent = {
    // 셸 탈출 주소는 `amount` 를 쓰고, 옛 링크는 `points`(1 Pi = 10P)를 쓸 수 있다.
    amountPi: positiveNumber(params.get('amount')),
    planId: (params.get('plan') ?? '').trim().toLowerCase() || null,
    months: positiveNumber(params.get('months')),
    points: positiveNumber(params.get('points')),
  }

  // 같은 주소를 새로고침해도 결제가 다시 시작되지 않도록 표식을 즉시 지운다.
  try {
    for (const key of AUTO_PAY_FLAGS) params.delete(key)
    const query = params.toString()
    const next = `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash ?? ''}`
    window.history.replaceState(window.history.state, '', next)
  } catch {
    /* replaceState 가 막힌 환경 — 화면 쪽 useRef 1회 가드가 남는다 */
  }

  writePending(intent)
  return intent
}
