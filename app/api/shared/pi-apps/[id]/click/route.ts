import type { NextRequest } from 'next/server'
import {
  allowRequest,
  clientIp,
  sharedError,
  sharedJson,
  sharedPreflight,
} from '@/lib/shared-cors'
import { isPiAppsShowcaseEnabled, isShowcaseUuid } from '@/lib/pi-showcase'
import { incrementShowcaseClick } from '@/lib/pi-showcase-server'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * POST /api/shared/pi-apps/[id]/click — 카드 클릭 수 비동기 기록.
 *
 * - 승인된 앱 행만 +1 (RPC `pi_showcase_app_increment_click` → 없으면 승인 행 read+update).
 * - 시드 앱(`seed-…`)은 DB 행이 없으므로 조용히 `counted:false` 로 응답한다.
 * - 클릭 기록 실패는 이동을 막지 않는다(항상 200 계열).
 */
export async function OPTIONS() {
  return sharedPreflight()
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!isPiAppsShowcaseEnabled()) {
    return sharedError(404, 'Not found', 'FEATURE_DISABLED')
  }

  const { id: rawId } = await context.params
  const id = String(rawId ?? '').trim()
  if (!id || id.length > 80) {
    return sharedError(400, 'Invalid id', 'INVALID_ID')
  }

  if (id.startsWith('seed-')) {
    return sharedJson({ ok: true, counted: false, seed: true })
  }
  if (!isShowcaseUuid(id)) {
    return sharedError(400, 'Invalid id', 'INVALID_ID')
  }

  const ip = clientIp(request)
  if (!allowRequest(`pi-apps-click:${ip}`, 60, 60 * 1000)) {
    return sharedJson({ ok: true, counted: false, throttled: true })
  }

  const counted = await incrementShowcaseClick(id)
  return sharedJson({ ok: true, counted })
}
