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

  sdkLoadPromise = new Promise((resolve, reject) => {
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

  return sdkLoadPromise
}

/**
 * `Pi.init` talks to the Pi Browser bridge. When that bridge does not answer
 * (Pi Browser still starting, wrong domain, plain browser) the promise never
 * settles and every later auth/payment call waits on it forever — which is how
 * the header button used to sit on "로그인 중…". Fail after this long instead,
 * and let the next call start a fresh init.
 */
const PI_INIT_TIMEOUT_MS = 6_000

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
 * Shared in-flight auth: the app boot (`PiAuthProvider`) and the checkout both
 * ask for a Pi session. Calling `Pi.authenticate` twice while the first request
 * is still open makes the SDK wait forever, so the second caller joins the
 * first instead of starting its own.
 */
let authInFlight: Promise<PiAuthResult> | null = null

export type AuthenticateWithPiOptions = {
  /**
   * Start a new attempt even while an earlier one is still waiting for the Pi
   * bridge. Only for a retry the app has already given up on (the boot attempt
   * that never answered): calling `Pi.authenticate` twice while the first is
   * still open makes the SDK wait forever.
   */
  fresh?: boolean
  /**
   * 사용자가 Pi 버튼을 누른 흐름인가. iframe(8위 셸) 안이면 그 제스처로 최상위 창을
   * 본진으로 넘긴다. 부팅 자동 로그인(`auto`)은 넘기지 않는다 — 화면을 열자마자
   * 저절로 다른 주소로 이동하면 안 되기 때문이다.
   */
  escape?: boolean
}

export function authenticateWithPi(
  options?: AuthenticateWithPiOptions
): Promise<PiAuthResult> {
  // iframe(8위 셸 미리보기) 안이면 Pi가 안 되므로, 사용자가 누른 제스처로 최상위 창을 본진으로 넘긴다.
  if (options?.escape && escapeToTopIfFramed()) return new Promise<PiAuthResult>(() => {}) // 문서가 곧 이동한다
  if (authInFlight && !options?.fresh) return authInFlight

  const attempt: Promise<PiAuthResult> = (async () => {
    const Pi = await ensurePiInitialized()
    return Pi.authenticate(SCOPES, onIncompletePaymentFound)
  })()
  authInFlight = attempt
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
    const auth = await authenticateWithPi()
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
