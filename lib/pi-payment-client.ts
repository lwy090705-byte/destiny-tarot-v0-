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
  abandonPiAuth,
  ensurePiPaymentsConsent,
  ensurePiInitialized,
  getIncompletePaymentCount,
  isPiNetShellPage,
  rememberPiConsent,
  settlePendingIncompletePayments,
} from '@/lib/pi-client'
import { createPiStepTrace, type PiStepTrace } from '@/lib/pi-step-trace'
import { isPiBrowserEnvironment } from '@/lib/pi-browser'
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
 * failure can be identified at a glance:
 *
 *   PI_AUTH_FAILED · [step=auth 45.0s] Pi sign-in timed out (45s 한도) · 경과 sdk-load 0.2s → init 0.0s
 *
 * 단계 이름·경과 시간이 들어가므로 스크린샷 한 장으로 어느 줄에서 멈췄는지 알 수 있다.
 */
export function piPaymentDiagnostic(outcome: PiPaymentOutcome): string {
  if (outcome.ok) return ''
  const detail = (outcome.detail ?? '').replace(/\s+/g, ' ').trim().slice(0, 300)
  return detail ? `${outcome.code} · ${detail}` : outcome.code
}

/**
 * A page whose `document.referrer` is a `*.pinet.com` URL is treated by the Pi
 * SDK as a PiNet-hosted app: `createPayment` throws 'Method unsupported in
 * PiNet' regardless of scopes, so the checkout must not open the wallet there.
 * (Verified against sdk.minepi.com/pi-sdk.js on 2026-12-11.)
 *
 * Pi Browser 1.19 실측(2026-12-16): 본진을 주소창으로 열면 `document.referrer`
 * 는 app-cdn 컨테이너라 이 검사에 걸리지 않고, 8위 App Studio 셸의 iframe 으로 들어온
 * 경우에만 걸린다. 셸 안이면 `결제하기`·`π 로그인`을 누를 때 UI 단에서
 * `escapePiNetShellToMainSite()` 가 최상위 창을 본진으로 넘기므로, 이 검사는
 * "셸이 남아 있는데 결제가 들어온 경우"의 마지막 안전망이다.
 * 컨테이너(`app-cdn.minepi.com`) iframe 에서는 절대 최상위로 나가지 않는다 — 나가면
 * Pi 브릿지가 끊긴다.
 */
