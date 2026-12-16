'use client'

import { piAuthFetch } from '@/lib/pi-session-client'
import type { PiStepTrace } from '@/lib/pi-step-trace'

const PI_SDK_URL = 'https://sdk.minepi.com/pi-sdk.js'
/** `payments` is required for Pi.createPayment. */
const SCOPES: PiScope[] = ['username', 'payments']

const INCOMPLETE_QUEUE_KEY = 'pi_incomplete_payments'

let sdkLoadPromise: Promise<void> | null = null
/** `Pi.init` 을 이미 동기 호출했는지 (한 문서에서 한 번만). */
let initialised = false
/** `Pi.init` 이 즉시 던진 오류(있다면) — 진단용으로만 보관한다. */
let initError: string | null = null
/** 진단용: SDK 스크립트 로딩·init 에 걸린 시간(ms, -1 = 아직 안 함). */
let sdkLoadMs = -1
let initMs = -1

/**
 * 이 모듈은 화면(청크)마다 사본이 생길 수 있다(실서버에서 확인: `points-shop`·
 * `premium`·`support` 번들이 각각 `lib/pi-client` 사본을 가진다). 사본마다
 * `initialised`·`authInFlight` 가 따로 놀면 `Pi.init` 이 두 번 불리고, 최악의 경우
 * `Pi.authenticate` 가 두 창에서 동시에 열려 브릿지가 멈춘다. 그래서 "이 문서에서
 * 한 번" 이어야 하는 상태는 `window` 에 둔다.
 */
type PiDocumentState = {
  __piSdkInitialised?: boolean
  __piAuthInFlight?: Promise<PiAuthResult> | null
}

function documentState(): PiDocumentState {
  return window as unknown as PiDocumentState
}

function waitForPiObject(timeoutMs = 15_000): Promise<PiSDK> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined') {
      reject(new Error('Pi SDK is only available in the browser'))
      return
    }

    if (window.Pi) {
      resolve(window.Pi)
      return
    }

    const started = Date.now()
    const timer = window.setInterval(() => {
      if (window.Pi) {
        window.clearInterval(timer)
        resolve(window.Pi)
        return
      }
      if (Date.now() - started >= timeoutMs) {
        window.clearInterval(timer)
        reject(new Error('Pi SDK failed to load'))
      }
    }, 50)
  })
}

export function loadPiSdk(): Promise<void> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Pi SDK is only available in the browser'))
  }

  if (window.Pi) {
    return Promise.resolve()
  }

  if (sdkLoadPromise) {
    return sdkLoadPromise
  }

  const attempt = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${PI_SDK_URL}"]`
    )
    if (existing) {
      waitForPiObject()
        .then(() => resolve())
        .catch(reject)
      return
    }

    const script = document.createElement('script')
    script.src = PI_SDK_URL
    script.async = true
    script.onload = () => {
      waitForPiObject()
        .then(() => resolve())
        .catch(reject)
    }
    script.onerror = () => reject(new Error('Failed to load Pi SDK script'))
    document.head.appendChild(script)
  })

  sdkLoadPromise = attempt
  // 로드 실패(느린 회선·일시 오류)를 문서 전체에 고정하지 않는다 — 다음 버튼
  // 누름에서 다시 받아 볼 수 있어야 한다.
  attempt.catch(() => {
    if (sdkLoadPromise === attempt) sdkLoadPromise = null
  })

  return attempt
}

/** 진단용 스냅샷 — 실패 `detail` 에 단계별로 실을 수 있게 남긴다. */
export function piInitSnapshot(): {
  initialised: boolean
  initError: string | null
  sdkLoadMs: number
  initMs: number
} {
  return { initialised, initError, sdkLoadMs, initMs }
}

