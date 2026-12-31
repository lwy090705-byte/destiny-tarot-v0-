/**
 * Pi payment product catalog — shared by the browser (to build the payment
 * request) and the server (to re-derive the price and what was bought).
 *
 * The client only ever sends a product id in payment metadata. Price and the
 * granted entitlement are resolved on the server from this catalog, so a
 * tampered client cannot change the amount or the delivered product.
 */
import { PREMIUM_PLANS_BY_ID, type PremiumType, type PlanId } from '@/lib/premium-plans'
import { POINT_PACKAGES, totalPointsOfPackage } from '@/lib/points-packages'

export type PiProductKind = 'premium' | 'points' | 'donation' | 'talisman'

export type PiProduct = {
  /** Payment metadata `productId` (e.g. `premium:monthly`, `points:500`). */
  id: string
  kind: PiProductKind
  /** Fixed price in Pi. 0 for range-priced products. */
  amountPi: number
  /** Range-priced products only. */
  minAmountPi?: number
  maxAmountPi?: number
  premiumType?: PremiumType
  premiumMonths?: number
  /** Fixed points delivered (base + bonus). */
  points?: number
  /**
   * Range-priced products only: points granted per 1 Pi paid. The base shop
   * rate (100P for 10 Pi) is used, rounded down to whole points.
   */
  pointsPerPi?: number
}

export const TALISMAN_PRODUCT_STANDARD_ID = 'talisman:standard'
export const TALISMAN_PRODUCT_SPECIAL_ID = 'talisman:special'

/** Donation product (후원하기). Amount is chosen by the user. */
export const DONATION_PRODUCT_ID = 'donation'
/** Points top-up from the "not enough points" modal — amount chosen by the user. */
export const CUSTOM_POINTS_PRODUCT_ID = 'points:custom'

/** Base conversion used by donations and custom point top-ups. */
export const PI_POINTS_PER_PI = 10

export const RANGED_MIN_PI = 0.1
export const RANGED_MAX_PI = 1000

export const PREMIUM_PRODUCT_PREFIX = 'premium:'
export const POINTS_PRODUCT_PREFIX = 'points:'

function buildCatalog(): Record<string, PiProduct> {
  const catalog: Record<string, PiProduct> = {}

  for (const plan of Object.values(PREMIUM_PLANS_BY_ID)) {
    catalog[`${PREMIUM_PRODUCT_PREFIX}${plan.id}`] = {
      id: `${PREMIUM_PRODUCT_PREFIX}${plan.id}`,
      kind: 'premium',
      amountPi: plan.pricePi,
      premiumType: plan.premiumType,
      premiumMonths: plan.durationMonths,
    }
  }

  for (const pkg of POINT_PACKAGES) {
    catalog[`${POINTS_PRODUCT_PREFIX}${pkg.id}`] = {
      id: `${POINTS_PRODUCT_PREFIX}${pkg.id}`,
      kind: 'points',
      amountPi: pkg.pricePi,
      points: totalPointsOfPackage(pkg),
    }
  }

  catalog[CUSTOM_POINTS_PRODUCT_ID] = {
    id: CUSTOM_POINTS_PRODUCT_ID,
    kind: 'points',
    amountPi: 0,
    minAmountPi: RANGED_MIN_PI,
    maxAmountPi: RANGED_MAX_PI,
    pointsPerPi: PI_POINTS_PER_PI,
  }

  catalog[DONATION_PRODUCT_ID] = {
    id: DONATION_PRODUCT_ID,
    kind: 'donation',
    amountPi: 0,
    minAmountPi: RANGED_MIN_PI,
    maxAmountPi: RANGED_MAX_PI,
    pointsPerPi: PI_POINTS_PER_PI,
  }

  // 2027 맞춤 행운 부적 — Pi Browser에서는 Pi 직접 결제만 허용한다.
  // 일반 오행·글로벌 수호동물·倒福 기본 5 Pi / 정통 황지 재물 스페셜 10 Pi.
  catalog[TALISMAN_PRODUCT_STANDARD_ID] = {
    id: TALISMAN_PRODUCT_STANDARD_ID,
    kind: 'talisman',
    amountPi: 5,
  }
  catalog[TALISMAN_PRODUCT_SPECIAL_ID] = {
    id: TALISMAN_PRODUCT_SPECIAL_ID,
    kind: 'talisman',
    amountPi: 10,
  }

  return catalog
}

export const PI_PRODUCTS: Readonly<Record<string, PiProduct>> = buildCatalog()

export function resolvePiProduct(productId: unknown): PiProduct | null {
  if (typeof productId !== 'string') return null
  const key = productId.trim()
  if (!key) return null
  if (!Object.prototype.hasOwnProperty.call(PI_PRODUCTS, key)) return null
  return PI_PRODUCTS[key] ?? null
}

export function isRangedPiProduct(product: PiProduct): boolean {
  return product.amountPi === 0 && typeof product.pointsPerPi === 'number'
}

export function piProductIdForPremium(planId: PlanId): string {
  return `${PREMIUM_PRODUCT_PREFIX}${planId}`
}

export function piProductIdForPoints(packageId: string): string {
  return `${POINTS_PRODUCT_PREFIX}${packageId.trim()}`
}

/** Points delivered for a Pi amount on a range-priced product. */
export function pointsForPiAmount(product: PiProduct, amountPi: number): number {
  const rate = product.pointsPerPi ?? 0
  if (!Number.isFinite(amountPi) || amountPi <= 0 || rate <= 0) return 0
  return Math.floor(amountPi * rate + 1e-9)
}

/** Memo shown to the user in the Pi Wallet payment dialog (short, English). */
export function piProductMemo(product: PiProduct): string {
  switch (product.kind) {
    case 'premium':
      return `Destiny & Tarot Premium (${product.premiumMonths ?? 1} mo)`
    case 'points':
      if (product.points) return `Destiny & Tarot Points ${product.points}P`
      return 'Destiny & Tarot Points top-up'
    case 'donation':
      return 'Destiny & Tarot Support'
    case 'talisman':
      return product.id === TALISMAN_PRODUCT_SPECIAL_ID
        ? 'Destiny & Tarot Talisman Special'
        : 'Destiny & Tarot Talisman'
    default:
      return 'Destiny & Tarot'
  }
}

/** Number of Pi with at most two decimals (Pi platform amount rules). */
export function normalizePiAmount(amount: number): number {
  if (!Number.isFinite(amount)) return 0
  return Math.round(amount * 100) / 100
}

export function isPiAmountInRange(product: PiProduct, amountPi: number): boolean {
  const min = product.minAmountPi ?? RANGED_MIN_PI
  const max = product.maxAmountPi ?? RANGED_MAX_PI
  const normalized = normalizePiAmount(amountPi)
  return normalized >= min && normalized <= max
}
