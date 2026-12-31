/**
 * Server-only Pi Payments helpers (Pi Platform API + entitlement delivery).
 *
 * Security model:
 *  - The browser never decides price or what was purchased. It sends a Pi
 *    payment id; every call here re-reads the payment from the Pi Platform API
 *    and re-derives the product from `lib/pi-products.ts`.
 *  - `PI_API_KEY` is server-only. When it is missing every payment route fails
 *    closed with 503 instead of approving anything.
 *  - Entitlements (premium subscription / points) are written with the Supabase
 *    service role. The browser cannot grant them.
 */
import { createSupabaseAdmin, hasSupabaseServiceRole } from '@/lib/supabase-admin'
import {
  computePremiumExpiresAtFromExisting,
  type PremiumType,
} from '@/lib/premium-plans'
import {
  isRangedPiProduct,
  pointsForPiAmount,
  resolvePiProduct,
  type PiProduct,
} from '@/lib/pi-products'

const DEFAULT_PI_API_BASE = 'https://api.minepi.com'

/** Pi Platform payment object (subset of PaymentDTO we rely on). */
export type PiPlatformPayment = {
  identifier: string
  user_uid?: string
  amount?: number
  memo?: string
  metadata?: Record<string, unknown> | string | null
  direction?: 'user_to_app' | 'app_to_user' | string
  created_at?: string
  network?: string
  status?: {
    developer_approved?: boolean
    transaction_verified?: boolean
    developer_completed?: boolean
    cancelled?: boolean
    user_cancelled?: boolean
  } | null
  transaction?: null | {
    txid?: string
    verified?: boolean
    _link?: string
  }
}

export type PiProductGrant = {
  nickname: string | null
  premiumType?: PremiumType | null
  premiumExpiresAt?: string | null
  pointsAdded?: number | null
}

export type PiPaymentRecordStatus =
  | 'approved'
  | 'completed'
  | 'grant_failed'
  | 'needs_review'
  | 'cancelled'

export type PiPaymentRecordRow = {
  identifier: string
  pi_uid: string
  nickname: string | null
  product_id: string
  kind: string
  amount: number
  txid: string | null
  status: PiPaymentRecordStatus
  network: string | null
  error: string | null
  completed_at: string | null
}

type PiApiResult<T> =
  | { ok: true; status: number; data: T }
  | { ok: false; status: number; error: string; data: unknown }

export function isPiPaymentsConfigured(): boolean {
  return Boolean(process.env.PI_API_KEY?.trim())
}

export function piApiBaseUrl(): string {
  const configured = process.env.PI_API_BASE_URL?.trim()
  return (configured || DEFAULT_PI_API_BASE).replace(/\/+$/, '')
}

/**
 * Network every payment must be on. Sandbox payments are made on the Pi
 * Testnet; live payments on the Pi Network. A mismatch is rejected so a
 * testnet payment can never unlock a production entitlement.
 */
export function expectedPiNetwork(): 'Pi Network' | 'Pi Testnet' {
  const configured = process.env.PI_PAYMENT_NETWORK?.trim().toLowerCase()
  if (configured === 'testnet' || configured === 'pi testnet') return 'Pi Testnet'
  if (configured === 'mainnet' || configured === 'pi network') return 'Pi Network'
  return process.env.NEXT_PUBLIC_PI_SANDBOX === 'true' ? 'Pi Testnet' : 'Pi Network'
}

const PAYMENT_ID_PATTERN = /^[A-Za-z0-9_-]{6,128}$/

export function isValidPiPaymentId(value: unknown): value is string {
  return typeof value === 'string' && PAYMENT_ID_PATTERN.test(value.trim())
}

function readPiError(payload: unknown): string | null {
  if (!payload || typeof payload !== 'object') return null
  const record = payload as Record<string, unknown>
  for (const key of ['error', 'message', 'error_message', 'detail']) {
    const value = record[key]
    if (typeof value === 'string' && value.trim()) return value.trim().slice(0, 300)
  }
  return null
}