/**
 * `Pi.init` 을 이 문서에서 **한 번, 동기로** 부른다(`/pi-test` 와 같은 방식).
 *
 * `Pi.init` 은 Promise 를 돌려주지만 `authenticate`/`createPayment` 가 내부에서
 * 자기 초기화 상태를 확인하므로 그 Promise 를 기다릴 필요가 없다. 예전에는
 * `await Pi.init(...)` 을 20초 한도로 기다렸는데, Pi Browser 브릿지가 init 응답을
 * 돌려주지 않는 단말에서는 이 Promise 가 영영 끝나지 않아 결제가
 * `PI_AUTH_FAILED · Pi sign-in timed out` 로 멈췄다(2026-12-16 실측).
 *
 * 사용자가 누른 제스처 안에서 `init` → `authenticate` 가 **await 없이** 이어져야
 * 하므로 이 함수는 async 가 아니다(호출부 `authenticateWithPi` 참고).
 */
function readStorageSnapshot(): Record<string, string> {
  const out: Record<string, string> = {}
  try {
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const key = window.localStorage.key(i)
      if (!key) continue
      const value = window.localStorage.getItem(key)
      if (value !== null) out[key] = value
    }
  } catch {
    /* storage 차단(사생활 보호 모드) — 지킬 것이 없다 */
  }
  return out
}

/**
 * `Pi.init` 이 **이 문서의 `window.localStorage` 를 호스트 저장소로 갈아끼우기**
 * 때문에, 그 전에 읽어 둔 우리 키를 되살린다.
 *
 * SDK `runInit` 은 Pi 호스트(컨테이너)의 `local_storage_sync` 스냅샷을 받은 뒤
 * `Object.defineProperty(window,'localStorage',…)` 로 전역 localStorage 를
 * 호스트 맵으로 바꿔 버린다(sdk.minepi.com/pi-sdk.js, 2026-12-16 확인). Pi
 * Browser 1.19 는 본진을 컨테이너 iframe 안에 띄우므로 그 교체가 일어나는 쪽이고,
 * 그 스냅샷에 우리 앱 키(닉네임·포인트 캐시·인트로 플래그)가 없다면 화면이
 * "닉네임 없음 / 0P" 처럼 보이고 결제도 `PROFILE_NOT_LINKED`로 막힌다.
 * 그래서 사라진 키만 **곱게 되돌려 넣는다**(있던 값은 건드리지 않는다).
 */
function keepOurStorageAcrossPiInit(snapshot: Record<string, string>): void {
  if (Object.keys(snapshot).length === 0) return
  const restore = () => {
    try {
      for (const [key, value] of Object.entries(snapshot)) {
        if (window.localStorage.getItem(key) === null) window.localStorage.setItem(key, value)
      }
    } catch {
      /* ignore */
    }
  }
  // 호스트 스냅샷 응답은 브릿지 왕복이라 늦게 도착할 수 있어 몇 번 더 확인한다.
  for (const delay of [0, 400, 1_200, 3_000]) {
    window.setTimeout(restore, delay)
  }
}

function initPiInThisDocument(Pi: PiSDK, trace?: PiStepTrace): void {
  const docState = documentState()
  if (docState.__piSdkInitialised) {
    // 다른 청크 사본이 이미 동기 호출했다.
    initialised = true
  }

  if (initialised) {
    trace?.mark('init-cached')
    return
  }

  const initStarted = typeof performance !== 'undefined' ? performance.now() : Date.now()
  const storageBefore = readStorageSnapshot()
  try {
    // 햄찌팡!·/pi-test 와 동일: 기다리지 않고 한 번만 동기 호출한다.
    const pending = Pi.init({
      version: '2.0',
      // Testnet (sandbox) is opt-in: NEXT_PUBLIC_PI_SANDBOX=true in the
      // deployment that talks to the Pi sandbox app. Default stays as before.
      sandbox: process.env.NEXT_PUBLIC_PI_SANDBOX === 'true',
    }) as unknown as Promise<void> | undefined
    // 기다리지 않되, 거부된 Promise 가 콘솔에 unhandled rejection 으로 뜨지 않게만 한다.
    if (pending && typeof pending.catch === 'function') {
      pending.catch((error: unknown) => {
        initError = error instanceof Error ? error.message : String(error)
        console.warn('[pi] Pi.init rejected (ignored, SDK keeps its own state):', initError)
      })
    }
    initialised = true
    docState.__piSdkInitialised = true
  } catch (error) {
    // 동기 throw 는 SDK 가 이미 초기화된 경우 등 — 결제 자체는 계속 진행한다.
    initError = error instanceof Error ? error.message : String(error)
    console.warn('[pi] Pi.init threw (ignored):', initError)
  }
  initMs = Math.round(
    (typeof performance !== 'undefined' ? performance.now() : Date.now()) - initStarted
  )
  keepOurStorageAcrossPiInit(storageBefore)
  trace?.mark('init')
}

