'use client'

import { piAuthFetch } from '@/lib/pi-session-client'
import { escapeToTopIfFramed } from '@/lib/iframe-escape'

const PI_SDK_URL = 'https://sdk.minepi.com/pi-sdk.js'
/** `payments` is required for Pi.createPayment. */
const SCOPES: PiScope[] = ['username', 'payments']

const INCOMPLETE_QUEUE_KEY = 'pi_incomplete_payments'

let sdkLoadPromise: Promise<void> | null = null
let initPromise: Promise<void> | null = null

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

/**
 * `Pi.init` talks to the Pi Browser bridge. When that bridge does not answer
 * (Pi Browser still starting, wrong domain, plain browser) the promise never
 * settles and every later auth/payment call waits on it forever — which is how
 * the header button used to sit on "로그인 중…". Fail after this long instead,
 * and let the next call start a fresh init.
 *
 * `햄찌팡!`은 `Pi.init`을 기다리지 않고 바로 `Pi.authenticate`로 넘어가는데,
 * 우리는 init 실패를 결제 실패 사유로 보여 주기 위해 기다린다. 대신 느린 단말의
 * 첫 초기화를 버리지 않도록 20초까지 기다린다(예전 6초는 너무 짧았다).
 */
const PI_INIT_TIMEOUT_MS = 20_000

export async function ensurePiInitialized(): Promise<PiSDK> {
  await loadPiSdk()

  if (!initPromise) {
    const attempt = (async () => {
      const Pi = window.Pi
      if (!Pi) {
        throw new Error('Pi SDK is not available')
      }
      await Pi.init({
        version: '2.0',
        // Testnet (sandbox) is opt-in: NEXT_PUBLIC_PI_SANDBOX=true in the
        // deployment that talks to the Pi sandbox app. Default stays as before.
        sandbox: process.env.NEXT_PUBLIC_PI_SANDBOX === 'true',
      })
    })()
    initPromise = attempt
    // A rejected init must not be cached: a failed attempt would otherwise
    // poison every retry for the rest of the document.
    attempt.catch(() => {
      if (initPromise === attempt) initPromise = null
    })
  }

  const pending = initPromise
  try {
    await withTimeout(pending, PI_INIT_TIMEOUT_MS, 'Pi SDK init timed out')
  } catch (error) {
    if (initPromise === pending) initPromise = null
    throw error
  }

  const Pi = window.Pi
  if (!Pi) {
    throw new Error('Pi SDK is not available after init')
  }
  return Pi
}

/** Resolves/rejects with `promise`, or rejects after `timeoutMs`. */
function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number,
  message: string
): Promise<T> {
  if (!timeoutMs || timeoutMs <= 0) return promise
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(message)), timeoutMs)
    promise.then(
      (value) => {
        clearTimeout(timer)
        resolve(value)
      },
      (error) => {
        clearTimeout(timer)
        reject(error)
      }
    )
  })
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
 * checkout both ask for a Pi session. Calling `Pi.authenticate` twice while the
 * first request is still open makes the SDK wait forever, so the second caller
 * joins the first instead of starting its own.
 *
 * 2026-12-16 (8위 앱 실측): 부팅이 시작한 `Pi.authenticate`가 Pi Browser 브릿지
 * 무응답으로 뻗으면 이 슬롯이 그 Promise를 영구히 붙잡아, 결제 버튼을 눌러도
 * 새 인증을 시작하지 못하고 15초 뒤 `PI_AUTH_FAILED · Pi sign-in timed out`로
 * 끝났다. 그래서 (a) 부팅에서는 인증을 아예 시작하지 않고(`lib/pi-auth-context.tsx`
 * boot effect), (b) 이 시간이 지난 시도는 버리고 새 시도를 시작하며,
 * (c) 뒤늦게 합류하는 호출자(결제 동의)는 `withPendingPiAuth()`로 짧게만 기다린다.
 */
let authInFlight: Promise<PiAuthResult> | null = null
/** `authInFlight`가 시작된 시각 (뻗은 시도를 구분하기 위해). */
let authInFlightStartedAt = 0
/** 이 시간이 지난 인증 시도는 응답이 없다고 보고 버린다. */
const AUTH_INFLIGHT_STALE_MS = 6_000

export type AuthenticateWithPiOptions = {
  /**
   * Start a new attempt even while an earlier one is still waiting for the Pi
   * bridge. Only for a retry the app has already given up on (an attempt that
   * never answered): calling `Pi.authenticate` twice while the first is still
   * open makes the SDK wait forever.
   */
  fresh?: boolean
  /**
   * 사용자가 Pi 버튼을 누른 흐름인가. iframe(8위 셸) 안이면 그 제스처로 최상위 창을
   * 본진으로 넘긴다. 부팅에서는 인증을 부르지 않으므로 지금은 항상 사용자의 클릭이다.
   */
  escape?: boolean
}