async function piApiRequest<T>(
  path: string,
  init: RequestInit = {}
): Promise<PiApiResult<T>> {
  const key = process.env.PI_API_KEY?.trim()
  if (!key) {
    return { ok: false, status: 503, error: 'PI_API_KEY is not configured', data: null }
  }

  const headers: Record<string, string> = {
    Authorization: `Key ${key}`,
  }
  if (init.body) headers['Content-Type'] = 'application/json'

  try {
    const response = await fetch(`${piApiBaseUrl()}${path}`, {
      ...init,
      headers,
      cache: 'no-store',
    })
    const text = await response.text().catch(() => '')
    let payload: unknown = null
    if (text) {
      try {
        payload = JSON.parse(text)
      } catch {
        payload = text.slice(0, 500)
      }
    }

    if (!response.ok) {
      return {
        ok: false,
        status: response.status,
        error: readPiError(payload) ?? `Pi API request failed (${response.status})`,
        data: payload,
      }
    }

    return { ok: true, status: response.status, data: payload as T }
  } catch (error) {
    return {
      ok: false,
      status: 0,
      error: error instanceof Error ? error.message : 'Pi API network error',
      data: null,
    }
  }
}

export function getPiPayment(paymentId: string): Promise<PiApiResult<PiPlatformPayment>> {
  return piApiRequest<PiPlatformPayment>(`/v2/payments/${encodeURIComponent(paymentId)}`)
}

export function approvePiPayment(paymentId: string): Promise<PiApiResult<PiPlatformPayment>> {
  return piApiRequest<PiPlatformPayment>(
    `/v2/payments/${encodeURIComponent(paymentId)}/approve`,
    { method: 'POST' }
  )
}

export function completePiPayment(
  paymentId: string,
  txid: string
): Promise<PiApiResult<PiPlatformPayment>> {
  return piApiRequest<PiPlatformPayment>(
    `/v2/payments/${encodeURIComponent(paymentId)}/complete`,
    { method: 'POST', body: JSON.stringify({ txid }) }
  )
}

export function cancelPiPayment(paymentId: string): Promise<PiApiResult<PiPlatformPayment>> {
  return piApiRequest<PiPlatformPayment>(
    `/v2/payments/${encodeURIComponent(paymentId)}/cancel`,
    { method: 'POST' }
  )
}

/** metadata may arrive as an object or a JSON string. */
export function readPiPaymentMetadata(
  payment: PiPlatformPayment
): Record<string, unknown> {
  const metadata = payment.metadata
  if (!metadata) return {}
  if (typeof metadata === 'object') return metadata as Record<string, unknown>
  if (typeof metadata === 'string') {
    try {
      const parsed = JSON.parse(metadata) as unknown
      if (parsed && typeof parsed === 'object') {
        return parsed as Record<string, unknown>
      }
    } catch {
      return {}
    }
  }
  return {}
}

export function piPaymentProductId(payment: PiPlatformPayment): string {
  const metadata = readPiPaymentMetadata(payment)
  const value = metadata.productId
  return typeof value === 'string' ? value.trim() : ''
}

export type PiPaymentValidation =
  | { ok: true; product: PiProduct }
  | { ok: false; status: number; code: string; message: string }

/**
 * Verify that the Pi payment belongs to this Pi user and matches a catalog
 * product at the catalog price.
 */
export function validatePiPayment(
  payment: PiPlatformPayment,
  uid: string
): PiPaymentValidation {
  if (!payment || typeof payment.identifier !== 'string' || !payment.identifier) {
    return { ok: false, status: 502, code: 'PAYMENT_INVALID', message: 'Invalid payment object from Pi' }
  }

  if (!payment.user_uid || String(payment.user_uid) !== uid) {
    return {
      ok: false,
      status: 403,
      code: 'UID_MISMATCH',
      message: 'Payment belongs to a different Pi user',
    }
  }

  const status = payment.status ?? {}
  if (status.cancelled || status.user_cancelled) {
    return { ok: false, status: 409, code: 'PAYMENT_CANCELLED', message: 'Payment is cancelled' }
  }

  if (payment.direction && payment.direction !== 'user_to_app') {
    return {
      ok: false,
      status: 400,
      code: 'DIRECTION_INVALID',
      message: 'Only user-to-app payments are accepted',
    }
  }

  const expectedNetwork = expectedPiNetwork()
  if (payment.network && payment.network !== expectedNetwork) {
    return {
      ok: false,
      status: 400,
      code: 'NETWORK_MISMATCH',
      message: `Payment network "${payment.network}" does not match "${expectedNetwork}"`,
    }
  }

  const product = resolvePiProduct(piPaymentProductId(payment))
  if (!product) {
    return { ok: false, status: 400, code: 'UNKNOWN_PRODUCT', message: 'Unknown product in payment metadata' }
  }

  const amount = Number(payment.amount)
  if (!Number.isFinite(amount) || amount <= 0) {
    return { ok: false, status: 400, code: 'AMOUNT_INVALID', message: 'Invalid payment amount' }
  }

  if (isRangedPiProduct(product)) {
    const min = product.minAmountPi ?? 0
    const max = product.maxAmountPi ?? Number.POSITIVE_INFINITY
    if (amount < min || amount > max) {
      return {
        ok: false,
        status: 400,
        code: 'AMOUNT_MISMATCH',
        message: `Amount ${amount} Pi is outside ${min}–${max} Pi`,
      }
    }
    if (pointsForPiAmount(product, amount) <= 0) {
      return { ok: false, status: 400, code: 'AMOUNT_TOO_SMALL', message: 'Amount too small to grant points' }
    }
    return { ok: true, product }
  }

  const paidCents = Math.round(amount * 100)
  const priceCents = Math.round(product.amountPi * 100)
  if (paidCents !== priceCents) {
    return {
      ok: false,
      status: 400,
      code: 'AMOUNT_MISMATCH',
      message: `Payment amount ${amount} Pi does not match ${product.amountPi} Pi`,
    }
  }

  return { ok: true, product }
}