/**
 * Pi SDK 스크립트를 준비하고 `Pi` 를 돌려준다(`Pi.init` 은 동기 1회).
 *
 * 보통은 `app/layout.tsx` 의 Pi Browser 전용 early 로더가 이미 `window.Pi` 를
 * 만들어 두어 스크립트 로딩이 즉시 끝난다(`sdk-load 0.0s` 실측). 인증·결제는
 * `authenticateWithPi` 가 이 함수를 거치지 않고 곧장 `initPiInThisDocument` 로
 * 가는 경로를 쓴다 — 제스처 안에서 await 가 끼지 않게 하기 위해서다.
 */
export async function ensurePiInitialized(trace?: PiStepTrace): Promise<PiSDK> {
  const loadStarted = typeof performance !== 'undefined' ? performance.now() : Date.now()
  await loadPiSdk()
  sdkLoadMs = Math.round(
    (typeof performance !== 'undefined' ? performance.now() : Date.now()) - loadStarted
  )
  trace?.mark('sdk-load')

  const Pi = window.Pi
  if (!Pi) {
    throw new Error('Pi SDK is not available')
  }

  initPiInThisDocument(Pi, trace)
  return Pi
}

/**
 * `document.referrer` 가 `*.pinet.com` 이면 **8위 App Studio 앱 셸(`*.pinet.com`)의
 * iframe 안**이다 — 즉 결제가 막히는 그 자리다.
 *
 * 그 셸은 SDK 메시지를 Pi Browser 로 중계하지 않고 `Pi.createPayment` 도
 * 'Method unsupported in PiNet' 로 거절하므로, 여기서는 지갑이 절대 열리지 않는다.
 * 그래서 셸 안에서 `결제하기`·`π 로그인`을 누르면 `escapePiNetShellToMainSite()` 가
 * **최상위 창**을 본진(`www.destiny-tarot.kr`)의 같은 화면으로 넘긴다. 넘어간 창은
 * Pi Browser 가 직접 띄운 본진이라 인증·결제가 그대로 된다.
 *
 * ⚠️ 이 검사가 **참일 때만** 최상위 이동을 한다(절대 회귀 금지).
 * - `www.destiny-tarot.kr` 직접 접속: referrer 가 비었거나 우리 주소 → false.
 * - `Destiny and Tarot (M)`/Pi Browser 컨테이너(`app-cdn.minepi.com`) iframe:
 *   referrer 가 `app-cdn.minepi.com` → false. 여기서 최상위로 나가면 Pi 브릿지가
 *   끊겨 45초 무응답이 된다(2026-12-16 /pi-test 실측). 그래서 절대 넘기지 않는다.
 */
export function isPiNetShellPage(): boolean {
  if (typeof document === 'undefined') return false
  const referrer = document.referrer
  if (!referrer) return false
  try {
    return /(^|\.)pinet\.com$/i.test(new URL(referrer).hostname)
  } catch {
    return false
  }
}

/* ------------------------------------------------------------------ */
/* 8위 셸(pinet.com) → 본진 최상위 이동                                 */
/* ------------------------------------------------------------------ */

/** 본진 주소 — 인증·결제가 실제로 되는 곳. */
export const MAIN_SITE_ORIGIN = 'https://www.destiny-tarot.kr'

/** 최상위로 넘긴 시각(같은 탭) — 같은 화면을 반복해서 새로 여는 일을 막는다. */
const PINET_ESCAPE_AT_KEY = 'pinet-escape-at'
/**
 * 넘긴 직후 이 시간 동안은 다시 넘기지 않는다.
 *
 * 정상 흐름에서는 넘어간 문서의 referrer 가 본진 주소라 다시 걸리지 않지만,
 * 어떤 래퍼가 referrer 를 계속 pinet.com 으로 남기는 예외 환경에서도
 * '이동 → 로드 → 이동' 무한 새로고침이 되지 않게 하는 안전장치다.
 */
