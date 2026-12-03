/**
 * Points shop packages — single source of truth for the shop UI and the
 * server-side Pi product catalog. Prices are in Pi (Testnet in sandbox).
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

export const POINT_PACKAGES: readonly PointsPackage[] = [
  { id: '100', points: 100, bonus: 0, pricePi: 10 },
  { id: '500', points: 500, bonus: 50, pricePi: 40 },
  { id: '1000', points: 1000, bonus: 200, pricePi: 70 },
  { id: '2000', points: 2000, bonus: 500, pricePi: 120 },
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
