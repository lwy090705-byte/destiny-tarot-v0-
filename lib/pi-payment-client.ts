'use client'

/**
 * Browser-side Pi payment flow:
 *   Pi.createPayment → /api/pi/approve → (user pays in Pi Wallet)
 *                    → /api/pi/complete → server delivers the product.
 *
 * Nothing is delivered on the client: the server re-reads the payment from Pi
 * and grants premium/points with the service role.
 *
 * 2026-12-11 (v14): every step now has a deadline. Before this, a payment that
 * the Pi SDK refused to start (typically because an earlier payment had been
 * paid on-chain but never completed) left the button on "결제를 처리하는 중…"
 * with no wallet and no error. Each await is capped now, and an unfinished
 * payment that the SDK reports is completed/cancelled before we retry once.
 *
 * 2026-12-11 (v16): `Pi.createPayment` needs the SDK's own consent for the
 * current document (`payments` scope), which our server session does not
 * provide. The old code skipped `Pi.authenticate` whenever a server session
 * existed, so every checkout after a reload threw
 * 'Cannot create a payment without "payments" scope' — shown as the generic
 * "결제에 실패했습니다". The checkout now always obtains the SDK consent first
 * and refuses early (with its own code) on a PiNet-hosted page, where the SDK
 * throws 'Method unsupported in PiNet" for createPayment.
 */
import {
  ensurePiPaymentsConsent,
  ensurePiInitialized,
  getIncompletePaymentCount,
  settlePendingIncompletePayments,
} from '@/lib/pi-client'
import { isPiBrowserEnvironment } from '@/lib/pi-browser'
import { escapeToTopIfFramed } from '@/lib/iframe-escape'
import { linkPiToAppNickname } from '@/lib/link-pi-client'
import { piAuthHeaders, setPiSessionToken } from '@/lib/pi-session-client'
import {
  normalizePiAmount,
  piProductMemo,
  resolvePiProduct,
  type PiProduct,
} from '@/lib/pi-products'

export type PiPaymentSuccess = {
  ok: true
  paymentId: string
  productId: string
  kind: string
  amount: number
  nickname: string | null
  premiumType: string | null
  premiumExpiresAt: string | null
  pointsAdded: number | null
  alreadyCompleted: boolean
}

export type PiPaymentFailure = {
  ok: false
  code: string
  status: number
  detail?: string
}

export type PiPaymentOutcome = PiPaymentSuccess | PiPaymentFailure

/** Approval errors that will never succeed on retry — cancel and show them. */
const FATAL_APPROVAL_CODES = new Set([
  'PI_SESSION_REQUIRED',
  'PI_API_KEY_MISSING',
  'SERVICE_ROLE_MISSING',
  'PROFILE_NOT_LINKED',
  'PROFILE_LOOKUP_FAILED',
  'UNKNOWN_PRODUCT',
  'AMOUNT_MISMATCH',
  'AMOUNT_INVALID',
  'AMOUNT_TOO_SMALL',
  'DIRECTION_INVALID',
  'NETWORK_MISMATCH',
  'INVALID_PAYMENT_ID',
  'ORIGIN_REJECTED',
])

/** How long one server call may take before we stop waiting for it. */
const SERVER_STEP_MS = 10_000
/**
 * How long `Pi.authenticate` may wait for the Pi Browser consent sheet / bridge.
 *
 * 15초는 너무 짧았다 — Pi Browser가 인증 창을 띄우고 응답을 돌려주기까지 그보다
 * 오래 걸리는 단말이 있어 `PI_AUTH_FAILED · Pi sign-in timed out`로 끝났다.
 * `햄찌팡!`(`repos/Hamjjipang/lib/pi-sdk.ts`)은 인증에 120초를 두고 기다린다.
 * (부팅에서는 이제 인증을 아예 시작하지 않으므로, 이 시간은 사용자가 결제 버튼을
 *  누른 그 제스처 안에서만 흐른다.)
 */
const AUTH_STEP_MS = 45_000
/** Whole checkout, from tap to outcome. */
const TOTAL_MS = 120_000
/** How long the wallet may take to open before we call it unresponsive. */
const WALLET_OPEN_MS = 20_000
/** If the wallet has not opened by then, check whether an old payment blocked it. */
const FIRST_CALLBACK_MS = 8_000