const PINET_ESCAPE_COOLDOWN_MS = 10_000

/**
 * 지금 화면과 같은 경로의 본진 주소(`?from=appstudio` 유지).
 * 예) `/support?from=appstudio&shell=1` → `https://www.destiny-tarot.kr/support?from=appstudio&shell=1`
 */
export function mainSiteUrlForCurrentPage(): string {
  if (typeof window === 'undefined') return MAIN_SITE_ORIGIN
  const path = window.location.pathname || '/'
  let search = window.location.search
  try {
    const params = new URLSearchParams(search)
    // 8위 앱에서 넘어온 흐름 표식은 유지한다(결제 후 '앱으로 돌아가기'가 이 값을 본다).
    params.set('from', 'appstudio')
    const qs = params.toString()
    search = qs ? `?${qs}` : ''
  } catch {
    /* malformed query — 경로만 넘긴다 */
    search = ''
  }
  return `${MAIN_SITE_ORIGIN}${path}${search}`
}

function escapedRecently(): boolean {
  if (typeof window === 'undefined') return false
  try {
    const raw = window.sessionStorage.getItem(PINET_ESCAPE_AT_KEY)
    if (!raw) return false
    const at = Number(raw)
    if (!Number.isFinite(at) || Date.now() - at >= PINET_ESCAPE_COOLDOWN_MS) {
      window.sessionStorage.removeItem(PINET_ESCAPE_AT_KEY)
      return false
    }
    return true
  } catch {
    /* storage 차단 — 표식 없이 진행한다 */
    return false
  }
}

/**
 * **8위 App Studio 셸(`*.pinet.com`) iframe 안일 때만** 최상위 창을 본진의 같은 화면으로
 * 넘긴다. 반환값이 `true` 면 이동을 시작한 것이므로 호출부는 곧바로 `return` 한다.
 *
 * 왜 필요한가 (2026-12-16): 8위 앱 셸 안에서는 `Pi.authenticate` 창도, `Pi.createPayment`
 * 지갑도 뜨지 않는다(셸이 브릿지 메시지를 중계하지 않음). 그동안 이 자리에서는
 * 'Pi Browser에서 다시 열어 주세요' 안내만 띄웠는데, 사용자에게는 **결제 버튼이
 * 눌리지 않는 것**으로 보였다. 이제 누르는 즉시 본진 결제 화면으로 넘겨 그 창에서
 * 로그인·결제를 끝낸다.
 *
 * 이동 순서: ① `window.top.location.href` ② `window.open(url, '_top')`
 * ③ `window.location.href`(셸이 최상위 이동을 막는 환경의 마지막 수단).
 *
 * 셸이 아닌 화면(직접 접속·`app-cdn.minepi.com` 컨테이너 iframe)에서는 `isPiNetShellPage()`
 * 가 false 라 **아무 일도 하지 않고 false 를 돌려준다** — 그 자리에서 인증·결제가 이어진다.
 */
export function escapePiNetShellToMainSite(): boolean {
  if (typeof window === 'undefined') return false
  if (!isPiNetShellPage()) return false
  if (escapedRecently()) return false

  const url = mainSiteUrlForCurrentPage()
  try {
    window.sessionStorage.setItem(PINET_ESCAPE_AT_KEY, String(Date.now()))
  } catch {
    /* ignore */
  }

  // ① 최상위 창(파이 브라우저가 띄운 창)으로 이동 — 본진에서 지갑이 열리는 자리.
  try {
    if (window.top) {
      window.top.location.href = url
      return true
    }
  } catch {
    /* sandbox 등으로 막힘 → 다음 수단 */
  }

  // ② 최상위 창을 이름으로 열기.
  try {
    const opened = window.open(url, '_top')
    if (opened) return true
  } catch {
    /* ignore */
  }

  // ③ 마지막 수단: 이 프레임만 이동(셸이 남아 있으면 결제는 다시 막힌다).
  try {
    window.location.href = url
    return true
  } catch {
    return false
  }
}