export function authenticateWithPi(
  options?: AuthenticateWithPiOptions
): Promise<PiAuthResult> {
  // iframe(8위 셸 미리보기) 안이면 Pi가 안 되므로, 사용자가 누른 제스처로 최상위 창을 본진으로 넘긴다.
  if (options?.escape && escapeToTopIfFramed()) return new Promise<PiAuthResult>(() => {}) // 문서가 곧 이동한다
  if (authInFlight && !options?.fresh) {
    // 방금 시작한 시도면 함께 기다린다.
    if (Date.now() - authInFlightStartedAt < AUTH_INFLIGHT_STALE_MS) return authInFlight
    // 브릿지가 응답하지 않는 뻗은 시도는 버린다 — 붙잡고 있으면 그 뒤의 모든 인증·결제가 막힌다.
    authInFlight = null
  }

  const attempt: Promise<PiAuthResult> = (async () => {
    const Pi = await ensurePiInitialized()
    return Pi.authenticate(SCOPES, onIncompletePaymentFound)
  })()
  authInFlight = attempt
  authInFlightStartedAt = Date.now()
  // Only this attempt may clear the shared slot (a fresh retry may have
  // replaced it in the meantime).
  attempt.then(
    () => {
      if (authInFlight === attempt) authInFlight = null
    },
    () => {
      if (authInFlight === attempt) authInFlight = null
    }
  )
  return attempt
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

/** 이미 떠 있는 인증 시도를 이만큼만 기다린다(넘기면 버리고 새로 시작). */
const AUTH_JOIN_MS = 5_000
const AUTH_JOIN_TIMEOUT = 'pi-auth-join-timeout'

/**
 * 다른 곳(예: 방금 누른 `π 로그인`)이 이미 시작해 둔 인증 시도가 아직 살아 있는가.
 * 살아 있으면 `Pi.authenticate`를 또 열지 말고 그 결과를 기다려야 한다.
 */
function hasFreshAuthInFlight(): boolean {
  return authInFlight !== null && Date.now() - authInFlightStartedAt < AUTH_INFLIGHT_STALE_MS
}

/**
 * 새 `Pi.authenticate`를 최소한으로만 연다:
 *  - 떠 있는 시도가 없으면 그냥 시작한다(이 문서의 첫 인증).
 *  - 떠 있는 시도가 있으면 **짧게만** 기다리고, 답이 없으면 그 시도를 버리고 새로 시작한다.
 *    (Pi.authenticate를 나란히 두 번 열면 SDK가 응답하지 않으므로, 기다린 뒤에만 새로 연다.)
 */
async function withPendingPiAuth(): Promise<PiAuthResult> {
  if (!hasFreshAuthInFlight()) return authenticateWithPi()
  try {
    return await withTimeout(authenticateWithPi(), AUTH_JOIN_MS, AUTH_JOIN_TIMEOUT)
  } catch (error) {
    if (!(error instanceof Error) || error.message !== AUTH_JOIN_TIMEOUT) throw error
    console.warn('[pi] pending Pi sign-in did not answer — retrying with a fresh attempt')
    return authenticateWithPi({ fresh: true })
  }
}

export type PiConsentOutcome = {
  ok: boolean
  accessToken: string | null
  scopes: string[]
  /** Raw SDK message when the consent request failed (used for diagnostics). */
  error: string | null
}

/**
 * Runs `Pi.authenticate` for this document once and reports whether the
 * `payments` scope is in place. Pi only shows its consent sheet when the
 * consent is not recorded yet, so calling this again is silent.
 */
export async function ensurePiPaymentsConsent(): Promise<PiConsentOutcome> {
  if (sdkConsent?.accessToken) {
    const scopes = scopesOf(sdkConsent)
    return { ok: scopes.includes('payments'), accessToken: sdkConsent.accessToken, scopes, error: null }
  }

  try {
    // 떠 있는 인증(방금 누른 `π 로그인` 등)이 브릿지 무응답으로 뻗어 있어도 결제가 여기서 멈추지 않게,
    // 오래된 시도는 버리고 새 인증으로 넘어간다(`withPendingPiAuth`).
    const auth = await withPendingPiAuth()
    const accessToken = auth?.accessToken?.trim() ?? ''
    if (!accessToken) {
      return { ok: false, accessToken: null, scopes: [], error: 'Pi access token missing' }
    }
    sdkConsent = auth
    const scopes = scopesOf(auth)
    return { ok: scopes.includes('payments'), accessToken, scopes, error: null }
  } catch (error) {
    return {
      ok: false,
      accessToken: null,
      scopes: [],
      error: error instanceof Error ? error.message : 'Pi authentication failed',
    }
  }
}