export function piPaymentErrorKey(code: string): string {
  switch (code) {
    case 'PI_SESSION_REQUIRED':
    case 'UID_MISMATCH':
    case 'PI_AUTH_FAILED':
      return 'payment.authRequired'
    case 'PI_SCOPES_MISSING':
      return 'payment.scopesMissing'
    case 'PI_PINET_PAGE':
      return 'payment.pinetBlocked'
    case 'PROFILE_NOT_LINKED':
    case 'PROFILE_LINK_FAILED':
      return 'payment.profileRequired'
    case 'PROFILE_LINK_CONFLICT':
      return 'payment.profileConflict'
    case 'PI_BROWSER_REQUIRED':
    case 'PI_SDK_UNAVAILABLE':
      return 'payment.piBrowserRequired'
    case 'PI_API_KEY_MISSING':
    case 'SERVICE_ROLE_MISSING':
      return 'payment.notConfigured'
    case 'CANCELLED':
      return 'payment.cancelled'
    case 'GRANT_FAILED':
    case 'PAYMENT_ALREADY_COMPLETED':
      return 'payment.grantPending'
    case 'AMOUNT_MISMATCH':
    case 'UNKNOWN_PRODUCT':
      return 'payment.amountMismatch'
    case 'STALLED':
      return 'payment.stalled'
    case 'TIMEOUT':
      return 'payment.failed'
    default:
      return 'payment.failed'
  }
}

/**
 * Short, language-neutral diagnostic shown under the error message so the next
 * failure can be identified at a glance: `PI_ERROR · Method unsupported in PiNet`.
 */
export function piPaymentDiagnostic(outcome: PiPaymentOutcome): string {
  if (outcome.ok) return ''
  const detail = (outcome.detail ?? '').replace(/\s+/g, ' ').trim().slice(0, 140)
  return detail ? `${outcome.code} · ${detail}` : outcome.code
}

/**
 * A page whose `document.referrer` is a `*.pinet.com` URL is treated by the Pi
 * SDK as a PiNet-hosted app: `createPayment` throws 'Method unsupported in
 * PiNet' regardless of scopes, so the checkout must not open the wallet there.
 * (Verified against sdk.minepi.com/pi-sdk.js on 2026-12-11.)
 */
function isPiNetReferrer(): boolean {
  if (typeof document === 'undefined') return false
  const referrer = document.referrer
  if (!referrer) return false
  try {
    return /(^|\.)pinet\.com$/i.test(new URL(referrer).hostname)
  } catch {
    return false
  }
}

function withTimeout<T>(promise: Promise<T>, ms: number, fallback: T): Promise<T> {
  return new Promise<T>((resolve) => {
    let done = false
    const timer = window.setTimeout(() => {
      if (done) return
      done = true
      resolve(fallback)
    }, ms)
    promise.then(
      (value) => {
        if (done) return
        done = true
        window.clearTimeout(timer)
        resolve(value)
      },
      () => {
        if (done) return
        done = true
        window.clearTimeout(timer)
        resolve(fallback)
      }
    )
  })
}

/** fetch() with the Pi session headers and a hard deadline (null when it fails). */
async function fetchWithTimeout(
  input: RequestInfo | URL,
  init: RequestInit,
  ms: number
): Promise<Response | null> {
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), ms)
  try {
    return await fetch(input, {
      ...init,
      credentials: 'include',
      headers: piAuthHeaders(init.headers),
      signal: controller.signal,
    })
  } catch {
    return null
  } finally {
    window.clearTimeout(timer)
  }
}

async function readJson(response: Response): Promise<Record<string, unknown> | null> {
  try {
    const data = (await response.json()) as unknown
    if (data && typeof data === 'object') return data as Record<string, unknown>
  } catch {
    /* ignore */
  }
  return null
}

/**
 * Make sure this document can run `Pi.createPayment`:
 *
 *  a) the Pi SDK must hold its own consent for the `payments` scope in *this*
 *     document. An existing server session (cookie / stored token) is not
 *     enough: the SDK starts every page load with `consentedScopes = null` and
 *     `createPayment` throws 'Cannot create a payment without "payments"
 *     scope'. The consent request is silent once Pi has recorded it.
 *  b) a PiNet-hosted page (`*.pinet.com` referrer) can never start a payment —
 *     the SDK answers 'Method unsupported in PiNet', so we stop before opening
 *     the wallet instead of showing a generic failure.
 *
 * Returns the failure to show, or null when the checkout may continue.
 */