/* ------------------------------------------------------------------ */
/* Incomplete payments (paid on-chain, server completion missing)      */
/* ------------------------------------------------------------------ */

type QueuedIncompletePayment = {
  identifier: string
  txid: string | null
}

function readIncompleteQueue(): QueuedIncompletePayment[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = sessionStorage.getItem(INCOMPLETE_QUEUE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (item): item is QueuedIncompletePayment =>
        Boolean(item) &&
        typeof (item as QueuedIncompletePayment).identifier === 'string'
    )
  } catch {
    return []
  }
}

function writeIncompleteQueue(items: QueuedIncompletePayment[]): void {
  if (typeof window === 'undefined') return
  try {
    if (items.length === 0) sessionStorage.removeItem(INCOMPLETE_QUEUE_KEY)
    else sessionStorage.setItem(INCOMPLETE_QUEUE_KEY, JSON.stringify(items))
  } catch {
    /* ignore private mode */
  }
}

function enqueueIncompletePayment(payment: QueuedIncompletePayment): void {
  const queue = readIncompleteQueue().filter(
    (item) => item.identifier !== payment.identifier
  )
  queue.push(payment)
  writeIncompleteQueue(queue.slice(-5))
}

function dequeueIncompletePayment(identifier: string): void {
  writeIncompleteQueue(
    readIncompleteQueue().filter((item) => item.identifier !== identifier)
  )
}

export type IncompleteResolveResult = 'done' | 'retry'

/**
 * Completes (when the blockchain transaction exists) or cancels an incomplete
 * payment. The server re-reads the payment from Pi and only then completes it,
 * so a client cannot fake a payment here.
 */
export async function resolveIncompletePiPayment(
  identifier: string,
  txid: string | null
): Promise<IncompleteResolveResult> {
  const path = txid ? '/api/pi/complete' : '/api/pi/cancel'
  const body = txid ? { paymentId: identifier, txid } : { paymentId: identifier }

  try {
    const response = await piAuthFetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })

    if (response.ok) {
      dequeueIncompletePayment(identifier)
      return 'done'
    }

    // No session yet (the SDK calls this before our sign-in request finishes):
    // keep it queued and retry after authentication.
    if (response.status === 401 || response.status === 403) {
      enqueueIncompletePayment({ identifier, txid })
      return 'retry'
    }

    if (response.status === 409 || response.status === 400) {
      // Permanent state (already completed/cancelled, unknown payment): stop.
      dequeueIncompletePayment(identifier)
      return 'done'
    }

    enqueueIncompletePayment({ identifier, txid })
    return 'retry'
  } catch {
    enqueueIncompletePayment({ identifier, txid })
    return 'retry'
  }
}

/** Retry queued incomplete payments once the Pi session exists. */
export async function flushIncompletePiPayments(): Promise<void> {
  const queue = readIncompleteQueue()
  for (const item of queue) {
    const result = await resolveIncompletePiPayment(item.identifier, item.txid)
    if (result === 'retry') return
  }
}

/* ------------------------------------------------------------------ */
/* Unfinished payments reported by the SDK                              */
/* ------------------------------------------------------------------ */

/** How many unfinished payments the SDK has reported this session. */
let incompleteSeen = 0
/** The in-flight attempts to close them (complete or cancel, server-side). */
const pendingIncomplete: Array<Promise<unknown>> = []

/**
 * A new payment cannot start while one is still open, so the checkout reads
 * this to tell "the wallet never opened because an old payment blocked it"
 * apart from "nothing happened at all".
 */
export function getIncompletePaymentCount(): number {
  return incompleteSeen
}

/**
 * Completes (or cancels) every unfinished payment the SDK has reported, and
 * waits for the server calls — but never longer than `timeoutMs`.
 */
export async function settlePendingIncompletePayments(timeoutMs = 8_000): Promise<void> {
  await flushIncompletePiPayments()
  if (pendingIncomplete.length === 0) return

  await Promise.race([
    Promise.allSettled([...pendingIncomplete]),
    new Promise<void>((resolve) => {
      window.setTimeout(resolve, timeoutMs)
    }),
  ])
}