/** Every product delivers something to a profile (premium, points, donation points). */
export function productRequiresLinkedProfile(_product: PiProduct): boolean {
  return true
}

type ProfileRow = {
  nickname: string | null
  premium_started_at: string | null
  premium_expires_at: string | null
  total_points: number | null
}

/** Profile linked to this Pi uid (service role read). */
export async function fetchProfileByPiUid(
  uid: string
): Promise<{ ok: boolean; profile: ProfileRow | null }> {
  if (!hasSupabaseServiceRole()) return { ok: false, profile: null }
  try {
    const admin = createSupabaseAdmin()
    const { data, error } = await admin
      .from('profiles')
      .select('nickname, premium_started_at, premium_expires_at, total_points')
      .eq('pi_uid', uid)
      .limit(1)
      .maybeSingle()

    if (error) {
      console.error('[pi-payments] profile lookup failed', error.message)
      return { ok: false, profile: null }
    }
    return { ok: true, profile: (data as ProfileRow | null) ?? null }
  } catch (error) {
    console.error(
      '[pi-payments] profile lookup error',
      error instanceof Error ? error.message : 'error'
    )
    return { ok: false, profile: null }
  }
}

export type PiGrantResult =
  | ({ ok: true } & PiProductGrant)
  | { ok: false; code: string; message: string }

/**
 * Deliver what the payment bought. Called only after Pi confirmed the
 * server-side completion, and only with the catalog product.
 */