async function preparePaymentSession(): Promise<PiPaymentFailure | null> {
  if (isPiNetReferrer()) {
    return {
      ok: false,
      code: 'PI_PINET_PAGE',
      status: 0,
      detail: 'PiNet-hosted page (document.referrer is pinet.com)',
    }
  }

  // `ensurePiPaymentsConsent` returns the consent already granted in this
  // document without asking again, so this costs nothing on a retry — and it
  // hands back the access token we mirror into our own session below.
  const consent = await withTimeout(ensurePiPaymentsConsent(), AUTH_STEP_MS, null)
  if (!consent) {
    return { ok: false, code: 'PI_AUTH_FAILED', status: 0, detail: 'Pi sign-in timed out' }
  }

  if (!consent.ok) {
    const message = (consent.error ?? '').trim()
    const code = /pinet/i.test(message)
      ? 'PI_PINET_PAGE'
      : /cancel/i.test(message)
        ? 'CANCELLED'
        : consent.accessToken
          ? 'PI_SCOPES_MISSING'
          : 'PI_AUTH_FAILED'
    return {
      ok: false,
      code,
      status: 0,
      detail: message || 'payments scope not granted',
    }
  }

  // Refresh our own session with the token that just came back, so the approve
  // route sees the same user (Pi Browser WebViews often drop Set-Cookie).
  if (consent.accessToken) {
    try {
      const response = await fetchWithTimeout(
        '/api/pi/auth',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ accessToken: consent.accessToken }),
        },
        SERVER_STEP_MS
      )
      const data = response ? ((await readJson(response)) as { sessionToken?: string } | null) : null
      if (data?.sessionToken) setPiSessionToken(data.sessionToken)
    } catch {
      /* approve will answer PI_SESSION_REQUIRED if this really failed */
    }
  }

  return null
}

async function cancelOnServer(paymentId: string): Promise<void> {
  try {
    await fetchWithTimeout(
      '/api/pi/cancel',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentId }),
      },
      6_000
    )
  } catch {
    /* best effort */
  }
}

async function requestApproval(
  paymentId: string,
  finish: (outcome: PiPaymentOutcome) => void
): Promise<void> {
  try {
    const response = await fetchWithTimeout(
      '/api/pi/approve',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentId }),
      },
      SERVER_STEP_MS
    )
    if (!response) {
      // Unreachable server: the SDK retries this callback ~every 10s. Keep the
      // wallet open instead of cancelling a payment the user can still pay.
      console.warn('[pi-payment] approval request timed out, SDK will retry')
      return
    }
    if (response.ok) return

    const data = await readJson(response)
    const code = typeof data?.code === 'string' ? data.code : 'APPROVE_FAILED'
    const detail = typeof data?.error === 'string' ? data.error : undefined

    if (FATAL_APPROVAL_CODES.has(code) || response.status === 401 || response.status === 403) {
      void cancelOnServer(paymentId)
      finish({ ok: false, code, status: response.status, detail })
      return
    }

    // Transient (network, Pi 5xx): the SDK retries this callback ~every 10s.
    console.warn('[pi-payment] approval failed, SDK will retry', code, response.status)
  } catch (error) {
    console.warn(
      '[pi-payment] approval request error, SDK will retry',
      error instanceof Error ? error.message : 'error'
    )
  }
}