function onIncompletePaymentFound(payment: PiIncompletePayment): void {
  const identifier = payment?.identifier
  if (!identifier) return
  const txid = payment.transaction?.txid?.trim() || null
  incompleteSeen += 1
  console.warn('[pi] incomplete payment found:', identifier, txid ? 'txid present' : 'no txid')

  const task = resolveIncompletePiPayment(identifier, txid).finally(() => {
    const index = pendingIncomplete.indexOf(task)
    if (index >= 0) pendingIncomplete.splice(index, 1)
  })
  pendingIncomplete.push(task)
}

/**
 * Shared in-flight auth: the sign-in button (`PiAuthProvider.signIn`) and the
 * checkout both ask for a Pi session. `Pi.authenticate` 를 나란히 두 번 열면
 * SDK 가 응답하지 않으므로, 두 번째 호출자는 새 인증을 열지 않고 **진행 중인
 * 한 번**을 그대로 기다린다.
 *
 * 2026-12-16: 예전에는 6초 지난 시도를 버리고(`AUTH_INFLIGHT_STALE_MS`),
 * 5초만 합류한 뒤(`withPendingPiAuth`) `fresh` 로 재시도하는 3중 로직이 있었는데
 * 그 로직 자체가 `Pi.authenticate` 를 중복 호출해 꼬이게 만들 수 있었다.
 * `햄찌팡!`(`repos/Hamjjipang/lib/pi-sdk.ts`)처럼 **한 번만, 단독으로** 로 정리했다.
 * 응답 없이 끝난 시도는 결제 쪽에서 `abandonPiAuth()` 로 비운 뒤 새로 한 번 연다.
 */
let authInFlight: Promise<PiAuthResult> | null = null

export type AuthenticateWithPiOptions = {
  /** 단계별 경과 시간 기록 — 결제 실패 `detail` 에 그대로 실린다. */
  trace?: PiStepTrace
}

export function authenticateWithPi(
  options?: AuthenticateWithPiOptions
): Promise<PiAuthResult> {
  // PiNet 셸(pinet.com) iframe 안이면 브릿지가 없어 창이 뜨지 않는다 → 기다리지 않고 안내.
  if (isPiNetShellPage()) {
    return Promise.reject(
      new Error('Method unsupported in PiNet (PiNet 셸 iframe 안) — www.destiny-tarot.kr 에서 열어 주세요')
    )
  }

  // 이미 열려 있는 인증이 있으면 그 한 번에 합류한다(중복 호출 금지).
  // 다른 청크 사본이 연 인증도 포함한다(`window` 문서 상태).
  const docState = documentState()
  const shared = docState.__piAuthInFlight
  if (authInFlight) return authInFlight
  if (shared) return shared

  // `/pi-test` 와 **같은 순서**: `Pi.init` 동기 1회 → 같은 제스처 안에서 곧바로
  // `Pi.authenticate`. 사이에 await 를 두지 않는다(스크립트가 없을 때만 로딩을 기다린다).
  const attempt: Promise<PiAuthResult> = (() => {
    const existing = typeof window !== 'undefined' ? window.Pi : undefined
    if (!existing) {
      return (async () => {
        const Pi = await ensurePiInitialized(options?.trace)
        const auth = await Pi.authenticate(SCOPES, onIncompletePaymentFound)
        options?.trace?.mark('auth')
        return auth
      })()
    }

    try {
      initPiInThisDocument(existing, options?.trace)
      return Promise.resolve(
        existing.authenticate(SCOPES, onIncompletePaymentFound)
      ).then((auth) => {
        options?.trace?.mark('auth')
        return auth
      })
    } catch (error) {
      return Promise.reject(error)
    }
  })()
  authInFlight = attempt
  docState.__piAuthInFlight = attempt
  const release = () => {
    if (authInFlight === attempt) authInFlight = null
    if (docState.__piAuthInFlight === attempt) docState.__piAuthInFlight = null
  }
  attempt.then(release, release)
  return attempt
}

