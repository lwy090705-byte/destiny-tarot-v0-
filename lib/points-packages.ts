/**
 * Points shop packages — single source of truth for the shop UI and the
 * server-side Pi product catalog. Prices are in Pi (Testnet in sandbox).
 *
 * 2026-12-11: the old purple 10/40/70/120 Pi package board was retired. The
 * shop now sells 1 / 5 / 10 / 20 Pi (+ a custom amount starting at 0.1 Pi) at
 * the plain 1 Pi = 10P rate, so the amount the user sees is the amount charged.
 */

export type PointsPackage = {
  /** Stable id used in URLs, UI keys and Pi product ids (`points:<id>`). */
  id: string
  /** Base points granted by the package. */
  points: number
  /** Extra bonus points granted with the package. */
  bonus: number
  /** Price in Pi. */
  pricePi: number
}

/** 1 Pi = 10P — must match PI_POINTS_PER_PI in lib/pi-products.ts. */
export const POINTS_PER_PI = 10

export const POINT_PACKAGES: readonly PointsPackage[] = [
  { id: '10', points: 10, bonus: 0, pricePi: 1 },
  { id: '50', points: 50, bonus: 0, pricePi: 5 },
  { id: '100', points: 100, bonus: 0, pricePi: 10 },
  { id: '200', points: 200, bonus: 0, pricePi: 20 },
]

export function getPointsPackage(id: string): PointsPackage | null {
  const key = id.trim()
  if (!key) return null
  return POINT_PACKAGES.find((pkg) => pkg.id === key) ?? null
}

/** Total points a package delivers (base + bonus). */
export function totalPointsOfPackage(pkg: PointsPackage): number {
  return pkg.points + pkg.bonus
}

export function formatPackagePrice(pkg: PointsPackage): string {
  return `${pkg.pricePi} Pi`
}