async function requestCompletion(
  paymentId: string,
  txid: string,
  finish: (outcome: PiPaymentOutcome) => void
): Promise<void> {
  try {
    const response = await fetchWithTimeout(
      '/api/pi/complete',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentId, txid }),
      },
      SERVER_STEP_MS
    )
    if (!response) {
      console.warn('[pi-payment] completion request timed out, SDK will retry')
      return
    }

    const data = await readJson(response)

    if (response.ok && data?.ok === true) {
      finish({
        ok: true,
        paymentId,
        productId: typeof data.productId === 'string' ? data.productId : '',
        kind: typeof data.kind === 'string' ? data.kind : '',
        amount: Number(data.amount) || 0,
        nickname: typeof data.nickname === 'string' ? data.nickname : null,
        premiumType: typeof data.premiumType === 'string' ? data.premiumType : null,
        premiumExpiresAt:
          typeof data.premiumExpiresAt === 'string' ? data.premiumExpiresAt : null,
        pointsAdded: typeof data.pointsAdded === 'number' ? data.pointsAdded : null,
        alreadyCompleted: data.alreadyCompleted === true,
      })
      return
    }

    const code = typeof data?.code === 'string' ? data.code : 'COMPLETE_FAILED'
    const detail = typeof data?.error === 'string' ? data.error : undefined

    // Network / Pi hiccups: keep the promise open, the SDK calls this callback
    // again ~every 10s until the completion timer ends.
    if (response.status === 0 || response.status === 502 || response.status === 503) {
      console.warn('[pi-payment] completion failed, SDK will retry', code, response.status)
      return
    }

    finish({ ok: false, code, status: response.status, detail })
  } catch (error) {
    console.warn(
      '[pi-payment] completion request error, SDK will retry',
      error instanceof Error ? error.message : 'error'
    )
  }
}

export type StartPiPaymentParams = {
  /** Catalog product id: `premium:monthly`, `points:500`, `donation`, `points:custom`. */
  productId: string
  /** Required for range-priced products (donation / custom points). */
  amountPi?: number
  /** App nickname — linked to the Pi uid before paying so the server can deliver. */
  nickname?: string
}

export function resolvePaymentAmount(
  product: PiProduct,
  amountPi?: number
): number | null {
  if (product.amountPi > 0) return product.amountPi
  const amount = normalizePiAmount(Number(amountPi))
  if (amount <= 0) return null
  const min = product.minAmountPi ?? 0
  const max = product.maxAmountPi ?? Number.POSITIVE_INFINITY
  if (amount < min || amount > max) return null
  return amount
}