/**
 * 응답 없이 끝난 인증 시도를 버린다.
 *
 * 진행 중인 `Pi.authenticate` 를 취소할 수는 없지만, 슬롯을 비워 두면 다음 시도가
 * 새 인증을 열 수 있다. 결제 쪽에서 인증 타임아웃(`AUTH_STEP_MS`) 직후에 부른다.
 */
export function abandonPiAuth(): void {
  authInFlight = null
  if (typeof window !== 'undefined') documentState().__piAuthInFlight = null
}

/* ------------------------------------------------------------------ */
/* SDK consent for this document (the `payments` scope)                */
/* ------------------------------------------------------------------ */

/**
 * `Pi.createPayment` refuses to run until `Pi.authenticate` has run in *this*
 * document and the Pi platform returned the `payments` scope. The SDK keeps
 * that in memory (`consentedScopes = null` at every page load):
 *
 *   if (!consentedScopes || !consentedScopes.includes('payments'))
 *     throw new Error('Cannot create a payment without "payments" scope')
 *
 * (sdk.minepi.com/pi-sdk.js, verified 2026-12-11). Our own server session
 * (cookie / stored token) does NOT satisfy it — that is what made every
 * checkout after a reload fail on 2026-12-11 with the generic
 * "결제에 실패했습니다".
 */
let sdkConsent: PiAuthResult | null = null

function scopesOf(auth: PiAuthResult | null): string[] {
  const raw = (auth?.user as { credentials?: { scopes?: unknown } } | undefined)
    ?.credentials?.scopes
  return Array.isArray(raw) ? raw.filter((s): s is string => typeof s === 'string') : []
}

/** True when this document already authenticated with the payments scope. */
export function hasPiPaymentsConsent(): boolean {
  return scopesOf(sdkConsent).includes('payments')
}

export function clearPiConsentCache(): void {
  sdkConsent = null
}

/** Remember an auth result that already ran in this document (`signIn`). */
export function rememberPiConsent(auth: PiAuthResult): void {
  sdkConsent = auth
}

export type PiConsentOutcome = {
  ok: boolean
  accessToken: string | null
  scopes: string[]
  /** Raw SDK message when the consent request failed (used for diagnostics). */
  error: string | null
  /** 어느 하위 단계에서 막혔는지 (`sdk-load`·`init`·`auth`). */
  step: 'sdk-load' | 'init' | 'auth' | 'none'
}

/**
 * Runs `Pi.authenticate` for this document once and reports whether the
 * `payments` scope is in place. Pi only shows its consent sheet when the
 * consent is not recorded yet, so calling this again is silent.
 *
 * 이 문서의 인증은 **단독 1회**다: 이미 받은 동의가 있으면 다시 부르지 않고,
 * 진행 중인 인증(예: 방금 누른 `π 로그인`)이 있으면 그 한 번에 합류한다.
 */
export async function ensurePiPaymentsConsent(
  trace?: PiStepTrace
): Promise<PiConsentOutcome> {
  if (sdkConsent?.accessToken) {
    const scopes = scopesOf(sdkConsent)
    trace?.mark('consent-cached')
    return {
      ok: scopes.includes('payments'),
      accessToken: sdkConsent.accessToken,
      scopes,
      error: null,
      step: 'none',
    }
  }

  try {
    const auth = await authenticateWithPi({ trace })
    const accessToken = auth?.accessToken?.trim() ?? ''
    if (!accessToken) {
      return {
        ok: false,
        accessToken: null,
        scopes: [],
        error: 'Pi access token missing',
        step: 'auth',
      }
    }
    sdkConsent = auth
    const scopes = scopesOf(auth)
    return { ok: scopes.includes('payments'), accessToken, scopes, error: null, step: 'none' }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Pi authentication failed'
    // 이 오류가 어느 하위 단계에서 났는지 — trace 에 남은 마지막 단계로 판단한다.
    const done = trace?.steps() ?? []
    const step: PiConsentOutcome['step'] = /Pi SDK is not available/i.test(message)
      ? 'sdk-load'
      : done.some((m) => m.startsWith('init'))
        ? 'auth'
        : 'sdk-load'
    return { ok: false, accessToken: null, scopes: [], error: message, step }
  }
}
