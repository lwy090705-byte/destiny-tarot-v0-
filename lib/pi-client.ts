'use client'

import { piAuthFetch } from '@/lib/pi-session-client'
import { escapeToTopIfFramed } from '@/lib/iframe-escape'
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
 * Pi SDK 를 준비하고 `Pi` 를 돌려준다 — **`Pi.init` 을 기다리지 않는다**.
 *
 * `햄찌팡!`(`repos/Hamjjipang/lib/pi-sdk.ts` `initPi()`) 과 같은 방식이다:
 * `Pi.init({ version: '2.0', sandbox })` 을 **한 번 동기 호출**하고 바로 `Pi` 를
 * 쓴다. Pi SDK 의 `authenticate`/`createPayment` 는 내부에서 자기 초기화 상태를
 * 확인하므로 init 의 Promise 를 기다릴 필요가 없다.
 *
 * 예전에는 `await Pi.init(...)` 을 20초 한도로 기다렸는데, Pi Browser 브릿지가
 * init 응답을 돌려주지 않는 단말에서는 이 Promise 가 영영 끝나지 않아 결제 버튼이
 * `PI_AUTH_FAILED · Pi sign-in timed out` 로 멈췄다(2026-12-16 실측). 같은 폰에서
 * `햄찌팡!`(기다리지 않음)은 정상 결제됐다 — 차이는 여기였다.
 *
 * SDK 스크립트 로딩만은 기다린다(네트워크). 보통은 `app/layout.tsx` 의 Pi Browser
 * 전용 early 로더와 부팅 `loadPiSdk()` 가 이미 받아 두어 즉시 끝난다.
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

  const docState = documentState()
  if (docState.__piSdkInitialised) {
    // 다른 청크 사본이 이미 동기 호출했다.
    initialised = true
  }

  if (!initialised) {
    const initStarted = typeof performance !== 'undefined' ? performance.now() : Date.now()
    try {
      // 햄찌팡! 과 동일: 기다리지 않고 한 번만 동기 호출한다.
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
    trace?.mark('init')
  } else {
    trace?.mark('init-cached')
  }

  return Pi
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
  /**
   * 사용자가 Pi 버튼을 누른 흐름인가. iframe(8위 셸) 안이면 그 제스처로 최상위 창을
   * 본진으로 넘긴다. 부팅에서는 인증을 부르지 않으므로 지금은 항상 사용자의 클릭이다.
   */
  escape?: boolean
  /** 단계별 경과 시간 기록 — 결제 실패 `detail` 에 그대로 실린다. */
  trace?: PiStepTrace
}

export function authenticateWithPi(
  options?: AuthenticateWithPiOptions
): Promise<PiAuthResult> {
  // iframe(8위 셸 미리보기) 안이면 Pi가 안 되므로, 사용자가 누른 제스처로 최상위 창을 본진으로 넘긴다.
  if (options?.escape && escapeToTopIfFramed()) return new Promise<PiAuthResult>(() => {}) // 문서가 곧 이동한다
  // 이미 열려 있는 인증이 있으면 그 한 번에 합류한다(중복 호출 금지).
  // 다른 청크 사본이 연 인증도 포함한다(`window` 문서 상태).
  const docState = documentState()
  const shared = docState.__piAuthInFlight
  if (authInFlight) return authInFlight
  if (shared) return shared

  const attempt: Promise<PiAuthResult> = (async () => {
    // `Pi.init` 은 기다리지 않는다(햄찌팡 방식) — 동기 호출 후 바로 authenticate.
    const Pi = await ensurePiInitialized(options?.trace)
    const auth = await Pi.authenticate(SCOPES, onIncompletePaymentFound)
    options?.trace?.mark('auth')
    return auth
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