export async function grantPiProduct(
  payment: PiPlatformPayment,
  product: PiProduct,
  uid: string
): Promise<PiGrantResult> {
  if (!hasSupabaseServiceRole()) {
    return {
      ok: false,
      code: 'SERVICE_ROLE_MISSING',
      message: 'SUPABASE_SERVICE_ROLE_KEY is not configured on the server',
    }
  }

  let admin: ReturnType<typeof createSupabaseAdmin>
  try {
    admin = createSupabaseAdmin()
  } catch (error) {
    return {
      ok: false,
      code: 'SERVICE_ROLE_MISSING',
      message: error instanceof Error ? error.message : 'Supabase admin unavailable',
    }
  }

  const { ok: readOk, profile } = await fetchProfileByPiUid(uid)
  if (!readOk) {
    return { ok: false, code: 'PROFILE_LOOKUP_FAILED', message: 'Could not read the linked profile' }
  }
  const nickname = profile?.nickname ? String(profile.nickname) : null

  if (!nickname) {
    return {
      ok: false,
      code: 'PROFILE_NOT_LINKED',
      message: 'No profile is linked to this Pi account',
    }
  }

  if (product.kind === 'premium') {
    const premiumType = product.premiumType
    if (!premiumType) {
      return { ok: false, code: 'PRODUCT_MISCONFIGURED', message: 'Premium product has no type' }
    }

    const nowIso = new Date().toISOString()
    const startedAt = profile?.premium_started_at ?? nowIso
    const expiresAt = computePremiumExpiresAtFromExisting(
      premiumType,
      profile?.premium_expires_at ?? null
    )

    const { data: updated, error: updateError } = await admin
      .from('profiles')
      .update({
        premium_active: true,
        premium_type: premiumType,
        premium_started_at: startedAt,
        premium_expires_at: expiresAt,
      })
      .eq('pi_uid', uid)
      .select('premium_expires_at')
      .maybeSingle()

    if (updateError || !updated) {
      console.error(
        '[pi-payments] premium update failed',
        updateError?.message ?? 'no row updated'
      )
      return { ok: false, code: 'PREMIUM_UPDATE_FAILED', message: 'Could not activate premium' }
    }

    const savedExpiry =
      (updated as { premium_expires_at?: string | null }).premium_expires_at ?? expiresAt

    console.log('[pi-payments] premium granted', {
      nickname,
      premiumType,
      premiumExpiresAt: savedExpiry,
      payment: payment.identifier,
    })

    return {
      ok: true,
      nickname,
      premiumType,
      premiumExpiresAt: savedExpiry ? String(savedExpiry) : null,
    }
  }

  // 2027 맞춤 행운 부적 — 결제가 완료되면 클라이언트가 워터마크 없는
  // 1080×1920 원본 PNG를 열 수 있다. 별도 DB 재화는 적립하지 않고, 서버는
  // Pi 결제 완료 검증과 영수증 기록만 담당한다.
  if (product.kind === 'talisman') {
    console.log('[pi-payments] talisman unlocked', {
      nickname,
      productId: product.id,
      payment: payment.identifier,
    })
    return { ok: true, nickname }
  }

  const points =
    product.points ?? pointsForPiAmount(product, Number(payment.amount) || 0)
  if (points <= 0) {
    return { ok: false, code: 'PRODUCT_MISCONFIGURED', message: 'Points product has no amount' }
  }

  const { error: insertError } = await admin.from('points').insert({
    nickname,
    point_type: product.kind === 'donation' ? 'donation' : 'purchase',
    amount: points,
    description:
      product.kind === 'donation'
        ? `Pi donation ${payment.identifier} · ${product.id}`
        : `Pi payment ${payment.identifier} · ${product.id}`,
  })

  if (insertError) {
    console.error('[pi-payments] points insert failed', insertError.message)
    return { ok: false, code: 'POINTS_INSERT_FAILED', message: 'Could not add points' }
  }

  // `points` ledger is the source of truth for the balance; keep the legacy
  // running total on profiles in sync as well (best effort).
  const currentTotal = Number(profile?.total_points) || 0
  const { error: totalError } = await admin
    .from('profiles')
    .update({ total_points: currentTotal + points })
    .eq('pi_uid', uid)
  if (totalError) {
    console.warn('[pi-payments] total_points update failed', totalError.message)
  }

  console.log('[pi-payments] points granted', {
    nickname,
    points,
    payment: payment.identifier,
  })

  return { ok: true, nickname, pointsAdded: points }
}

function isMissingTable(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false
  if (error.code === '42P01') return true
  return /does not exist/i.test(error.message ?? '')
}

/**
 * Payment receipt lookup. The table is optional (migration
 * `supabase/pi_payments.sql`); when it is missing we return available:false
 * and the routes fall back to Pi's own `developer_completed` flag.
 */
export async function findPiPaymentRecord(
  identifier: string
): Promise<{ available: boolean; status: string | null }> {
  if (!hasSupabaseServiceRole()) return { available: false, status: null }
  try {
    const admin = createSupabaseAdmin()
    const { data, error } = await admin
      .from('pi_payments')
      .select('identifier, status')
      .eq('identifier', identifier)
      .limit(1)
      .maybeSingle()

    if (error) {
      if (!isMissingTable(error)) {
        console.warn('[pi-payments] receipt lookup failed', error.message)
      }
      return { available: false, status: null }
    }
    const status = (data as { status?: string | null } | null)?.status
    return { available: true, status: status ? String(status) : null }
  } catch (error) {
    console.warn(
      '[pi-payments] receipt lookup error',
      error instanceof Error ? error.message : 'error'
    )
    return { available: false, status: null }
  }
}

export async function savePiPaymentRecord(
  row: PiPaymentRecordRow,
  options: { ignoreExisting?: boolean } = {}
): Promise<boolean> {
  if (!hasSupabaseServiceRole()) return false
  try {
    const admin = createSupabaseAdmin()
    const { error } = await admin.from('pi_payments').upsert(row, {
      onConflict: 'identifier',
      ignoreDuplicates: options.ignoreExisting === true,
    })
    if (error) {
      if (!isMissingTable(error)) {
        console.warn('[pi-payments] receipt save failed', error.message)
      }
      return false
    }
    return true
  } catch (error) {
    console.warn(
      '[pi-payments] receipt save error',
      error instanceof Error ? error.message : 'error'
    )
    return false
  }
}
