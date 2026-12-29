import type { NextRequest } from 'next/server'
import { sharedError, sharedJson, sharedPreflight } from '@/lib/shared-cors'
import { isPiAppsShowcaseEnabled } from '@/lib/pi-showcase'
import { loadPiAppsShowcase } from '@/lib/pi-showcase-server'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * GET /api/shared/pi-apps — Pi 앱 쇼케이스 공개 목록.
 *
 * - 승인(`status='approved'`) 앱만 반환한다(대기·거절·숨김 절대 미노출).
 * - 요청마다 Fisher–Yates 로 순서를 무작위로 섞는다.
 * - DB 미연결·미마이그레이션이면 시드 4종 + 빈 자리 슬롯으로 폴백한다.
 * - 플래그(NEXT_PUBLIC_ENABLE_PI_APPS_SHOWCASE)가 꺼져 있으면 404.
 */
export async function OPTIONS() {
  return sharedPreflight()
}

export async function GET(_request: NextRequest) {
  if (!isPiAppsShowcaseEnabled()) {
    return sharedError(404, 'Not found', 'FEATURE_DISABLED')
  }
  const payload = await loadPiAppsShowcase()
  return sharedJson(payload)
}
