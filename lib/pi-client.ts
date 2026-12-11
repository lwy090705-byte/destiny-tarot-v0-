'use client'

import { piAuthFetch } from '@/lib/pi-session-client'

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

export async function ensurePiInitialized(): Promise<PiSDK> {
  await loadPiSdk()

  if (!initPromise) {
    initPromise = (async () => {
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
  }

  await initPromise

  const Pi = window.Pi
  if (!Pi) {
    throw new Error('Pi SDK is not available after init')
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
 * Shared in-flight auth: the app boot (`PiAuthProvider`) and the checkout both
 * ask for a Pi session. Calling `Pi.authenticate` twice while the first request
 * is still open makes the SDK wait forever, so the second caller joins the
 * first instead of starting its own.
 */
let authInFlight: Promise<PiAuthResult> | null = null

export function authenticateWithPi(): Promise<PiAuthResult> {
  if (authInFlight) return authInFlight
  authInFlight = (async () => {
    const Pi = await ensurePiInitialized()
    return Pi.authenticate(SCOPES, onIncompletePaymentFound)
  })().finally(() => {
    authInFlight = null
  })
  return authInFlight
}