function isPiNetReferrer(): boolean {
  return isPiNetShellPage()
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

/** 인증 단계 이름 — 어느 하위 단계에서 막혔는지 `detail` 에 그대로 쓴다. */
function authStepLabel(step: 'sdk-load' | 'init' | 'auth' | 'none'): string {
  if (step === 'auth') return 'authenticate'
  if (step === 'none') return 'scope'
  return step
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
async function preparePaymentSession(trace: PiStepTrace): Promise<PiPaymentFailure | null> {
  if (isPiNetReferrer()) {
    return {
      ok: false,
      code: 'PI_PINET_PAGE',
      status: 0,
      detail: trace.fail('pinet', 'PiNet-hosted page (document.referrer is pinet.com)'),
    }
  }
  trace.mark('precheck')

  // `ensurePiPaymentsConsent` returns the consent already granted in this
  // document without asking again, so this costs nothing on a retry — and it
  // hands back the access token we mirror into our own session below.
  // 결제 직전 인증은 **단독 1회** — `Pi.authenticate(['username', 'payments'], …)`.
  const consent = await withTimeout(ensurePiPaymentsConsent(trace), AUTH_STEP_MS, null)
  if (!consent) {
    // 응답 없이 끝난 인증 시도가 다음 시도를 막지 않게 슬롯을 비운다.
    abandonPiAuth()
    return {
      ok: false,
      code: 'PI_AUTH_FAILED',
      status: 0,
      detail: trace.fail(
        'auth',
        `Pi sign-in timed out (${Math.round(AUTH_STEP_MS / 1000)}s 한도, Pi Browser 응답 없음)`
      ),
    }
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
      detail: trace.fail(authStepLabel(consent.step), message || 'payments scope not granted'),
    }
  }
  trace.mark('consent')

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
      trace.mark(data?.sessionToken ? 'session' : 'session-empty')
    } catch {
      trace.mark('session-fail')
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
  finish: (outcome: PiPaymentOutcome) => void,
  trace: PiStepTrace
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
    if (response.ok) {
      trace.mark('approve')
      return
    }

    const data = await readJson(response)
    const code = typeof data?.code === 'string' ? data.code : 'APPROVE_FAILED'
    const detail = typeof data?.error === 'string' ? data.error : undefined

    if (FATAL_APPROVAL_CODES.has(code) || response.status === 401 || response.status === 403) {
      void cancelOnServer(paymentId)
      finish({
        ok: false,
        code,
        status: response.status,
        detail: trace.fail(`approve-${response.status}`, detail ?? code),
      })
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
  finish: (outcome: PiPaymentOutcome) => void,
  trace: PiStepTrace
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
      trace.mark('complete+grant')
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

    finish({
      ok: false,
      code,
      status: response.status,
      detail: trace.fail(`complete-${response.status}`, detail ?? code),
    })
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
  /**
   * 방금 이 클릭 안에서 끝난 Pi 인증 결과(`signIn()` 의 `auth`).
   *
   * `결제하기` 한 번으로 로그인 → 결제가 이어지게 만들면서 `Pi.authenticate`를
   * 두 번 열지 않기 위한 값이다. 넘어오면 그 동의를 이 모듈의 `lib/pi-client`
   * 사본에 기억시켜 `preparePaymentSession` 이 인증을 다시 열지 않고 곧바로
   * 서버 세션 동기화 → `Pi.createPayment`로 간다.
   */
  auth?: PiAuthResult | null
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
  // 단계별 경과 시간 — 실패하면 이 기록이 그대로 `detail` 에 들어간다.
  const trace = createPiStepTrace()

  const product = resolvePiProduct(params.productId)
  if (!product) {
    return {
      ok: false,
      code: 'UNKNOWN_PRODUCT',
      status: 400,
      detail: trace.fail('product', `unknown productId=${params.productId}`),
    }
  }

  const amount = resolvePaymentAmount(product, params.amountPi)
  if (amount === null) {
    return {
      ok: false,
      code: 'AMOUNT_INVALID',
      status: 400,
      detail: trace.fail('amount', `amountPi=${String(params.amountPi ?? '')} 허용 범위 밖`),
    }
  }
  trace.mark('product')

  if (!isPiBrowserEnvironment()) {
    return {
      ok: false,
      code: 'PI_BROWSER_REQUIRED',
      status: 0,
      detail: trace.fail(
        'pi-browser',
        `Pi Browser가 아님 (window.Pi=${typeof window !== 'undefined' && window.Pi ? 'yes' : 'no'}, ua=${(typeof navigator !== 'undefined' ? navigator.userAgent : '').slice(0, 40)})`
      ),
    }
  }
  trace.mark('pi-browser')

  // 같은 클릭 안에서 이미 끝난 인증이 있으면 그 동의를 그대로 쓴다 — 이게 없으면
  // 방금 로그인한 사용자에게 인증 창이 한 번 더 뜨거나(사본이 달라 동의를 모름)
  // 브릿지가 꼬인다. `Pi.authenticate`는 결제 전체에서 **이 한 번** 뿐이다.
  if (params.auth?.accessToken) {
    rememberPiConsent(params.auth)
    trace.mark('consent-reused')
  }

  // Ensure the Pi SDK itself can start a payment here (payments scope consent,
  // not a PiNet page), then link the Pi uid to the profile so the server can
  // deliver the product.
  const sessionFailure = await preparePaymentSession(trace)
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
    trace.mark('link-status-fail')
    /* fall back to the nickname handed in */
  }
  trace.mark('link-status')

  if (!nickname) {
    return {
      ok: false,
      code: 'PROFILE_NOT_LINKED',
      status: 409,
      detail: trace.fail('profile', '이 Pi 계정에 연결된 앱 닉네임이 없음'),
    }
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
      detail: trace.fail('link', link.error || link.code || '프로필 연결 실패'),
    }
  }
  trace.mark('link')

  // Anything the SDK already reported as paid-but-not-completed has to be
  // closed first: while it is open the SDK will not start a new payment.
  await withTimeout(settlePendingIncompletePayments(8_000), 9_000, undefined)
  trace.mark('settle')

  let Pi: PiSDK
  try {
    Pi = await ensurePiInitialized(trace)
  } catch (error) {
    console.warn('[pi-payment] SDK unavailable', error)
    return {
      ok: false,
      code: 'PI_SDK_UNAVAILABLE',
      status: 0,
      detail: trace.fail(
        'sdk-load',
        error instanceof Error ? error.message : 'Pi SDK를 불러오지 못했습니다'
      ),
    }
  }
  if (!Pi) {
    return {
      ok: false,
      code: 'PI_SDK_UNAVAILABLE',
      status: 0,
      detail: trace.fail('sdk-load', 'Pi SDK is not available'),
    }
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
    const arm = (ms: number, code: string, detail: () => string) => {
      window.clearTimeout(timeoutId)
      timeoutId = window.setTimeout(() => {
        finish({ ok: false, code, status: 0, detail: detail() })
      }, ms)
    }
    arm(WALLET_OPEN_MS, 'STALLED', () =>
      trace.fail('wallet', `Pi Wallet이 ${WALLET_OPEN_MS / 1000}초 안에 열리지 않음 (createPayment 호출됨)`)
    )

    const startPayment = () => {
      const incompleteBefore = getIncompletePaymentCount()
      let walletOpened = false

      const markWalletOpened = () => {
        if (walletOpened) return
        walletOpened = true
        window.clearTimeout(firstCallbackTimer)
        trace.mark('wallet-open')
        arm(TOTAL_MS, 'TIMEOUT', () =>
          trace.fail('pay', `결제 완료 대기 ${TOTAL_MS / 1000}초 초과 (월렛은 열렸음)`)
        )
      }

      trace.mark('createPayment')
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
              trace.mark('approve-cb')
              void requestApproval(paymentId, finish, trace)
            },
            onReadyForServerCompletion: (paymentId, txid) => {
              markWalletOpened()
              trace.mark('complete-cb')
              void requestCompletion(paymentId, txid, finish, trace)
            },
            onCancel: () => {
              markWalletOpened()
              finish({
                ok: false,
                code: 'CANCELLED',
                status: 0,
                detail: trace.fail('wallet', '사용자가 결제를 취소함'),
              })
            },
            onError: (error) => {
              markWalletOpened()
              finish({
                ok: false,
                code: 'PI_ERROR',
                status: 0,
                detail: trace.fail(
                  'createPayment',
                  error instanceof Error ? error.message : 'Pi SDK onError (이유 없음)'
                ),
              })
            },
          }
        )
      } catch (error) {
        finish({
          ok: false,
          code: 'PI_ERROR',
          status: 0,
          detail: trace.fail(
            'createPayment',
            error instanceof Error ? error.message : 'Pi.createPayment가 동기 throw'
          ),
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