/** Opens the Pi Wallet payment flow and resolves once the server delivered. */
export async function payWithPi(params: StartPiPaymentParams): Promise<PiPaymentOutcome> {
  // iframe 안(8위 셸)이면 Pi 결제가 안 되므로, 지금 누른 제스처로 최상위 창을 본진으로 넘긴다.
  // (첫 await 앞이어야 제스처가 살아 있다.)
  if (escapeToTopIfFramed()) {
    return { ok: false, code: 'PI_BROWSER_REQUIRED', status: 0 } // 화면은 곧 최상위로 이동한다
  }

  const product = resolvePiProduct(params.productId)
  if (!product) {
    return { ok: false, code: 'UNKNOWN_PRODUCT', status: 400 }
  }

  const amount = resolvePaymentAmount(product, params.amountPi)
  if (amount === null) {
    return { ok: false, code: 'AMOUNT_INVALID', status: 400 }
  }

  if (!isPiBrowserEnvironment()) {
    return { ok: false, code: 'PI_BROWSER_REQUIRED', status: 0 }
  }

  // Ensure the Pi SDK itself can start a payment here (payments scope consent,
  // not a PiNet page), then link the Pi uid to the profile so the server can
  // deliver the product.
  const sessionFailure = await preparePaymentSession()
  if (sessionFailure) return sessionFailure

  // The profile already bound to this Pi uid is the one that receives points,
  // so its nickname wins over whatever this browser has in localStorage (the
  // App Studio app and the main site keep separate storage).
  let nickname = params.nickname?.trim() ?? ''
  try {
    const status = await fetchWithTimeout(
      '/api/profile/link-pi',
      { method: 'GET', cache: 'no-store' },
      SERVER_STEP_MS
    )
    if (status?.ok) {
      const data = (await readJson(status)) as {
        authenticated?: boolean
        linked_nickname?: string | null
      } | null
      const linked = data?.authenticated ? (data.linked_nickname ?? '').trim() : ''
      if (linked) nickname = linked
    }
  } catch {
    /* fall back to the nickname handed in */
  }

  if (!nickname) {
    return { ok: false, code: 'PROFILE_NOT_LINKED', status: 409 }
  }

  const link = await withTimeout(linkPiToAppNickname(nickname), SERVER_STEP_MS + 2_000, {
    ok: false,
    status: 0,
    code: 'PROFILE_LINK_TIMEOUT',
    error: 'Profile link timed out',
  })
  if (!link.ok) {
    // /api/pi/approve refuses a payment whose Pi uid is not linked to a
    // profile (409 PROFILE_NOT_LINKED), and that refusal reaches us only
    // after the Pi Wallet has already opened — where it sits on the payment
    // countdown until it expires. Stop before opening the wallet and say why.
    const conflict =
      link.code === 'NICKNAME_ALREADY_LINKED' || link.code === 'UID_ALREADY_LINKED'
    const code =
      link.code === 'PI_SESSION_REQUIRED'
        ? 'PI_SESSION_REQUIRED'
        : conflict
          ? 'PROFILE_LINK_CONFLICT'
          : 'PROFILE_LINK_FAILED'
    return {
      ok: false,
      code,
      status: link.status,
      detail: link.error,
    }
  }

  // Anything the SDK already reported as paid-but-not-completed has to be
  // closed first: while it is open the SDK will not start a new payment.
  await withTimeout(settlePendingIncompletePayments(8_000), 9_000, undefined)

  let Pi: PiSDK
  try {
    Pi = await withTimeout(ensurePiInitialized(), AUTH_STEP_MS, null as unknown as PiSDK)
    if (!Pi) {
      return { ok: false, code: 'PI_SDK_UNAVAILABLE', status: 0 }
    }
  } catch (error) {
    console.warn('[pi-payment] SDK unavailable', error)
    return { ok: false, code: 'PI_SDK_UNAVAILABLE', status: 0 }
  }

  return new Promise<PiPaymentOutcome>((resolve) => {
    let settled = false
    let timeoutId = 0
    let firstCallbackTimer = 0
    let retriedAfterIncomplete = false

    const finish = (outcome: PiPaymentOutcome) => {
      if (settled) return
      settled = true
      window.clearTimeout(timeoutId)
      window.clearTimeout(firstCallbackTimer)
      resolve(outcome)
    }

    // Safety nets: the wallet has 20s to open (a payment that never opens is
    // the hang the operator reported), then the user gets 2 minutes to pay.
    // Either way the button never stays on "처리하는 중" without a reason.
    const arm = (ms: number, code: string) => {
      window.clearTimeout(timeoutId)
      timeoutId = window.setTimeout(() => {
        finish({ ok: false, code, status: 0 })
      }, ms)
    }
    arm(WALLET_OPEN_MS, 'STALLED')

    const startPayment = () => {
      const incompleteBefore = getIncompletePaymentCount()
      let walletOpened = false

      const markWalletOpened = () => {
        if (walletOpened) return
        walletOpened = true
        window.clearTimeout(firstCallbackTimer)
        arm(TOTAL_MS, 'TIMEOUT')
      }

      try {
        Pi.createPayment(
          {
            amount,
            memo: piProductMemo(product),
            metadata: { productId: product.id },
          },
          {
            onReadyForServerApproval: (paymentId) => {
              markWalletOpened()
              void requestApproval(paymentId, finish)
            },
            onReadyForServerCompletion: (paymentId, txid) => {
              markWalletOpened()
              void requestCompletion(paymentId, txid, finish)
            },
            onCancel: () => {
              markWalletOpened()
              finish({ ok: false, code: 'CANCELLED', status: 0 })
            },
            onError: (error) => {
              markWalletOpened()
              finish({
                ok: false,
                code: 'PI_ERROR',
                status: 0,
                detail: error instanceof Error ? error.message : undefined,
              })
            },
          }
        )
      } catch (error) {
        finish({
          ok: false,
          code: 'PI_ERROR',
          status: 0,
          detail: error instanceof Error ? error.message : undefined,
        })
        return
      }

      // The SDK opens the wallet through the second callback at the latest, so
      // silence here means the payment never started. If an unfinished payment
      // showed up in the meantime, settle it and try exactly once more.
      firstCallbackTimer = window.setTimeout(() => {
        if (settled || walletOpened) return
        const blockedByIncomplete =
          getIncompletePaymentCount() > incompleteBefore && !retriedAfterIncomplete
        if (!blockedByIncomplete) return
        retriedAfterIncomplete = true
        void (async () => {
          await settlePendingIncompletePayments(8_000)
          if (!settled) startPayment()
        })()
      }, FIRST_CALLBACK_MS)
    }

    startPayment()
  })
}
